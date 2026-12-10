"use strict";

// A round on a deployment that is used again (docs/r3-plan.md 3, 5, 6; P86, P87, P89): the round
// file and its binding, the read-only check of the round at one block in its two phases, the tender
// from either side with accepted and paid kept apart, and the records a run makes under a round.

const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");
const { expect } = require("chai");
const t = require("./v2.helpers");
const { ethers, h, g, v2, PROFILE } = t;
const a2 = require("../client/lib/audit2");
const r2 = require("../client/lib/report2");
const roundLib = require("../client/lib/round");
const t2 = require("../client/lib/tender2");
const canonical = require("../client/lib/canonical");

const http = require("http");
const { spawn } = require("child_process");
const c2 = require("../client/lib/client2");

const root = path.join(__dirname, "..");
const deployed = async (name, ...args) => (await ethers.getContractFactory(name)).deploy(...args);
const pouw = (...args) => spawnSync(process.execPath, [path.join(root, "client", "pouw.js"), ...args, "--rpc", "http://127.0.0.1:9"], { encoding: "utf8", timeout: 20000 });

/// The in-process network behind an endpoint on the loopback, for the command line as a subprocess:
/// the client that a third party runs, not this process's provider.
async function endpoint(intercept = null) {
  const hre = require("hardhat");
  const server = http.createServer((req, res) => {
    let body = ""; req.on("data", (x) => { body += x; });
    req.on("end", async () => {
      const one = async (q) => {
        const held = intercept ? intercept(q) : null;
        if (held) return { jsonrpc: "2.0", id: q.id, error: held };
        try { return { jsonrpc: "2.0", id: q.id, result: await hre.network.provider.request({ method: q.method, params: q.params ?? [] }) }; } catch (e) { return { jsonrpc: "2.0", id: q.id, error: { code: e.code ?? -32000, message: e.message, data: e.data } }; }
      };
      const input = JSON.parse(body);
      const out = Array.isArray(input) ? await Promise.all(input.map(one)) : await one(input);
      res.writeHead(200, { "content-type": "application/json" }); res.end(JSON.stringify(out));
    });
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const url = `http://127.0.0.1:${server.address().port}`;
  const run = (...args) => new Promise((resolve) => {
    const child = spawn(process.execPath, [path.join(root, "client", "pouw.js"), ...args, "--rpc", url], { cwd: root, env: { ...process.env, POUW_POLL_MS: "50" }, stdio: ["ignore", "pipe", "pipe"] });
    let stdout = ""; let stderr = "";
    child.stdout.on("data", (x) => { stdout += x; }); child.stderr.on("data", (x) => { stderr += x; });
    child.on("close", (status) => resolve({ status, stdout, stderr }));
  });
  return { url, run, close: () => new Promise((resolve) => server.close(resolve)) };
}

/// A key file for the command line, funded by the steward.
async function keyFile(dir, name, funder) {
  const wallet = ethers.Wallet.createRandom().connect(ethers.provider);
  const file = path.join(dir, `${name}.key`);
  fs.writeFileSync(file, wallet.privateKey, { mode: 0o600 });
  await (await funder.sendTransaction({ to: wallet.address, value: ethers.parseEther("1") })).wait();
  return { wallet, file, address: wallet.address };
}

/// A deployment with a demander under operator 1 and a worker under operator 2, both admitted from
/// epoch 0, a manifest file for it and a round file that binds the manifest: the shape of round R3.
async function world({ first = 1, last = 2, start = true } = {}) {
  const [steward, demander, worker, other] = await ethers.getSigners();
  const d = await t.deploy({ start: false, admit: [demander, worker], operators: { [demander.address]: 1, [worker.address]: 2 } });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pouw-round-"));
  const manifest = {
    schema: "finchain-pouw.deployment/2", name: "fixture", environment: "local-devnet", labels: ["controlled-self-test"], chainId: Number(d.chainId), deployBlock: 0,
    contracts: { GenesisPolicyV2: d.policy.target, GenesisLedgerV2: d.ledgerAddress, TenderAdapter8414V2: d.adapter.target },
    external: { taskToken8414: { address: d.taskToken.target, deployBlock: 0 } },
    clock: { genesisTime: Number(d.genesisTime), epochDuration: Number(d.duration) },
  };
  const manifestPath = path.join(dir, "manifest.json");
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
  const values = Object.fromEntries(Object.entries(t.DEFAULT_PARAMS).map(([k, v]) => [k, typeof v === "boolean" ? v : String(v)]));
  const round = {
    schema: roundLib.ROUND_SCHEMA, name: "fixture-round", round: "test", environment: "local-devnet", labels: ["third-party-pilot", "third-party-integration"],
    deployment: { name: "fixture", manifest: manifestPath, manifestSha256: roundLib.fileSha256(manifestPath), chainId: Number(d.chainId), ledger: d.ledgerAddress, tenderContract: d.taskToken.target },
    epochs: { first, last }, params: { version: 1, values, sha256: roundLib.paramsSha256(values) },
    budget: { [String(first)]: String(t.DEFAULT_PARAMS.budgetBase) },
    parties: { demander: { address: demander.address, operator: 1, kind: "wallet" }, worker: { address: worker.address, operator: 2, kind: "wallet", thirdParty: true }, steward: { address: steward.address } },
    operatorsDiffer: [["demander", "worker"]],
    tender: { acceptance: "demander", verifier: null, asset: "native", minBountyWei: String(t.DEFAULT_PARAMS.minBountyWei), tokenId: null },
  };
  const roundPath = path.join(dir, "round.json");
  const writeRound = (value) => { fs.writeFileSync(roundPath, JSON.stringify(value, null, 2) + "\n"); return roundLib.readRound(roundPath); };
  let r = writeRound(round);
  roundLib.bindRound(r, manifestPath, manifest);
  if (start) await h.setTime(d.genesisTime);
  const connect = async (withRound = r) => {
    const view = withRound ? roundLib.deploymentView(manifest, withRound) : manifest;
    const ctx = await a2.connect(view, ethers.provider, { tag: "latest" });
    ctx.manifest = manifest; ctx.v2 = true; ctx.round = withRound;
    return ctx;
  };
  const check = async (options = {}) => {
    const ctx = await connect(options.round ?? r);
    const pin = await g.pinBlock(ethers.provider, "latest");
    return { ctx, pin, result: await roundLib.roundCheck(ctx, options.round ?? r, { phase: options.phase ?? "ready", tokenId: options.tokenId ?? null, pin, tenderState: t2.tenderState }) };
  };
  const byId = (result, id) => result.checks.find((c) => c.id === id);
  return { d, dir, manifest, manifestPath, round, roundPath, writeRound, r, steward, demander, worker, other, connect, check, byId, values };
}

describe("Ledger v2: a round on a deployment used again", () => {
  it("reads a round file by its form, binds it to one manifest by SHA-256, chain and ledger, and lists what is not filled in (L67)", async () => {
    const w = await world();
    try {
      // the parameters: one form, whatever the numbers were written as, and one hash
      const asNumbers = { ...w.values, halvingInterval: 8, splitG0Bps: 7000, subsidizeDeclaredRelated: false };
      expect(roundLib.normalParams(asNumbers)).to.deep.equal(roundLib.normalParams(w.values));
      expect(roundLib.paramsSha256(asNumbers)).to.equal(w.r.round.params.sha256);
      expect(roundLib.paramsSha256({ ...w.values, operatorCapBps: "2501" })).to.not.equal(w.r.round.params.sha256);
      expect(() => roundLib.normalParams({ ...w.values, minBountyWei: "1e18" })).to.throw("whole number");
      expect(() => roundLib.normalParams({ ...w.values, subsidizeDeclaredRelated: "false" })).to.throw("true or false");
      // the form: a hash that is not the values' is refused, a wrong schema, an undeclared operator, a bad pair
      expect(() => w.writeRound({ ...w.round, params: { ...w.round.params, sha256: "0".repeat(64) } })).to.throw("the values hash to");
      expect(() => w.writeRound({ ...w.round, schema: "finchain-pouw.round/2" })).to.throw("expected finchain-pouw.round/1");
      expect(() => w.writeRound({ ...w.round, parties: { ...w.round.parties, worker: { ...w.round.parties.worker, operator: 0 } } })).to.throw("undeclared");
      expect(() => w.writeRound({ ...w.round, operatorsDiffer: [["demander", "steward"]] })).to.throw("pairs of demander and worker");
      expect(() => w.writeRound({ ...w.round, tender: { ...w.round.tender, asset: "0x0000000000000000000000000000000000000001" } })).to.throw("native");
      // a draft: the members not yet known are null, and listed
      const draft = w.writeRound({ ...w.round, epochs: { first: null, last: null }, parties: { ...w.round.parties, worker: { ...w.round.parties.worker, address: null } } });
      expect(draft.incomplete).to.deep.equal(["parties.worker.address", "epochs.first", "epochs.last"]);
      // the binding: the manifest's bytes, the chain, the ledger, the tender contract
      const complete = w.writeRound(w.round);
      roundLib.bindRound(complete, w.manifestPath, w.manifest);
      const otherManifest = path.join(w.dir, "other.json");
      fs.writeFileSync(otherManifest, JSON.stringify({ ...w.manifest, name: "fixture " }, null, 2) + "\n");
      expect(() => roundLib.bindRound(complete, otherManifest, w.manifest)).to.throw("this round is not a view of that file");
      expect(() => roundLib.bindRound(complete, w.manifestPath, { ...w.manifest, chainId: 1 })).to.throw("for chain 1");
      expect(() => roundLib.bindRound(complete, w.manifestPath, { ...w.manifest, contracts: { ...w.manifest.contracts, GenesisLedgerV2: w.d.policy.target } })).to.throw("binds the ledger");
      expect(() => roundLib.bindRound(complete, w.manifestPath, { ...w.manifest, external: { taskToken8414: { address: w.d.adapter.target } } })).to.throw("binds the tender contract");
      // the view a record takes: the round's environment and labels, the manifest's name, the round named
      const view = roundLib.deploymentView(w.manifest, complete);
      expect([view.name, view.environment, view.labels, view.round.name, view.round.sha256]).to.deep.equal(["fixture", "local-devnet", ["third-party-pilot", "third-party-integration"], "fixture-round", complete.sha256]);
      expect(view.contracts).to.deep.equal(w.manifest.contracts);
      // the committed round file of round R3 reads, and binds the committed manifest of round R2b
      const r3 = roundLib.readRound(path.join(root, "deployments", "finchain-sepolia-r3.round.json"));
      const r2b = JSON.parse(fs.readFileSync(path.join(root, "deployments", "finchain-sepolia-r2b.json"), "utf8"));
      roundLib.bindRound(r3, path.join(root, "deployments", "finchain-sepolia-r2b.json"), r2b);
      expect(r3.incomplete).to.deep.equal(["parties.demander.address", "parties.worker.address", "epochs.first", "epochs.last"]);
      expect(r3.round.params.values).to.deep.equal({ activeFromEpoch: "1", budgetBase: "1000000000000000000000", halvingInterval: "8", splitG0Bps: "1000", workerCapBps: "2500", operatorCapBps: "5000",
        minBountyWei: "100000000000000", maxSubsidizedPerDemander: "3", maxSubsidizedPerPair: "1", subsidizeDeclaredRelated: false });
      // the round's second worker has a file of its own: the same deployment, parameters, steward and operators, the
      // two workers under one operator (decisions.md 45)
      const w2 = roundLib.readRound(path.join(root, "deployments", "finchain-sepolia-r3-w2.round.json"));
      roundLib.bindRound(w2, path.join(root, "deployments", "finchain-sepolia-r2b.json"), r2b);
      expect(w2.incomplete).to.deep.equal(r3.incomplete);
      expect([w2.round.round, w2.round.environment, w2.round.labels, w2.round.params, w2.round.deployment, w2.round.parties.steward.address])
        .to.deep.equal([r3.round.round, r3.round.environment, r3.round.labels, r3.round.params, r3.round.deployment, r3.round.parties.steward.address]);
      expect([w2.round.name, w2.round.parties.demander.operator, w2.round.parties.worker.operator, r3.round.parties.worker.operator]).to.deep.equal(["finchain-sepolia-r3-w2", 1, 2, 2]);
      // at the command line: a round is bound before anything is read, and is for ledger v2 only
      const a = pouw("status", "--manifest", otherManifest, "--round", w.roundPath);
      expect([a.status, a.stderr.includes("this round is not a view of that file")]).to.deep.equal([1, true]);
      const b = pouw("status", "--manifest", path.join(root, "deployments", "finchain-sepolia-r2.json"), "--round", w.roundPath);
      expect([b.status, b.stderr.includes("--round is for a deployment of ledger v2")]).to.deep.equal([1, true]);
      const c = pouw("round-check", "--manifest", w.manifestPath);
      expect([c.status, c.stderr.includes("round-check needs --round")]).to.deep.equal([1, true]);
      const e = pouw("round-check", "--manifest", w.manifestPath, "--round", w.roundPath, "--phase", "later");
      expect([e.status, e.stderr.includes("--phase is ready, tender, review")]).to.deep.equal([1, true]);
    } finally { fs.rmSync(w.dir, { recursive: true, force: true }); }
  });

  it("checks a round at one block: in force for an epoch that has begun, the plan registered for one that has not, every parameter value held (L68)", async () => {
    const w = await world({ first: 1, last: 2 });
    try {
      // at epoch 0: both epochs of the round are planned, and what the log registered for them stands
      let { result, pin } = await w.check();
      expect(result.ok).to.equal(true);
      expect(result.current).to.equal(0n);
      expect(result.epochs.map((e) => [e.epoch, e.state])).to.deep.equal([[1n, "planned"], [2n, "planned"]]);
      expect(result.epochs[0].parties).to.deep.equal({ demander: { address: w.demander.address, admitted: true, operator: 1 }, worker: { address: w.worker.address, admitted: true, operator: 2 } });
      expect(result.epochs[0].params).to.deep.equal({ version: 1, values: roundLib.normalParams(w.values), sha256: w.r.round.params.sha256 });
      expect(result.epochs[0].budget).to.equal(t.DEFAULT_PARAMS.budgetBase);
      expect(w.byId(result, "R6b-1").ok).to.equal(true);
      expect(w.byId(result, "R3b").detail).to.include("the block in epoch 0");
      for (const id of ["R6c-1-worker", "R6d-1-worker", "R6e-1-demander-worker"]) expect([id, w.byId(result, id).ok, w.byId(result, id).state]).to.deep.equal([id, true, "planned"]);
      // the record: sealed, the block named, the hash asked for again
      const record = roundLib.checkRecord(w.ctx ?? (await w.connect()), w.r, result, { rpc: "http://x", client: { name: "test" } });
      expect(record.schema).to.equal("finchain-pouw.round-check/1");
      expect([record.environment, record.labels, record.round.name, record.phase, record.ok]).to.deep.equal(["local-devnet", ["third-party-pilot", "third-party-integration"], "fixture-round", "ready", true]);
      expect(record.snapshot).to.deep.equal({ number: pin.number, hash: pin.hash, timestamp: String(pin.timestamp) });
      expect(canonical.reportHash(record)).to.equal(record.reportHash);

      // the steward declares the worker under the demander's operator: it takes effect from the next
      // epoch, so the plan for epochs 1 and 2 changes while nothing in force does
      await (await w.d.policy.declareOperator(w.worker.address, 1)).wait();
      ({ result } = await w.check());
      expect(result.ok).to.equal(false);
      expect(w.byId(result, "R6d-1-worker")).to.include({ ok: false, state: "planned" });
      expect(w.byId(result, "R6e-1-demander-worker")).to.include({ ok: false, detail: "1 and 1" });
      expect(w.byId(result, "R6d-1-worker").detail).to.include("registered at the block for the epoch");
      await (await w.d.policy.declareOperator(w.worker.address, 2)).wait();

      // another parameter version from epoch 2, under its own number: epoch 1 keeps version 1 with
      // the round's values, epoch 2 does not, and the version number alone would not have told
      await (await w.d.policy.registerParams({ ...t.DEFAULT_PARAMS, activeFromEpoch: 2, operatorCapBps: 2501 })).wait();
      ({ result } = await w.check());
      expect(w.byId(result, "R6a-1").ok).to.equal(true);
      expect(w.byId(result, "R6a-2")).to.include({ ok: false, state: "planned" });
      expect(w.byId(result, "R6a-2").detail).to.include("version 2");
      expect(result.epochs[1].params.version).to.equal(2);
      expect(result.epochs[1].params.values.operatorCapBps).to.equal("2501");
      // the same version number with other values would be told apart by the hash
      const sameNumber = w.writeRound({ ...w.round, params: { version: 2, values: w.values, sha256: w.r.round.params.sha256 } });
      ({ result } = await w.check({ round: sameNumber }));
      expect(w.byId(result, "R6a-2").detail).to.include("the same version, other values: activeFromEpoch, operatorCapBps");
      expect(w.byId(result, "R6a-1").detail).to.include("another version with the same values");

      // epoch 1 begins: its state is in force, epoch 2 still the plan; and an epoch that has ended fails R3b
      await h.setTime(w.d.genesisTime + w.d.duration);
      ({ result } = await w.check({ round: w.writeRound(w.round) }));
      expect(result.epochs.map((e) => e.state)).to.deep.equal(["in-force", "planned"]);
      expect(w.byId(result, "R6c-1-worker").detail).to.include("(in force)");
      await h.setTime(w.d.genesisTime + 2n * w.d.duration);
      ({ result } = await w.check());
      expect(w.byId(result, "R3b")).to.include({ ok: false, detail: "ended: 1" });
      expect(result.ok).to.equal(false);

      // a draft round: what is not filled in is a check that fails, and the parties not named are not read
      const draft = w.writeRound({ ...w.round, parties: { ...w.round.parties, worker: { ...w.round.parties.worker, address: null } } });
      ({ result } = await w.check({ round: draft }));
      expect(w.byId(result, "R1")).to.include({ ok: false, detail: "not filled in: parties.worker.address" });
      expect(result.parties.worker).to.equal(null);
      expect(result.checks.some((c) => c.id.endsWith("-worker"))).to.equal(false);
      // the steward is not the round's; recording paused
      const wrongSteward = w.writeRound({ ...w.round, parties: { ...w.round.parties, steward: { address: w.other.address } } });
      ({ result } = await w.check({ round: wrongSteward }));
      expect(w.byId(result, "R4a").ok).to.equal(false);
      await (await w.d.policy.setPaused(true)).wait();
      ({ result } = await w.check({ round: w.writeRound(w.round) }));
      expect(w.byId(result, "R4b")).to.include({ ok: false, detail: "PAUSED" });
      await (await w.d.policy.setPaused(false)).wait();
    } finally { fs.rmSync(w.dir, { recursive: true, force: true }); }
  });

  it("drives a tender from either side, sends nothing that is done, and keeps accepted apart from paid (L69)", async () => {
    const w = await world({ first: 0, last: 1 });
    try {
      const ctx = await w.connect();
      const events = [];
      const onEvent = (e) => { events.push(e); };
      const bounty = ethers.parseEther("0.002");
      // the demander mints and funds; the fund step finds the escrow full the second time
      const minted = await t2.mint(ctx, w.demander, { bounty, label: "r3-test", onEvent });
      expect([minted.command, minted.owner, minted.acceptanceAuthority, minted.alreadyDone]).to.deep.equal(["tender-mint", w.demander.address, w.demander.address, false]);
      expect(await w.d.taskToken.ownerOf(minted.tokenId)).to.equal(w.demander.address);
      const funded = await t2.fund(ctx, w.demander, { tokenId: minted.tokenId, amount: bounty, onEvent });
      expect([funded.escrowBefore, funded.escrowAfter, funded.alreadyDone]).to.deep.equal([0n, bounty, false]);
      const again = await t2.fund(ctx, w.demander, { tokenId: minted.tokenId, amount: bounty, onEvent });
      expect([again.alreadyDone, again.transactions.length, again.txHash, again.done.how, again.done.txHash]).to.deep.equal([true, 0, null, "this key deposited the amount before", funded.txHash]);
      // the tender phase of the check, before any submission
      let { result } = await w.check({ phase: "tender", tokenId: minted.tokenId });
      for (const id of ["T1", "T2", "T3a", "T3b", "T3c", "T4", "T5", "T6"]) expect([id, w.byId(result, id).ok]).to.deep.equal([id, true]);
      expect(w.byId(result, "T3d").ok).to.equal(true); // no deadlines set
      expect(result.tender.submissions).to.deep.equal([]);
      expect(result.ok).to.equal(true);
      // on another tender, a pending submission by a stranger shows as other and fails T6; with one
      // completion allowed, it also holds the tender's one slot until it is judged or released, which
      // is why the operation package has the demander reject what is not the worker's (P98)
      const blocked = await t2.mint(ctx, w.demander, { bounty, label: "r3-blocked" });
      await t2.fund(ctx, w.demander, { tokenId: blocked.tokenId, amount: bounty });
      await (await w.d.taskToken.connect(w.other).submitFulfillment(blocked.tokenId, ethers.id("x"), "urn:x")).wait();
      ({ result } = await w.check({ phase: "tender", tokenId: blocked.tokenId }));
      expect(w.byId(result, "T6")).to.include({ ok: false, detail: "1 submission(s): 0 by the worker, 1 by others (1 pending)" });
      expect(result.tender.submissions[0].role).to.equal("other");
      let held = null;
      try { await t2.submit(ctx, w.worker, { tokenId: blocked.tokenId, resultHash: ethers.id("y") }); } catch (e) { held = e; }
      expect(held.message).to.include("completions exhausted");
      expect(held.message).to.include("nothing was sent");
      // the worker submits; a second run with the same result finds its own submission and sends
      // nothing; another result while that one is pending is a conflict, refused (L80 has the rest)
      const hash = t2.resultHashOf({ resultText: "the answer" });
      expect(hash).to.equal(ethers.keccak256(ethers.toUtf8Bytes("the answer")));
      expect(() => t2.resultHashOf({ resultText: "a", resultHash: ethers.ZeroHash })).to.throw("not both");
      expect(() => t2.resultHashOf({ resultHash: "0x12" })).to.throw("32 bytes");
      expect(() => t2.resultHashOf({})).to.throw("commits to a result");
      const submitted = await t2.submit(ctx, w.worker, { tokenId: minted.tokenId, resultHash: hash, onEvent });
      expect([submitted.submissionId, submitted.status, submitted.alreadyDone, submitted.attempt]).to.deep.equal([1n, "pending", false, 1]);
      const resubmit = await t2.submit(ctx, w.worker, { tokenId: minted.tokenId, resultHash: hash, onEvent });
      expect([resubmit.alreadyDone, resubmit.submissionId, resubmit.resultHash, resubmit.transactions.length]).to.deep.equal([true, 1n, hash, 0]);
      let conflict = null;
      try { await t2.submit(ctx, w.worker, { tokenId: minted.tokenId, resultHash: ethers.id("another"), onEvent }); } catch (e) { conflict = e; }
      expect(conflict.message).to.include("a second result is not sent while one is pending or accepted; nothing was sent");
      // only the acceptance authority accepts, and nothing is sent for anyone else
      let refused = null;
      try { await t2.accept(ctx, w.worker, { tokenId: minted.tokenId, submissionId: 1n, onEvent }); } catch (e) { refused = e; }
      expect(refused.message).to.include("the acceptance authority of tender");
      expect(refused.message).to.include("nothing was sent");
      const before = await ethers.provider.getBalance(w.worker.address);
      const accepted = await t2.accept(ctx, w.demander, { tokenId: minted.tokenId, submissionId: 1n, onEvent });
      expect([accepted.status, accepted.payment.state, accepted.payment.credited, accepted.payment.creditNow, accepted.payment.withdrawnSince]).to.deep.equal(["accepted", "paid", null, 0n, []]);
      expect(accepted.payment.accepted).to.include({ txHash: accepted.txHash, reward: bounty });
      expect((await ethers.provider.getBalance(w.worker.address)) - before).to.equal(bounty);
      const reaccept = await t2.accept(ctx, w.demander, { tokenId: minted.tokenId, submissionId: 1n, onEvent });
      expect([reaccept.alreadyDone, reaccept.payment.state, reaccept.payment.accepted.txHash]).to.deep.equal([true, "paid", accepted.txHash]);
      // the journal: each transaction when it was taken and again with its outcome
      const steps = events.map((e) => `${e.step}:${e.event}`);
      expect(steps).to.deep.equal(["mint:submitted", "mint:confirmed", "fund:submitted", "fund:confirmed", "submit:submitted", "submit:confirmed", "accept:submitted", "accept:confirmed"]);
      // the check after the acceptance: paid, not yet bridged; then bridged
      ({ result } = await w.check({ phase: "tender", tokenId: minted.tokenId }));
      const mine = result.tender.submissions.find((s) => s.role === "worker");
      expect([mine.status, mine.payment.state, mine.receiptId]).to.deep.equal(["accepted", "paid", null]);
      expect(w.byId(result, "T7").ok).to.equal(true);
      expect(w.byId(result, "T8")).to.include({ ok: null, detail: "not bridged at the block" });
      await (await w.d.adapter.connect(w.demander).confirm(minted.tokenId, 1n)).wait();
      ({ result } = await w.check({ phase: "tender", tokenId: minted.tokenId }));
      const bridged = result.tender.submissions.find((s) => s.role === "worker");
      expect(bridged.receiptId).to.equal(1n);
      expect(w.byId(result, "T8")).to.include({ ok: true, detail: "receipt 1" });
      // the records of the steps
      const record = t2.runRecord(ctx, accepted, { rpc: "http://x" });
      expect([record.schema, record.environment, record.labels, record.round.name, record.command, record.payment.state]).to.deep.equal(["finchain-pouw.tender-run/1", "local-devnet", ["third-party-pilot", "third-party-integration"], "fixture-round", "tender-accept", "paid"]);
      expect(canonical.resultHash(record)).to.equal(record.resultHash);
      expect(t2.runText(accepted)).to.include("payment paid");

      // a fulfiller whose address does not take the pushed payout: accepted, and credited in the contract
      const cell = await deployed("GreedyReceiver", w.worker.address);
      const second = await t2.mint(ctx, w.demander, { bounty, label: "r3-test-2" });
      await t2.fund(ctx, w.demander, { tokenId: second.tokenId, amount: bounty });
      const data = w.d.taskToken.interface.encodeFunctionData("submitFulfillment", [second.tokenId, ethers.id("cell"), "urn:cell"]);
      await (await cell.connect(w.worker).execute(w.d.taskToken.target, 0, data)).wait();
      const credited = await t2.accept(ctx, w.demander, { tokenId: second.tokenId, submissionId: 1n });
      expect([credited.status, credited.payment.state, credited.payment.creditNow]).to.deep.equal(["accepted", "credited", bounty]);
      expect(credited.payment.credited).to.include({ amount: bounty });
      // read by anyone at one block, before and after the credit is withdrawn
      const pin = await g.pinBlock(ethers.provider, "latest");
      let state = await t2.tenderState(ctx, null, second.tokenId, pin, { demander: w.demander.address, worker: w.worker.address });
      expect([state.exists, state.owner, state.submissions[0].role, state.submissions[0].payment.state]).to.deep.equal([true, w.demander.address, "other", "credited"]);
      await (await w.d.taskToken.connect(w.other).withdrawCredit(second.tokenId, cell.target)).wait();
      state = await t2.tenderState(ctx, null, second.tokenId, await g.pinBlock(ethers.provider, "latest"), {});
      expect([state.submissions[0].payment.state, state.submissions[0].payment.withdrawnSince.length, state.submissions[0].payment.creditNow]).to.deep.equal(["withdrawn", 1, 0n]);
      const read = t2.readRecord(ctx, state, pin, { rpc: "http://x" });
      expect([read.schema, read.round.name, read.tokenId]).to.deep.equal(["finchain-pouw.tender-read/1", "fixture-round", String(second.tokenId)]);
      expect(t2.readText(state, pin)).to.include("payment withdrawn");
      // a tender that does not exist
      const none = await t2.tenderState(ctx, null, 999n, pin, {});
      expect([none.exists, none.submissions]).to.deep.equal([false, []]);
      // under a round, a step for a party is sent with that party's key only: checked at the command
      // line before anything is read
      const a = pouw("tender", "submit", "5", "--manifest", w.manifestPath, "--round", w.roundPath, "--key-file", w.roundPath, "--result-text", "x", "--result-hash", ethers.ZeroHash);
      expect([a.status, a.stderr.includes("not both")]).to.deep.equal([1, true]);
      const b = pouw("tender", "mint", "--manifest", w.manifestPath, "--bounty-eth", "abc", "--label", "x", "--key-file", w.roundPath);
      expect([b.status, b.stderr.includes("--bounty-eth is an amount in ETH")]).to.deep.equal([1, true]);
      const c = pouw("tender", "accept", "5", "--manifest", w.manifestPath, "--key-file", w.roundPath);
      expect([c.status, c.stderr.includes("submissionId is required")]).to.deep.equal([1, true]);
      const e = pouw("tender", "later", "--manifest", w.manifestPath);
      expect([e.status, e.stderr.includes("unknown tender step later")]).to.deep.equal([1, true]);
    } finally { fs.rmSync(w.dir, { recursive: true, force: true }); }
  });

  it("makes the records of a run under a round: the round's environment and labels, the round named, the chain's relations untouched (L70)", async () => {
    const w = await world({ first: 0, last: 1 });
    try {
      // an audit of epoch 0 under the round, after a tender between the two operators is bridged in it
      const ctx = await w.connect();
      const bounty = ethers.parseEther("0.002");
      const minted = await t2.mint(ctx, w.demander, { bounty, label: "r3-audit" });
      await t2.fund(ctx, w.demander, { tokenId: minted.tokenId, amount: bounty });
      const sub = await t2.submit(ctx, w.worker, { tokenId: minted.tokenId, resultHash: ethers.id("r") });
      await t2.accept(ctx, w.demander, { tokenId: minted.tokenId, submissionId: sub.submissionId });
      await (await w.d.adapter.connect(w.demander).confirm(minted.tokenId, sub.submissionId)).wait();
      await h.setTime(w.d.genesisTime + w.d.duration + 10n);
      await (await w.d.ledger.seal(0)).wait();
      const report = await a2.auditEpoch(ctx, 0n, {});
      const withRound = r2.auditRecord(ctx, report, { deployment: ctx.deployment, rpc: "http://x" });
      expect([withRound.environment, withRound.labels, withRound.round.name, withRound.round.sha256]).to.deep.equal(["local-devnet", ["third-party-pilot", "third-party-integration"], "fixture-round", w.r.sha256]);
      expect(withRound.reading.some((l) => l.includes("Every party of this deployment belongs to one operator"))).to.equal(false);
      expect(withRound.reading.some((l) => l.includes("no label adds to or takes from them"))).to.equal(true);
      // what the chain says of the parties is what the record says, with or without the round
      const plain = await a2.connect(w.manifest, ethers.provider, { tag: "latest" });
      const withoutRound = r2.auditRecord(plain, await a2.auditEpoch(plain, 0n, {}), { deployment: w.manifest, rpc: "http://x" });
      expect(withoutRound.labels).to.deep.equal(["controlled-self-test"]);
      expect(withoutRound.reading.some((l) => l.includes("Every party of this deployment belongs to one operator"))).to.equal(true);
      expect(withRound.round).to.not.equal(undefined); expect(withoutRound.round).to.equal(undefined);
      const bare = (x) => ({ receipts: x.receipts, allocations: x.allocations, totals: x.totals, digest: x.digest, tableHash: x.tableHash });
      expect(bare(withRound)).to.deep.equal(bare(withoutRound));
      const receipt = withRound.receipts.find((x) => x.pool === "g1");
      expect([receipt.relation, receipt.eligibility, receipt.worker, receipt.counterparty]).to.deep.equal(["none-found", "eligible", w.worker.address, w.demander.address]);
      // the text names the round's labels
      expect(r2.auditText(ctx, report)).to.include("local-devnet: third-party-pilot, third-party-integration");
    } finally { fs.rmSync(w.dir, { recursive: true, force: true }); }
  });

  it("holds a step that sends to the round at the moment before its first transaction, and sends nothing the round does not allow (L78, V026-01)", async () => {
    // the round: worker W under operator 2, epochs 1 to 2, parameter version 1. Another admitted
    // worker X under operator 3 is not the round's; the chain is in epoch 0 to begin with
    const w = await world({ first: 1, last: 2 });
    const ep = await endpoint();
    try {
      const other = await keyFile(w.dir, "other-worker", w.steward);
      const theWorker = await keyFile(w.dir, "the-worker", w.steward);
      await (await w.d.policy.setAdmission(other.address, true)).wait();
      await (await w.d.policy.declareOperator(other.address, 3)).wait();
      await (await w.d.policy.setAdmission(theWorker.address, true)).wait();
      await (await w.d.policy.declareOperator(theWorker.address, 2)).wait();
      const withWorker = w.writeRound({ ...w.round, parties: { ...w.round.parties, worker: { ...w.round.parties.worker, address: theWorker.address } } });
      const manifestRpc = { ...w.manifest, rpc: ep.url };
      fs.writeFileSync(w.manifestPath, JSON.stringify(manifestRpc, null, 2) + "\n");
      const bound = w.writeRound({ ...withWorker.round, deployment: { ...withWorker.round.deployment, manifestSha256: roundLib.fileSha256(w.manifestPath) } });
      const receipts = async () => await w.d.ledger.receiptCount();
      const nonce = async (a) => await ethers.provider.getTransactionCount(a);
      const n0 = await nonce(other.address);
      // the advisor's case: the round's worker is W, the key is X's, the chain is in epoch 0, which is
      // not the round's; the command line is the real client as a subprocess
      let r = await ep.run("work", "--manifest", w.manifestPath, "--round", w.roundPath, "--key-file", other.file, "--json");
      expect(r.status).to.equal(1);
      expect(r.stderr).to.include("under the round fixture-round this work is not allowed");
      expect(r.stderr).to.include("S2 the participant is the round's worker");
      expect(r.stderr).to.include("S3 the chain's epoch is one of the round's");
      expect(r.stderr).to.include("nothing was sent");
      expect([await receipts(), await nonce(other.address)]).to.deep.equal([0n, n0]);
      // --epoch outside the round's epochs: refused before anything is read
      r = await ep.run("work", "--manifest", w.manifestPath, "--round", w.roundPath, "--key-file", theWorker.file, "--epoch", "0");
      expect([r.status, r.stderr.includes("--epoch 0 is not one of the round fixture-round's epochs (1 to 2); nothing was sent")]).to.deep.equal([1, true]);
      // the round's worker in epoch 0: the epoch alone refuses it
      r = await ep.run("work", "--manifest", w.manifestPath, "--round", w.roundPath, "--key-file", theWorker.file);
      expect(r.status).to.equal(1);
      expect(r.stderr).to.include("S3 the chain's epoch is one of the round's (the chain is in epoch 0; the round's epochs are 1 to 2)");
      expect(r.stderr).to.not.include("S2 ");
      expect(await receipts()).to.equal(0n);
      // epoch 1: the control group sends, and its record carries the round and the constraints
      await h.setTime(w.d.genesisTime + w.d.duration);
      const out = path.join(w.dir, "work-1.json");
      r = await ep.run("work", "--manifest", w.manifestPath, "--round", w.roundPath, "--key-file", theWorker.file, "--epoch", "1", "--out", out, "--json");
      expect(r.status, r.stderr).to.equal(0);
      const record = JSON.parse(fs.readFileSync(out, "utf8"));
      expect([record.round.name, record.round.sha256, record.labels, record.epoch, record.participant]).to.deep.equal(["fixture-round", bound.sha256, ["third-party-pilot", "third-party-integration"], "1", theWorker.address]);
      expect(record.roundConstraints.ok).to.equal(true);
      expect(record.roundConstraints.checks.map((c) => [c.id, c.ok])).to.deep.equal([["S1", true], ["S2", true], ["S3", true], ["S3e", true], ["S4", true], ["S5a", true], ["S5b", true]]);
      expect(record.roundConstraints.round.sha256).to.equal(bound.sha256);
      expect(record.reading.some((l) => l.includes("does not hold the chain still"))).to.equal(true);
      expect(await receipts()).to.equal(1n);
      // the same version number with other values: the hash tells, and nothing is sent
      const otherValues = w.writeRound({ ...bound.round, params: { version: 1, values: { ...w.values, operatorCapBps: "2501" }, sha256: roundLib.paramsSha256({ ...w.values, operatorCapBps: "2501" }) } });
      const ctx = await w.connect(otherValues);
      const gate = await roundLib.sendGate(ctx, otherValues, "work", { participant: theWorker.address, sender: theWorker.address, epoch: 1n });
      expect(gate.ok).to.equal(false);
      expect(gate.failed).to.deep.equal(["S4"]);
      expect(gate.checks.find((c) => c.id === "S4").detail).to.include("differ in operatorCapBps");
      expect(() => { throw roundLib.sendGateError(gate); }).to.throw("S4 the parameter version in force in epoch 1 is 1, with the round's values");
      // a round file not filled in is not no constraint: the missing members are listed, and nothing is sent
      const draft = w.writeRound({ ...bound.round, epochs: { first: null, last: null } });
      const draftGate = await roundLib.sendGate(await w.connect(draft), draft, "work", { participant: theWorker.address, sender: theWorker.address, epoch: 1n });
      expect([draftGate.ok, draftGate.failed, draftGate.undecided]).to.deep.equal([false, ["S1"], ["S3"]]);
      expect(draftGate.checks[0].detail).to.equal("not filled in: epochs.first, epochs.last");
      // a constraint that could not be decided refuses as one that does not hold (V027-01): the
      // chain's epoch not read, a fact not given, a read the endpoint did not serve
      const boundCtx = await w.connect(bound);
      const unread = await roundLib.sendGate(boundCtx, bound, "tender-fund", { sender: w.demander.address, epoch: null, epochError: "connection refused", tenderContract: w.d.taskToken.target, tokenId: 7n });
      expect([unread.ok, unread.failed, unread.undecided]).to.deep.equal([false, ["S6b"], ["S3"]]);
      expect(unread.checks.find((c) => c.id === "S3").detail).to.include("the chain's epoch was not read (connection refused)");
      expect(unread.checks.every((c) => c.required === true)).to.equal(true);
      expect(() => { throw roundLib.sendGateError(unread); }).to.throw("S3 the round is not over at the chain's epoch (not decided: the chain's epoch was not read (connection refused)");
      const noFacts = await roundLib.sendGate(boundCtx, bound, "work", { epoch: 1n });
      expect([noFacts.ok, noFacts.undecided]).to.deep.equal([false, ["S2", "S5a", "S5b"]]);
      const noEpoch = await roundLib.sendGate(boundCtx, bound, "work", { participant: theWorker.address, sender: theWorker.address });
      expect([noEpoch.ok, noEpoch.undecided]).to.deep.equal([false, ["S3", "S4"]]);
      const broken = { ...boundCtx, policy: { ...boundCtx.policy, paramsFor: async () => { throw new Error("endpoint gone"); }, isAdmitted: boundCtx.policy.isAdmitted.bind(boundCtx.policy), operatorOf: boundCtx.policy.operatorOf.bind(boundCtx.policy) } };
      const readFailed = await roundLib.sendGate(broken, bound, "work", { participant: theWorker.address, sender: theWorker.address, epoch: 1n });
      expect([readFailed.ok, readFailed.undecided, readFailed.checks.find((c) => c.id === "S4").detail]).to.deep.equal([false, ["S4"], "could not be read: endpoint gone"]);
      const noFulfiller = await roundLib.sendGate(boundCtx, bound, "tender-accept", { sender: w.demander.address, epoch: 1n, tenderContract: w.d.taskToken.target, tokenId: 7n, submissionId: 1n });
      expect(noFulfiller.undecided).to.include("S6e");
      // at the command line, the real client refuses a tender step whose epoch the endpoint cannot
      // serve: an endpoint that answers everything but currentEpoch
      const selector = w.d.policy.interface.getFunction("currentEpoch").selector;
      const partial = await endpoint((q) => (q.method === "eth_call" && typeof q.params?.[0]?.data === "string" && q.params[0].data.startsWith(selector) ? { code: -32000, message: "no" } : null));
      try {
        const demanderKey = await keyFile(w.dir, "the-demander", w.steward);
        w.writeRound({ ...bound.round, parties: { ...bound.round.parties, demander: { ...bound.round.parties.demander, address: demanderKey.address } }, tender: { ...bound.round.tender, tokenId: null } });
        const nonceD = await ethers.provider.getTransactionCount(demanderKey.address);
        const r2 = await partial.run("tender", "mint", "--manifest", w.manifestPath, "--round", w.roundPath, "--key-file", demanderKey.file, "--bounty-eth", "0.002", "--label", "unread");
        expect([r2.status, r2.stderr.includes("S3 the round is not over at the chain's epoch (not decided: the chain's epoch was not read"), r2.stderr.includes("nothing was sent")], r2.stderr).to.deep.equal([1, true, true]);
        expect(await ethers.provider.getTransactionCount(demanderKey.address)).to.equal(nonceD);
      } finally { await partial.close(); w.writeRound(draft.round); }
      r = await ep.run("work", "--manifest", w.manifestPath, "--round", w.roundPath, "--key-file", theWorker.file, "--epoch", "1");
      expect([r.status, r.stderr.includes("is not one of the round fixture-round's epochs (not filled in); nothing was sent")]).to.deep.equal([1, true]);
      expect(await receipts()).to.equal(1n);
      // the worker declared under another operator than the round's: S5b
      w.writeRound(bound.round);
      await (await w.d.policy.declareOperator(theWorker.address, 3)).wait();
      await h.setTime(w.d.genesisTime + 2n * w.d.duration);
      const moved = await roundLib.sendGate(await w.connect(bound), bound, "work", { participant: theWorker.address, sender: theWorker.address, epoch: 2n });
      expect([moved.ok, moved.failed]).to.deep.equal([false, ["S5b"]]);
      expect(moved.checks.find((c) => c.id === "S5b").detail).to.equal("operator 3");
      // the tender steps: the round's party, the round's contract, the tender it fixes; a bridge
      // confirms the fixed tender's submission by the round's worker only
      const demanderCtx = await w.connect(bound);
      const mintGate = await roundLib.sendGate(demanderCtx, bound, "tender-mint", { sender: w.other.address, epoch: 2n, tenderContract: w.d.taskToken.target, bounty: 1n, acceptanceAuthority: w.demander.address });
      expect(mintGate.failed).to.deep.equal(["S2", "S6c"]);
      const fundGate = await roundLib.sendGate(demanderCtx, bound, "tender-fund", { sender: w.demander.address, epoch: 2n, tenderContract: w.d.taskToken.target, tokenId: 7n });
      expect([fundGate.failed, fundGate.checks.find((c) => c.id === "S6b").detail]).to.deep.equal([["S6b"], "the round fixes no tender yet: fill in tender.tokenId after the mint"]);
      const fixed = w.writeRound({ ...bound.round, tender: { ...bound.round.tender, tokenId: 7 } });
      const fixedCtx = await w.connect(fixed);
      const wrongToken = await roundLib.sendGate(fixedCtx, fixed, "tender-submit", { sender: theWorker.address, epoch: 2n, tenderContract: w.d.taskToken.target, tokenId: 8n });
      expect([wrongToken.failed, wrongToken.checks.find((c) => c.id === "S6b").detail]).to.deep.equal([["S6b"], "tender 8; the round fixes 7"]);
      const secondMint = await roundLib.sendGate(fixedCtx, fixed, "tender-mint", { sender: w.demander.address, epoch: 2n, tenderContract: w.d.taskToken.target, bounty: ethers.parseEther("0.002"), acceptanceAuthority: w.demander.address });
      expect([secondMint.failed, secondMint.checks.find((c) => c.id === "S6b").detail]).to.deep.equal([["S6b"], "the round fixes tender 7"]);
      const over = await roundLib.sendGate(fixedCtx, fixed, "tender-accept", { sender: w.demander.address, epoch: 3n, tenderContract: w.d.taskToken.target, tokenId: 7n, submissionId: 1n, fulfiller: w.other.address });
      expect(over.failed).to.deep.equal(["S3", "S6e"]);
      const bridgeGate = await roundLib.sendGate(fixedCtx, fixed, "bridge", { participant: w.demander.address, sender: w.demander.address, epoch: 2n, tenderContract: w.d.adapter.target, tokenId: 7n, submissionId: 1n, fulfiller: theWorker.address });
      expect(bridgeGate.failed).to.deep.equal(["S6a"]);
      const bridgeOk = await roundLib.sendGate(fixedCtx, fixed, "bridge", { participant: w.demander.address, sender: w.demander.address, epoch: 2n, tenderContract: w.d.taskToken.target, tokenId: 7n, submissionId: 1n, fulfiller: theWorker.address });
      expect([bridgeOk.ok, bridgeOk.checks.map((c) => c.id)]).to.deep.equal([true, ["S1", "S2", "S3", "S4", "S5a", "S5b", "S6a", "S6b", "S6e"]]);
      // at the command line, a tender step under the round with the wrong key is refused before anything is read
      const mintByOther = await ep.run("tender", "mint", "--manifest", w.manifestPath, "--round", w.roundPath, "--key-file", other.file, "--bounty-eth", "0.002", "--label", "x");
      expect([mintByOther.status, mintByOther.stderr.includes("the demander is"), mintByOther.stderr.includes("nothing was sent")]).to.deep.equal([1, true, true]);
    } finally { await ep.close(); fs.rmSync(w.dir, { recursive: true, force: true }); }
  });

  it("checks a round after its last epoch in the review phase, as the hosted audit does, while the ready phase stays the check before (L79, V026-02)", async () => {
    const w = await world({ first: 0, last: 1 });
    try {
      const ctx = await w.connect();
      const bounty = ethers.parseEther("0.002");
      // the round runs: the tender minted, funded, delivered, accepted and bridged in epoch 0; a
      // stranger's submission rejected first (P98); the worker's job in both epochs; the epochs sealed
      const minted = await t2.mint(ctx, w.demander, { bounty, label: "r3-review" });
      await t2.fund(ctx, w.demander, { tokenId: minted.tokenId, amount: bounty });
      await (await w.d.taskToken.connect(w.other).submitFulfillment(minted.tokenId, ethers.id("stranger"), "urn:s")).wait();
      await (await w.d.taskToken.connect(w.demander).rejectFulfillment(minted.tokenId, 1n)).wait();
      const sub = await t2.submit(ctx, w.worker, { tokenId: minted.tokenId, resultHash: ethers.id("r") });
      await t2.accept(ctx, w.demander, { tokenId: minted.tokenId, submissionId: sub.submissionId });
      await (await w.d.adapter.connect(w.demander).confirm(minted.tokenId, sub.submissionId)).wait();
      const fixed = w.writeRound({ ...w.round, tender: { ...w.round.tender, tokenId: Number(minted.tokenId) } });
      await h.setTime(w.d.genesisTime + w.d.duration);
      await (await w.d.ledger.openEpoch()).wait();
      await h.setTime(w.d.genesisTime + 2n * w.d.duration + 10n);
      await (await w.d.ledger.seal(0n)).wait();
      await (await w.d.ledger.seal(1n)).wait();
      // the review holds: every epoch ended, the states during them, the tender from the round file
      let { result } = await w.check({ phase: "review", round: fixed });
      expect(result.ok).to.equal(true);
      expect(w.byId(result, "R3b")).to.include({ ok: true });
      expect(w.byId(result, "R3b").detail).to.include("ended: 0, 1");
      expect(w.byId(result, "R4b")).to.include({ ok: null, detail: "open" });
      expect(result.epochs.map((e) => e.state)).to.deep.equal(["passed", "passed"]);
      expect(result.epochs[0].parties.worker).to.deep.equal({ address: w.worker.address, admitted: true, operator: 2 });
      expect(w.byId(result, "T4")).to.include({ ok: null });
      expect(w.byId(result, "T4").detail).to.include("0 wei in escrow");
      expect(w.byId(result, "T6")).to.include({ ok: true, detail: "2 submission(s): 1 by the worker, 1 by others (1 rejected)" });
      expect(w.byId(result, "T7")).to.include({ ok: true });
      expect(w.byId(result, "T8")).to.include({ ok: true, detail: "receipt 1" });
      expect(roundLib.checkText(result.ctx ?? ctx, fixed, result)).to.include("review check HOLDS");
      const record = roundLib.checkRecord(ctx, fixed, result, { rpc: "http://x", client: { name: "test" } });
      expect([record.phase, record.ok, record.reading.some((l) => l.includes("The review phase is the check after the round"))]).to.deep.equal(["review", true, true]);
      // the same block in the ready phase: the check before the round, which fails once an epoch has ended
      ({ result } = await w.check({ phase: "ready", round: fixed }));
      expect([result.ok, w.byId(result, "R3b").ok, w.byId(result, "R3b").detail]).to.deep.equal([false, false, "ended: 0, 1"]);
      expect(w.byId(result, "R4b")).to.include({ ok: true });
      // the review of a round whose last epoch has not ended does not hold yet
      const longer = w.writeRound({ ...fixed.round, epochs: { first: 0, last: 2 } });
      ({ result } = await w.check({ phase: "review", round: longer }));
      expect([result.ok, w.byId(result, "R3b").detail]).to.deep.equal([false, "not ended: 2"]);
      // a round that did not bridge: in the review that is a check that fails, before the round a report
      const second = await t2.mint(ctx, w.demander, { bounty, label: "r3-review-2" });
      await t2.fund(ctx, w.demander, { tokenId: second.tokenId, amount: bounty });
      const sub2 = await t2.submit(ctx, w.worker, { tokenId: second.tokenId, resultHash: ethers.id("r2") });
      await t2.accept(ctx, w.demander, { tokenId: second.tokenId, submissionId: sub2.submissionId });
      const unfixed = w.writeRound({ ...fixed.round, tender: { ...fixed.round.tender, tokenId: null } });
      ({ result } = await w.check({ phase: "review", round: unfixed, tokenId: second.tokenId }));
      expect([result.ok, w.byId(result, "T8").ok, w.byId(result, "T8").detail]).to.deep.equal([false, false, "not bridged at the block"]);
      // the round's fixed tender is the tender: --token-id may name it and no other (V027-03)
      let other = null;
      try { await w.check({ phase: "review", round: fixed, tokenId: second.tokenId }); } catch (e) { other = e; }
      expect(other.message).to.include(`the round fixes tender ${minted.tokenId}; --token-id ${second.tokenId} is another tender`);
      ({ result } = await w.check({ phase: "review", round: fixed, tokenId: minted.tokenId }));
      expect(result.ok).to.equal(true);
      // an empty tender - funded or not, no submission, no completion, no receipt - is no completed round (V027-02)
      const empty = await t2.mint(ctx, w.demander, { bounty, label: "r3-review-empty" });
      ({ result } = await w.check({ phase: "review", round: unfixed, tokenId: empty.tokenId }));
      expect([result.ok, w.byId(result, "T7"), w.byId(result, "T8")]).to.deep.equal([false,
        { id: "T7", what: "the worker's submission was accepted and its bounty paid or credited", ok: false, detail: "the round's worker made no submission on the tender" },
        { id: "T8", what: "the worker's accepted submission was confirmed to the ledger (the bridge)", ok: false, detail: "no submission, no receipt" }]);
      // a submission of the worker pending or rejected at the review: not a completion either
      const pendingT = await t2.mint(ctx, w.demander, { bounty, label: "r3-review-pending" });
      await t2.fund(ctx, w.demander, { tokenId: pendingT.tokenId, amount: bounty });
      await t2.submit(ctx, w.worker, { tokenId: pendingT.tokenId, resultHash: ethers.id("p") });
      ({ result } = await w.check({ phase: "review", round: unfixed, tokenId: pendingT.tokenId }));
      expect([result.ok, w.byId(result, "T7").ok, w.byId(result, "T7").detail, w.byId(result, "T8").ok]).to.deep.equal([false, false, "submission 1: pending", false]);
      // the review without a tender, where the round file names none and none is given: no completion to review, and it does not hold
      ({ result } = await w.check({ phase: "review", round: w.writeRound(w.round) }));
      expect([result.ok, result.tender, w.byId(result, "T0").ok]).to.deep.equal([false, null, false]);
      expect(w.byId(result, "T0").detail).to.include("cannot be reviewed");
      // the tender phase still needs one
      let none = null;
      try { await w.check({ phase: "tender", round: w.writeRound(w.round) }); } catch (e) { none = e; }
      expect(none.message).to.include("the tender phase needs the tender");
    } finally { fs.rmSync(w.dir, { recursive: true, force: true }); }
  });

  it("goes on from a tender step by the transaction it sent, and tells a replay, a conflict and a new attempt apart (L80, V026-03)", async () => {
    const w = await world({ first: 0, last: 1 });
    try {
      const ctx = await w.connect();
      const bounty = ethers.parseEther("0.002");
      // a mint under a label the key minted under already: nothing is sent, the first is named, and
      // --new mints another on purpose
      const first = await t2.mint(ctx, w.demander, { bounty, label: "r3-recover" });
      let again = null;
      try { await t2.mint(ctx, w.demander, { bounty, label: "r3-recover" }); } catch (e) { again = e; }
      expect(again.message).to.include(`owns 1 tender(s) under the label r3-recover already (tender ${first.tokenId}, minted in tx ${first.txHash})`);
      expect(again.message).to.include("nothing was sent");
      expect(await w.d.taskToken.submissionCountOf(first.tokenId)).to.equal(0n);
      const second = await t2.mint(ctx, w.demander, { bounty, label: "r3-recover", another: true });
      expect([second.alreadyDone, second.mintedBefore]).to.deep.equal([false, [first.tokenId]]);
      // --resume: the mint is recovered from the record of the run that sent it, and from its journal
      const recordFile = path.join(w.dir, "mint.json");
      fs.writeFileSync(recordFile, JSON.stringify(t2.runRecord(ctx, first, { rpc: "http://x" }), null, 2));
      const resumed = await t2.resume(ctx, "mint", recordFile);
      expect([resumed.command, resumed.tokenId, resumed.alreadyDone, resumed.recovered.kind, resumed.recovered.txHash, resumed.transactions]).to.deep.equal(["tender-mint", first.tokenId, true, "record", first.txHash, []]);
      expect(t2.runText(resumed)).to.include("sent by an earlier run");
      const journal = c2.reserveOutput(path.join(w.dir, "mint.journal"));
      c2.appendEvent(journal, { event: "submitted", step: "mint", txHash: first.txHash, from: w.demander.address, nonce: 0 });
      c2.releaseOutput(journal);
      const fromJournal = await t2.resume(ctx, "mint", path.join(w.dir, "mint.journal"));
      expect([fromJournal.tokenId, fromJournal.recovered.kind]).to.deep.equal([first.tokenId, "journal"]);
      // a hash the endpoint does not know: the nonce decides what is said, and nothing is sent
      const unknown = path.join(w.dir, "unknown.json");
      const nonceNow = await ethers.provider.getTransactionCount(w.demander.address);
      fs.writeFileSync(unknown, JSON.stringify({ transactions: [{ step: "mint", txHash: ethers.id("never"), from: w.demander.address, nonce: nonceNow - 1, status: "unknown" }] }));
      let said = null;
      try { await t2.resume(ctx, "mint", unknown); } catch (e) { said = e; }
      expect(said.message).to.include(`nonce ${nonceNow - 1} of ${w.demander.address} has been used since`);
      fs.writeFileSync(unknown, JSON.stringify({ transactions: [{ step: "mint", txHash: ethers.id("never"), from: w.demander.address, nonce: nonceNow + 5, status: "unknown" }] }));
      try { await t2.resume(ctx, "mint", unknown); } catch (e) { said = e; }
      expect(said.message).to.include("is still unused: the transaction was dropped");
        fs.writeFileSync(unknown, JSON.stringify({ transactions: [{ step: "fund", txHash: ethers.id("x"), from: w.demander.address, nonce: 0 }] }));
      try { await t2.resume(ctx, "mint", unknown); } catch (e) { said = e; }
      expect(said.message).to.include("names no transaction of a mint step with a hash");
      // the transaction is the step it is said to be (V027-04): a transfer of a tender put in a
      // record as a mint is not a mint - the call is transferFrom and the Transfer is not from the
      // zero address; a deposit by another key is not this key's; a record naming another tender
      const moved = await (await w.d.taskToken.connect(w.demander).transferFrom(w.demander.address, w.other.address, second.tokenId)).wait();
      const claimed = path.join(w.dir, "claimed.json");
      fs.writeFileSync(claimed, JSON.stringify({ transactions: [{ step: "mint", txHash: moved.hash, from: w.demander.address, nonce: moved.nonce ?? null }] }));
      let notMint = null;
      try { await t2.resume(ctx, "mint", claimed); } catch (e) { notMint = e; }
      expect(notMint.message).to.include("called a function this client does not know (selector 0x23b872dd), not mintTask: it is not a mint; nothing was sent");
      await (await w.d.taskToken.connect(w.other).transferFrom(w.other.address, w.demander.address, second.tokenId)).wait();
      fs.writeFileSync(claimed, JSON.stringify({ transactions: [{ step: "mint", txHash: first.txHash, from: w.other.address, nonce: 0 }] }));
      try { await t2.resume(ctx, "mint", claimed); } catch (e) { notMint = e; }
      expect(notMint.message, notMint.message).to.include(`was sent by ${w.demander.address}, not by ${w.other.address} as the record says`);
      const byOther = await (await w.d.taskToken.connect(w.other).fundTask(second.tokenId, 1n, { value: 1n })).wait();
      fs.writeFileSync(claimed, JSON.stringify({ transactions: [{ step: "fund", txHash: byOther.hash, from: w.other.address, nonce: null }] }));
      const othersDeposit = await t2.resume(ctx, "fund", claimed);
      expect([othersDeposit.funder, othersDeposit.amount]).to.deep.equal([w.other.address, 1n]); // the journal names the other key: its own deposit
      fs.writeFileSync(claimed, JSON.stringify({ transactions: [{ step: "fund", txHash: byOther.hash, from: w.demander.address, nonce: null }] }));
      try { await t2.resume(ctx, "fund", claimed); } catch (e) { notMint = e; }
      expect(notMint.message).to.include(`was sent by ${w.other.address}, not by ${w.demander.address}`);

      // the deposit: done by this key's deposit in the events; after the payout, a complete tender is
      // not deposited into again by itself, and --add is the explicit further deposit
      const funded = await t2.fund(ctx, w.demander, { tokenId: first.tokenId, amount: bounty });
      const fundRecord = path.join(w.dir, "fund.json");
      fs.writeFileSync(fundRecord, JSON.stringify(t2.runRecord(ctx, funded, { rpc: "http://x" })));
      const fundResumed = await t2.resume(ctx, "fund", fundRecord);
      expect([fundResumed.command, fundResumed.tokenId, fundResumed.amount, fundResumed.done.txHash, fundResumed.recovered.call]).to.deep.equal(["tender-fund", first.tokenId, bounty, funded.txHash, "fundTask"]);
      // a record of this client that names another tender than the transaction's is refused
      const misnamed = JSON.parse(JSON.stringify(t2.runRecord(ctx, funded, { rpc: "http://x" })));
      misnamed.tokenId = String(second.tokenId);
      fs.writeFileSync(claimed, JSON.stringify(misnamed));
      let misnamedErr = null;
      try { await t2.resume(ctx, "fund", claimed); } catch (e) { misnamedErr = e; }
      expect(misnamedErr.message).to.include(`is of tender ${first.tokenId}, and the record says tender ${second.tokenId}`);
      const sub = await t2.submit(ctx, w.worker, { tokenId: first.tokenId, resultHash: ethers.id("r") });
      const subRecord = path.join(w.dir, "submit.json");
      fs.writeFileSync(subRecord, JSON.stringify(t2.runRecord(ctx, sub, { rpc: "http://x" })));
      const accepted = await t2.accept(ctx, w.demander, { tokenId: first.tokenId, submissionId: sub.submissionId });
      expect([await w.d.taskToken.completionsOf(first.tokenId), await w.d.taskToken.escrowBalanceOf(first.tokenId)]).to.deep.equal([1n, 0n]);
      // the original deposit is still found by its event: nothing is sent
      const found = await t2.fund(ctx, w.demander, { tokenId: first.tokenId, amount: bounty });
      expect([found.alreadyDone, found.done.how, found.transactions.length]).to.deep.equal([true, "this key deposited the amount before", 0]);
      // another amount, which this key never deposited: the tender is complete, and nothing is sent
      let complete = null;
      try { await t2.fund(ctx, w.demander, { tokenId: first.tokenId, amount: bounty * 2n }); } catch (e) { complete = e; }
      expect(complete.message).to.include(`tender ${first.tokenId} is complete (1/1) and its escrow holds 0 wei`);
      expect(complete.message).to.include("nothing was sent");
      expect(await w.d.taskToken.escrowBalanceOf(first.tokenId)).to.equal(0n);
      const added = await t2.fund(ctx, w.demander, { tokenId: first.tokenId, amount: bounty * 2n, add: true });
      expect([added.alreadyDone, added.added, added.escrowAfter]).to.deep.equal([false, true, bounty * 2n]);
      // the submission and the acceptance recovered from their records
      const subResumed = await t2.resume(ctx, "submit", subRecord);
      expect([subResumed.command, subResumed.submissionId, subResumed.status, subResumed.resultHash]).to.deep.equal(["tender-submit", sub.submissionId, "accepted", ethers.id("r")]);
      const accRecord = path.join(w.dir, "accept.json");
      fs.writeFileSync(accRecord, JSON.stringify(t2.runRecord(ctx, accepted, { rpc: "http://x" })));
      const accResumed = await t2.resume(ctx, "accept", accRecord);
      expect([accResumed.command, accResumed.submissionId, accResumed.payment.state, accResumed.payment.accepted.txHash]).to.deep.equal(["tender-accept", sub.submissionId, "paid", accepted.txHash]);
      // a stranger's submission rejected (P98): the slot is released, the worker submits, and the
      // tender check keeps the rejected one as history
      const third = await t2.mint(ctx, w.demander, { bounty, label: "r3-released" });
      await t2.fund(ctx, w.demander, { tokenId: third.tokenId, amount: bounty });
      await (await w.d.taskToken.connect(w.other).submitFulfillment(third.tokenId, ethers.id("stranger"), "urn:s")).wait();
      await (await w.d.taskToken.connect(w.demander).rejectFulfillment(third.tokenId, 1n)).wait();
      let { result } = await w.check({ phase: "tender", tokenId: third.tokenId });
      expect(w.byId(result, "T6")).to.include({ ok: true, detail: "1 submission(s): 0 by the worker, 1 by others (1 rejected)" });
      expect(result.ok).to.equal(true);
      // the worker's wrong answer rejected: a new result is a new attempt, the same result is refused
      // unless --again says so, and the record counts the attempts
      const wrong = await t2.submit(ctx, w.worker, { tokenId: third.tokenId, resultHash: ethers.id("wrong") });
      expect([wrong.submissionId, wrong.attempt, wrong.rejectedBefore]).to.deep.equal([2n, 1, []]);
      await (await w.d.taskToken.connect(w.demander).rejectFulfillment(third.tokenId, 2n)).wait();
      let same = null;
      try { await t2.submit(ctx, w.worker, { tokenId: third.tokenId, resultHash: ethers.id("wrong") }); } catch (e) { same = e; }
      expect(same.message).to.include("submission 2 of");
      expect(same.message).to.include("committed to this result and was rejected: a new attempt commits to another result, or --again sends the same one knowingly; nothing was sent");
      expect(await w.d.taskToken.submissionCountOf(third.tokenId)).to.equal(2n);
      const corrected = await t2.submit(ctx, w.worker, { tokenId: third.tokenId, resultHash: ethers.id("corrected") });
      expect([corrected.alreadyDone, corrected.submissionId, corrected.status, corrected.attempt, corrected.rejectedBefore]).to.deep.equal([false, 3n, "pending", 2, [2n]]);
      expect(t2.runText(corrected)).to.include("attempt 2; rejected before: 2");
      expect(t2.runRecord(ctx, corrected, { rpc: "http://x" }).reading.some((l) => l.includes("This is attempt 2"))).to.equal(true);
      await (await w.d.taskToken.connect(w.demander).rejectFulfillment(third.tokenId, 3n)).wait();
      const knowingly = await t2.submit(ctx, w.worker, { tokenId: third.tokenId, resultHash: ethers.id("corrected"), again: true });
      expect([knowingly.submissionId, knowingly.attempt, knowingly.rejectedBefore]).to.deep.equal([4n, 3, [2n, 3n]]);
      ({ result } = await w.check({ phase: "tender", tokenId: third.tokenId }));
      expect(w.byId(result, "T6").detail).to.equal("4 submission(s): 3 by the worker, 1 by others (1 rejected)");
      // at the command line: --resume reads no key and sends nothing; --new and --again are flags
      const a = pouw("tender", "mint", "--manifest", w.manifestPath, "--resume", path.join(w.dir, "absent.json"));
      expect([a.status, a.stderr.includes("ENOENT") || a.stderr.includes("no such file")]).to.deep.equal([1, true]);
      const b = pouw("tender", "read", "5", "--manifest", w.manifestPath, "--resume", recordFile);
      expect([b.status, b.stderr.includes("--resume is for mint, fund, submit or accept")]).to.deep.equal([1, true]);
    } finally { fs.rmSync(w.dir, { recursive: true, force: true }); }
  });

  it("says how each acceptance paid from the events of its own transaction, never from the address's aggregate credit (L81, V026-04)", async () => {
    const w = await world({ first: 0, last: 1 });
    try {
      const ctx = await w.connect();
      const bounty = ethers.parseEther("0.002");
      // a tender of two completions, both to one fulfiller whose address takes a pushed payout only
      // once its storage is warm: the first acceptance is credited, the second is paid
      const cell = await deployed("GreedyReceiver", w.worker.address);
      const terms = { asset: ethers.ZeroAddress, rewardPerCompletion: bounty, maxCompletions: 2, submitBy: 0, settleBy: 0, epochLength: 0, maxCompletionsPerEpoch: 0, judgmentWindow: 3600 };
      const rc = await (await w.d.taskToken.connect(w.demander).mintTask(w.demander.address, w.demander.address, w.demander.address, ethers.id("two:td"), ethers.id("two:task"), "urn:two", terms)).wait();
      const tokenId = g.eventOf(rc, w.d.taskToken, "Transfer").args.tokenId;
      await t2.fund(ctx, w.demander, { tokenId, amount: 2n * bounty });
      const fromCell = async (text) => (await cell.connect(w.worker).execute(w.d.taskToken.target, 0, w.d.taskToken.interface.encodeFunctionData("submitFulfillment", [tokenId, ethers.id(text), `urn:${text}`]))).wait();
      await fromCell("first");
      const first = await t2.accept(ctx, w.demander, { tokenId, submissionId: 1n });
      expect([first.payment.state, first.payment.credited.amount, first.payment.creditNow]).to.deep.equal(["credited", bounty, bounty]);
      await (await w.worker.sendTransaction({ to: cell.target, value: 0n, gasLimit: 600000n })).wait();
      await fromCell("second");
      const before = await ethers.provider.getBalance(cell.target);
      const second = await t2.accept(ctx, w.demander, { tokenId, submissionId: 2n });
      expect((await ethers.provider.getBalance(cell.target)) - before).to.equal(bounty);
      // the second acceptance is paid: no PayoutCredited in its transaction, whatever the address's
      // credit from the first says
      expect([second.payment.state, second.payment.credited, second.payment.creditNow]).to.deep.equal(["paid", null, bounty]);
      expect(second.payment.aggregate).to.include("decides nothing about this one");
      // read back at a block, each acceptance from its own transaction
      let state = await t2.tenderState(ctx, null, tokenId, await g.pinBlock(ethers.provider, "latest"), { demander: w.demander.address, worker: w.worker.address });
      expect(state.submissions.map((s) => s.payment.state)).to.deep.equal(["credited", "paid"]);
      expect(state.submissions[0].payment.credited.txHash).to.equal(first.txHash);
      expect(state.submissions[1].payment.accepted.txHash).to.equal(second.txHash);
      // the credit withdrawn: the first is withdrawn, the second still paid
      await (await w.d.taskToken.connect(w.other).withdrawCredit(tokenId, cell.target)).wait();
      state = await t2.tenderState(ctx, null, tokenId, await g.pinBlock(ethers.provider, "latest"), {});
      expect(state.submissions.map((s) => [s.payment.state, s.payment.withdrawnSince.length])).to.deep.equal([["withdrawn", 1], ["paid", 0]]);
      // a credit withdrawn in part among several: said as what the aggregate cannot tell
      const other = await (await w.d.taskToken.connect(w.demander).mintTask(w.demander.address, w.demander.address, w.demander.address, ethers.id("three:td"), ethers.id("three:task"), "urn:three", { ...terms, maxCompletions: 3 })).wait();
      const token3 = g.eventOf(other, w.d.taskToken, "Transfer").args.tokenId;
      const greedy = await deployed("GreedyReceiver", w.worker.address);
      await t2.fund(ctx, w.demander, { tokenId: token3, amount: 3n * bounty });
      const from3 = async (text) => (await greedy.connect(w.worker).execute(w.d.taskToken.target, 0, w.d.taskToken.interface.encodeFunctionData("submitFulfillment", [token3, ethers.id(text), `urn:${text}`]))).wait();
      await from3("a"); await from3("b");
      // both credited (cold storage both times: the receiver takes nothing until it is warmed by a call with enough gas)
      const a = await t2.accept(ctx, w.demander, { tokenId: token3, submissionId: 1n });
      await (await w.d.taskToken.connect(w.demander).acceptFulfillment(token3, 2n)).wait();
      expect([a.payment.state, await w.d.taskToken.creditOf(token3, greedy.target)]).to.deep.equal(["credited", 2n * bounty]);
      // the contract withdraws the whole credit at once (ERC-8414 withdrawCredit): after it both are
      // withdrawn; before any withdrawal both are credited; the partly case needs a contract that
      // pays credits one by one, which this one does not - the state is defined and not reached here
      state = await t2.tenderState(ctx, null, token3, await g.pinBlock(ethers.provider, "latest"), {});
      expect(state.submissions.map((s) => s.payment.state)).to.deep.equal(["credited", "credited"]);
      await (await w.worker.sendTransaction({ to: greedy.target, value: 0n, gasLimit: 600000n })).wait();
      await (await w.d.taskToken.connect(w.other).withdrawCredit(token3, greedy.target)).wait();
      state = await t2.tenderState(ctx, null, token3, await g.pinBlock(ethers.provider, "latest"), {});
      expect(state.submissions.map((s) => s.payment.state)).to.deep.equal(["withdrawn", "withdrawn"]);
      // evidence that cannot be read: a log range that does not reach the acceptance
      const narrow = { ...ctx, tenderFromBlock: (await ethers.provider.getBlockNumber()) + 1 };
      const unread = await t2.paymentOf(narrow, t2.contractOf(ctx, null), token3, 1n, greedy.target, {});
      expect([unread.state, unread.evidence.includes("no FulfillmentAccepted event of submission 1")]).to.deep.equal(["evidence-insufficient", true]);
      expect(unread.meaning).to.include("could not be read");
    } finally { fs.rmSync(w.dir, { recursive: true, force: true }); }
  });
});
