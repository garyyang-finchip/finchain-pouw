"use strict";

// The steward's part of round R3 (scripts/r3-steward.js, docs/r3-operation.md 4): the round's
// demander and worker admitted and declared under the round's operators in time for its first epoch,
// each funded once; nothing sent twice; a round that cannot begin as its file says refused before
// anything is sent; the round check's ready phase holding afterwards; and a second worker under a
// round file of its own, beside the first with the same demander (L119).

const fs = require("fs");
const os = require("os");
const path = require("path");
const { expect } = require("chai");
const t = require("./v2.helpers");
const { ethers, h, g } = t;
const a2 = require("../client/lib/audit2");
const roundLib = require("../client/lib/round");
const t2 = require("../client/lib/tender2");
const steward3 = require("../scripts/r3-steward");
const http = require("http");
const { spawn } = require("child_process");

const root = path.join(__dirname, "..");

/// The in-process network behind an endpoint on the loopback, and the script as a subprocess on it.
async function endpoint() {
  const hre = require("hardhat");
  const server = http.createServer((req, res) => {
    let body = ""; req.on("data", (x) => { body += x; });
    req.on("end", async () => {
      const one = async (q) => {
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
    const child = spawn(process.execPath, [path.join(root, "scripts", "r3-steward.js"), ...args, "--rpc", url], { cwd: root, env: { ...process.env, POUW_POLL_MS: "50" }, stdio: ["ignore", "pipe", "pipe"] });
    let stdout = ""; let stderr = "";
    child.stdout.on("data", (x) => { stdout += x; }); child.stderr.on("data", (x) => { stderr += x; });
    child.on("close", (status) => resolve({ status, stdout, stderr }));
  });
  return { run, close: () => new Promise((resolve) => server.close(resolve)) };
}

/// A deployment with nobody admitted, a manifest for it, and a round file naming a fresh demander
/// under operator 1 and a fresh worker under operator 2 for epochs `first` to `last`.
async function world({ first = 1, last = 2 } = {}) {
  const [steward, , , , outsider] = await ethers.getSigners();
  const d = await t.deploy({ start: true });
  const demander = ethers.Wallet.createRandom();
  const worker = ethers.Wallet.createRandom();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pouw-r3-steward-"));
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
    schema: roundLib.ROUND_SCHEMA, name: "fixture-r3", round: "R3", environment: "local-devnet", labels: ["second-operator-pilot", "internal-participant"],
    deployment: { name: "fixture", manifest: manifestPath, manifestSha256: roundLib.fileSha256(manifestPath), chainId: Number(d.chainId), ledger: d.ledgerAddress, tenderContract: d.taskToken.target },
    epochs: { first, last }, params: { version: 1, values, sha256: roundLib.paramsSha256(values) },
    parties: { demander: { address: demander.address, operator: 1, kind: "wallet" }, worker: { address: worker.address, operator: 2, kind: "wallet" }, steward: { address: steward.address } },
    operatorsDiffer: [["demander", "worker"]],
    tender: { acceptance: "demander", verifier: null, asset: "native", minBountyWei: String(t.DEFAULT_PARAMS.minBountyWei), tokenId: null },
  };
  const roundPath = path.join(dir, "round.json");
  const write = (value) => { fs.writeFileSync(roundPath, JSON.stringify(value, null, 2) + "\n"); return steward3.loadRound(roundPath, manifestPath, manifest); };
  const r = write(round);
  const connect = async (withRound) => a2.connect(roundLib.deploymentView(manifest, withRound), ethers.provider, { tag: "latest" });
  return { d, dir, manifest, manifestPath, round, roundPath, write, r, steward, outsider, demander, worker, connect };
}

describe("Round R3: the steward's part", () => {
  it("admits and declares both parties for the round's first epoch and funds each once; run again it sends nothing, and the ready check holds (L105)", async () => {
    const w = await world();
    try {
      const ctx = await w.connect(w.r);
      const state = { txs: {} };
      const plan = await steward3.planSteward(ctx, w.r, w.steward, { state });
      expect(plan.steps.map((s) => s.step)).to.deep.equal([
        "admit the demander", "declare the demander under operator 1", "fund the demander",
        "admit the worker", "declare the worker under operator 2", "fund the worker",
      ]);
      expect([plan.current, plan.first]).to.deep.equal([0n, 1n]);
      const journal = [];
      const result = await steward3.sendSteward(ctx, w.r, w.steward, plan, { state, journal: (e) => journal.push(e) });
      expect(result.ok).to.equal(true);
      expect(result.after.demander).to.include({ admitted: true, operator: 1 });
      expect(result.after.worker).to.include({ admitted: true, operator: 2 });
      expect(await ethers.provider.getBalance(w.demander.address)).to.equal(ethers.parseEther("0.002"));
      expect(await ethers.provider.getBalance(w.worker.address)).to.equal(ethers.parseEther("0.001"));
      // every step taken once and confirmed, each admission and declaration from epoch 1
      expect(journal.filter((e) => e.event === "taken").map((e) => e.step)).to.deep.equal(plan.steps.map((s) => s.step));
      expect(Object.values(state.txs).filter((x) => x.kind !== "fund").every((x) => x.fromEpoch === "1")).to.equal(true);
      // the record lists each steward transaction with its hash
      const rec = steward3.record(ctx, w.r, w.steward, plan, result, state, { roundPath: w.roundPath });
      expect(rec.schema).to.equal(steward3.SCHEMA);
      expect(rec.transactions.map((x) => x.step)).to.deep.equal(plan.steps.map((s) => s.step));
      expect(rec.transactions.every((x) => /^0x[0-9a-f]{64}$/.test(x.hash) && x.status === 1)).to.equal(true);
      // run again: nothing to send, the funding not repeated even after the party spends
      const block = await ethers.provider.getBlockNumber();
      const again = await steward3.planSteward(ctx, w.r, w.steward, { state });
      expect(again.steps).to.deep.equal([]);
      expect(again.parties.worker.fundedBefore).to.equal(state.txs["fund the worker"].hash);
      await steward3.sendSteward(ctx, w.r, w.steward, again, { state });
      expect(await ethers.provider.getBlockNumber()).to.equal(block);
      // the round check before the round's first epoch: both parties registered for it, ready
      const check = await roundLib.roundCheck(await w.connect(w.r), w.r, { phase: "ready", pin: await g.pinBlock(ethers.provider, "latest"), tenderState: t2.tenderState });
      for (const e of ["1", "2"]) {
        for (const role of ["demander", "worker"]) {
          expect(check.checks.find((x) => x.id === `R6c-${e}-${role}`).ok, `R6c-${e}-${role}`).to.equal(true);
          expect(check.checks.find((x) => x.id === `R6d-${e}-${role}`).ok, `R6d-${e}-${role}`).to.equal(true);
        }
      }
    } finally { fs.rmSync(w.dir, { recursive: true, force: true }); }
  });

  it("two workers, two round files, one demander: run under the second file with its own state, the steward admits, declares and funds the second worker only, and the ready check holds for each file (L119)", async () => {
    const w = await world();
    try {
      const s1 = { txs: {} };
      const ctx = await w.connect(w.r);
      await steward3.sendSteward(ctx, w.r, w.steward, await steward3.planSteward(ctx, w.r, w.steward, { state: s1 }), { state: s1 });
      // the second worker's file: the same deployment, demander, epochs and operators, another worker under operator 2
      const worker2 = ethers.Wallet.createRandom();
      const path2 = path.join(w.dir, "round-w2.json");
      fs.writeFileSync(path2, JSON.stringify({ ...w.round, name: "fixture-r3-w2", parties: { ...w.round.parties, worker: { address: worker2.address, operator: 2, kind: "wallet" } } }, null, 2) + "\n");
      const r2 = steward3.loadRound(path2, w.manifestPath, w.manifest);
      const ctx2 = await w.connect(r2);
      const s2 = { txs: {} }; // its own state, as its own --out directory gives it
      const p2 = await steward3.planSteward(ctx2, r2, w.steward, { state: s2 });
      expect(p2.steps.map((s) => s.step)).to.deep.equal(["admit the worker", "declare the worker under operator 2", "fund the worker"]);
      const before = await ethers.provider.getBalance(w.demander.address);
      const result = await steward3.sendSteward(ctx2, r2, w.steward, p2, { state: s2 });
      expect(result.ok).to.equal(true);
      expect(result.after.worker).to.include({ address: worker2.address, admitted: true, operator: 2 });
      expect(await ethers.provider.getBalance(w.demander.address)).to.equal(before);
      expect(await ethers.provider.getBalance(worker2.address)).to.equal(ethers.parseEther("0.001"));
      // each file's parties registered for both of its epochs, the demander and the worker under operators that differ
      for (const r of [w.r, r2]) {
        const check = await roundLib.roundCheck(await w.connect(r), r, { phase: "ready", pin: await g.pinBlock(ethers.provider, "latest"), tenderState: t2.tenderState });
        for (const e of ["1", "2"]) {
          for (const id of [`R6c-${e}-demander`, `R6c-${e}-worker`, `R6d-${e}-demander`, `R6d-${e}-worker`, `R6e-${e}-demander-worker`]) {
            expect(check.checks.find((x) => x.id === id).ok, `${r.round.name} ${id}`).to.equal(true);
          }
        }
      }
    } finally { fs.rmSync(w.dir, { recursive: true, force: true }); }
  });

  it("refuses before anything is sent: a round that names no parties or epochs, a first epoch that has begun, too little time left, a key that is not the steward (L106)", async () => {
    const w = await world();
    try {
      // a draft round file: the parties' addresses and the epochs not filled in
      expect(() => w.write({ ...w.round, epochs: { first: null, last: null } })).to.throw(steward3.Refused, "epochs.first, epochs.last");
      expect(() => w.write({ ...w.round, parties: { ...w.round.parties, worker: { ...w.round.parties.worker, address: null } } })).to.throw(steward3.Refused, "parties.worker.address");
      const block = await ethers.provider.getBlockNumber();
      // the round's first epoch is the current one: an admission now takes effect only from the next
      const now = w.write({ ...w.round, epochs: { first: 0, last: 1 } });
      await expectRefused(steward3.planSteward(await w.connect(now), now, w.steward), "takes effect from epoch 1");
      // the key is not the policy's steward
      const r = w.write(w.round);
      await expectRefused(steward3.planSteward(await w.connect(r), r, w.outsider), "the policy's steward is");
      // five minutes before the end of epoch 0, with the round beginning in epoch 1
      await h.setTime(w.d.genesisTime + w.d.duration - 300n);
      await expectRefused(steward3.planSteward(await w.connect(r), r, w.steward), "could land in epoch 1");
      expect(await ethers.provider.getBlockNumber()).to.be.lessThanOrEqual(block + 1);
      expect(await w.d.policy.isAdmitted(w.worker.address)).to.equal(false);
    } finally { fs.rmSync(w.dir, { recursive: true, force: true }); }
  });
});

describe("Round R3: the steward's part at the command line", () => {
  it("plans, sends only with --yes, writes the record once and sends nothing the second time (L105)", async () => {
    const w = await world();
    const e = await endpoint();
    const keys = fs.mkdtempSync(path.join(os.tmpdir(), "pouw-r3-keys-"));
    try {
      // a steward key made for the test, in a key file: the policy's stewardship handed to it in two steps
      const fresh = ethers.Wallet.createRandom().connect(ethers.provider);
      await (await w.steward.sendTransaction({ to: fresh.address, value: ethers.parseEther("1") })).wait();
      await (await w.d.policy.transferStewardship(fresh.address)).wait();
      await (await w.d.policy.connect(fresh).acceptStewardship()).wait();
      fs.writeFileSync(path.join(keys, "steward.key"), `${fresh.privateKey}\n`, { mode: 0o600 });
      const r = w.write({ ...w.round, parties: { ...w.round.parties, steward: { address: fresh.address } } });
      const out = path.join(w.dir, "out");
      const args = ["--manifest", w.manifestPath, "--round", w.roundPath, "--keys", keys, "--out", out];
      const plan = await e.run("plan", ...args);
      expect(plan.status, plan.stderr).to.equal(0);
      expect(plan.stdout).to.include("- admit the worker").and.include("- declare the worker under operator 2").and.include("- fund the demander: 0.002 ETH");
      const dry = await e.run("send", ...args);
      expect([dry.status, dry.stdout.includes("nothing sent: run again with --yes")]).to.deep.equal([0, true]);
      expect(await w.d.policy.isAdmitted(w.worker.address)).to.equal(false);
      const sent = await e.run("send", ...args, "--yes");
      expect(sent.status, sent.stderr).to.equal(0);
      expect(sent.stdout).to.include("worker for epoch 1: admitted, operator 2");
      const records = fs.readdirSync(out).filter((f) => f.startsWith("r3-steward-") && f.endsWith(".json") && f !== "r3-steward-state.json");
      expect(records.length).to.equal(1);
      const rec = JSON.parse(fs.readFileSync(path.join(out, records[0]), "utf8"));
      expect([rec.schema, rec.steward, rec.transactions.length, rec.readBack.ok, rec.round.sha256]).to.deep.equal([steward3.SCHEMA, fresh.address, 6, true, r.sha256]);
      expect(JSON.stringify(rec)).to.not.include(fresh.privateKey.slice(2));
      const journal = fs.readFileSync(path.join(out, "r3-steward.journal.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l));
      expect(journal.filter((x) => x.event === "taken").length).to.equal(6);
      const again = await e.run("send", ...args, "--yes");
      expect([again.status, again.stdout.includes("nothing to send")]).to.deep.equal([0, true]);
      expect(fs.readdirSync(out).filter((f) => f.startsWith("r3-steward-") && f !== "r3-steward-state.json" && f.endsWith(".json")).length).to.equal(1);
    } finally { await e.close(); fs.rmSync(w.dir, { recursive: true, force: true }); fs.rmSync(keys, { recursive: true, force: true }); }
  });
});

async function expectRefused(promise, text) {
  let error = null;
  try { await promise; } catch (e) { error = e; }
  expect(error, "refused").to.be.instanceOf(steward3.Refused);
  expect(error.message).to.include(text);
}
