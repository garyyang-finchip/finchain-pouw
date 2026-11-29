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

const root = path.join(__dirname, "..");
const deployed = async (name, ...args) => (await ethers.getContractFactory(name)).deploy(...args);
const pouw = (...args) => spawnSync(process.execPath, [path.join(root, "client", "pouw.js"), ...args, "--rpc", "http://127.0.0.1:9"], { encoding: "utf8", timeout: 20000 });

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
      // at the command line: a round is bound before anything is read, and is for ledger v2 only
      const a = pouw("status", "--manifest", otherManifest, "--round", w.roundPath);
      expect([a.status, a.stderr.includes("this round is not a view of that file")]).to.deep.equal([1, true]);
      const b = pouw("status", "--manifest", path.join(root, "deployments", "finchain-sepolia-r2.json"), "--round", w.roundPath);
      expect([b.status, b.stderr.includes("--round is for a deployment of ledger v2")]).to.deep.equal([1, true]);
      const c = pouw("round-check", "--manifest", w.manifestPath);
      expect([c.status, c.stderr.includes("round-check needs --round")]).to.deep.equal([1, true]);
      const e = pouw("round-check", "--manifest", w.manifestPath, "--round", w.roundPath, "--phase", "later");
      expect([e.status, e.stderr.includes("--phase is ready or tender")]).to.deep.equal([1, true]);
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
      expect([again.alreadyDone, again.transactions.length, again.txHash]).to.deep.equal([true, 0, null]);
      // the tender phase of the check, before any submission
      let { result } = await w.check({ phase: "tender", tokenId: minted.tokenId });
      for (const id of ["T1", "T2", "T3a", "T3b", "T3c", "T4", "T5", "T6"]) expect([id, w.byId(result, id).ok]).to.deep.equal([id, true]);
      expect(w.byId(result, "T3d").ok).to.equal(true); // no deadlines set
      expect(result.tender.submissions).to.deep.equal([]);
      expect(result.ok).to.equal(true);
      // on another tender, a submission by a stranger shows as other and fails T6; with one completion
      // allowed, it also holds the tender's one slot until it is judged or released, which is why the
      // operation package has the demander reject what is not the worker's
      const blocked = await t2.mint(ctx, w.demander, { bounty, label: "r3-blocked" });
      await t2.fund(ctx, w.demander, { tokenId: blocked.tokenId, amount: bounty });
      await (await w.d.taskToken.connect(w.other).submitFulfillment(blocked.tokenId, ethers.id("x"), "urn:x")).wait();
      ({ result } = await w.check({ phase: "tender", tokenId: blocked.tokenId }));
      expect(w.byId(result, "T6")).to.include({ ok: false, detail: "1 submission(s): 0 by the worker, 1 by others" });
      expect(result.tender.submissions[0].role).to.equal("other");
      let held = null;
      try { await t2.submit(ctx, w.worker, { tokenId: blocked.tokenId, resultHash: ethers.id("y") }); } catch (e) { held = e; }
      expect(held.message).to.include("completions exhausted");
      expect(held.message).to.include("nothing was sent");
      // the worker submits; a second run finds its own submission and sends nothing - never the latest one
      const hash = t2.resultHashOf({ resultText: "the answer" });
      expect(hash).to.equal(ethers.keccak256(ethers.toUtf8Bytes("the answer")));
      expect(() => t2.resultHashOf({ resultText: "a", resultHash: ethers.ZeroHash })).to.throw("not both");
      expect(() => t2.resultHashOf({ resultHash: "0x12" })).to.throw("32 bytes");
      expect(() => t2.resultHashOf({})).to.throw("commits to a result");
      const submitted = await t2.submit(ctx, w.worker, { tokenId: minted.tokenId, resultHash: hash, onEvent });
      expect([submitted.submissionId, submitted.status, submitted.alreadyDone]).to.deep.equal([1n, "pending", false]);
      const resubmit = await t2.submit(ctx, w.worker, { tokenId: minted.tokenId, resultHash: ethers.id("another"), onEvent });
      expect([resubmit.alreadyDone, resubmit.submissionId, resubmit.resultHash, resubmit.transactions.length]).to.deep.equal([true, 1n, hash, 0]);
      // only the acceptance authority accepts, and nothing is sent for anyone else
      let refused = null;
      try { await t2.accept(ctx, w.worker, { tokenId: minted.tokenId, submissionId: 1n, onEvent }); } catch (e) { refused = e; }
      expect(refused.message).to.include("the acceptance authority of tender");
      expect(refused.message).to.include("nothing was sent");
      const before = await ethers.provider.getBalance(w.worker.address);
      const accepted = await t2.accept(ctx, w.demander, { tokenId: minted.tokenId, submissionId: 1n, onEvent });
      expect([accepted.status, accepted.payment.state, accepted.payment.credited, accepted.payment.creditNow]).to.deep.equal(["accepted", "paid", null, 0n]);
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
      expect([state.submissions[0].payment.state, state.submissions[0].payment.withdrawn.length]).to.deep.equal(["withdrawn", 1]);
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
});
