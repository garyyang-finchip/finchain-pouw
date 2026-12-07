#!/usr/bin/env node
// The steward's part of round R3 (docs/r3-operation.md 4): admit the round's demander and worker and
// declare each under the operator the round file names, so that both are in force for the round's
// first epoch, and fund each up to a stated balance - once. Nothing else: the steward never acts for
// a party. Every transaction is journaled when the endpoint takes it and is never sent twice, and
// the record lists each with its hash, as the round's acceptance asks (docs/r3-plan.md 7, and C9 of its section 10).
"use strict";

const fs = require("fs");
const path = require("path");
const { ethers } = require("ethers");
const c = require("./lib/common");
const a2 = require("../client/lib/audit2");
const roundLib = require("../client/lib/round");

const SCHEMA = "finchain-pouw.r3-steward/1";
const MIN_LEFT = 600n; // seconds the current epoch must still have when the round begins in the next one
const ROLES = ["demander", "worker"];

const USAGE = `usage: node scripts/r3-steward.js plan|send --manifest <file> --round <file> --keys <directory> --out <directory>
                                  [--steward <name>] [--demander-eth <x>] [--worker-eth <x>] [--rpc <url>] [--yes]

  plan   read only: the round's parties as the policy's log has them for the round's first epoch,
         their balances, and the transactions send would make
  send   the steward admits each party and declares its operator where the log does not have it so
         for the first epoch, and funds each party once up to its balance (--demander-eth, default
         0.002; --worker-eth, default 0.001). Sends only with --yes. A transaction taken by the
         endpoint is journaled and never sent again; a party funded once is not funded again

The round file must name both parties' addresses and the round's epochs. The round's first epoch
must be the policy's next epoch or a later one - an admission takes effect from the epoch after
its transaction - and when it is the next one, the current epoch must have ${MIN_LEFT / 60n} minutes left.
Exit status: 0 done or nothing to do; 2 refused (the round, the timing or the key); 1 failure.`;

const plain = (x) => JSON.parse(JSON.stringify(x, (_, v) => (typeof v === "bigint" ? v.toString() : v)));
const eth = (wei) => `${ethers.formatEther(wei)} ETH`;

class Refused extends Error {}

/// The round, checked for what the steward needs: both parties' addresses and the epochs.
function loadRound(roundPath, manifestPath, manifest) {
  const r = roundLib.readRound(roundPath);
  roundLib.bindRound(r, manifestPath, manifest);
  const missing = r.incomplete.filter((m) => m.startsWith("parties.") || m.startsWith("epochs."));
  if (missing.length > 0) throw new Refused(`${roundPath}: not filled in: ${missing.join(", ")} - the steward admits named addresses for named epochs`);
  return r;
}

/// What the steward would send, read at one block: the parties' admission and operator as the
/// policy's log has them registered for the round's first epoch, the balances, and the funding done
/// before (from `state`). Throws Refused when the round cannot begin as its file says.
async function planSteward(ctx, r, steward, { state = null, targets = {} } = {}) {
  const round = r.round;
  const block = await ctx.provider.getBlock("latest");
  const now = BigInt(block.timestamp);
  const onchainSteward = await ctx.policy.steward({ blockTag: block.number });
  if (ethers.getAddress(onchainSteward) !== ethers.getAddress(steward.address)) throw new Refused(`the policy's steward is ${onchainSteward}; the key given is ${steward.address}`);
  if (ethers.getAddress(round.parties.steward.address) !== ethers.getAddress(steward.address)) throw new Refused(`the round's steward is ${round.parties.steward.address}; the key given is ${steward.address}`);
  if (await ctx.policy.paused({ blockTag: block.number })) throw new Refused("recording is paused: the round cannot begin");
  const current = await ctx.policy.currentEpoch({ blockTag: block.number });
  const next = current + 1n;
  const end = await ctx.policy.epochEnd(current, { blockTag: block.number });
  const first = BigInt(round.epochs.first);
  if (first < next) throw new Refused(`the round's first epoch is ${first}; an admission sent now takes effect from epoch ${next}: give the round a later first epoch`);
  if (first === next && end - now < MIN_LEFT) {
    throw new Refused(`epoch ${current} ends in ${end - now} s: a transaction sent now could land in epoch ${next} and take effect only from epoch ${next + 1n}, after the round's first epoch ${first}. Wait for epoch ${next} and give the round a later first epoch`);
  }
  const at = await a2.policyAt(ctx, first, block.number);
  const steps = [];
  const parties = {};
  for (const role of ROLES) {
    const p = round.parties[role];
    const address = ethers.getAddress(p.address);
    const operator = Number(p.operator);
    const admitted = at.isAdmitted(address);
    const declared = Number(at.operatorOf(address));
    const balance = await ctx.provider.getBalance(address, block.number);
    const target = ethers.parseEther(String(targets[role] ?? (role === "demander" ? "0.002" : "0.001")));
    parties[role] = { address, operator, admitted, declared, balance, target };
    if (!admitted) steps.push({ step: `admit the ${role}`, role, party: address, kind: "admit" });
    if (declared !== operator) steps.push({ step: `declare the ${role} under operator ${operator}`, role, party: address, kind: "declare", operator });
    const funded = state?.txs?.[`fund the ${role}`];
    if (funded) parties[role].fundedBefore = funded.hash;
    else if (balance < target) steps.push({ step: `fund the ${role}`, role, party: address, kind: "fund", value: target - balance });
  }
  return { block: block.number, timestamp: now, current, next, end, first, parties, steps };
}

/// Send the planned steps, each once: a step whose transaction the state names is waited for and
/// never sent again, and a transaction whose outcome cannot be found stops the run.
async function sendSteward(ctx, r, steward, plan, { state, save = () => {}, journal = () => {}, log = () => {} }) {
  state.txs ??= {};
  const policy = ctx.policy.connect(steward);
  const iface = ctx.policy.interface;
  for (const s of plan.steps) {
    const known = state.txs[s.step];
    let rc = null;
    if (known?.hash) {
      rc = await ctx.provider.getTransactionReceipt(known.hash);
      if (!rc && (await ctx.provider.getTransaction(known.hash))) rc = await ctx.provider.waitForTransaction(known.hash);
      if (!rc) throw new Error(`${s.step}: the transaction ${known.hash} taken before is neither mined nor pending: look it up before anything is sent again`);
    } else {
      const tx = s.kind === "admit" ? await policy.setAdmission(s.party, true)
        : s.kind === "declare" ? await policy.declareOperator(s.party, s.operator)
          : await steward.sendTransaction({ to: s.party, value: s.value });
      state.txs[s.step] = { hash: tx.hash, nonce: tx.nonce, role: s.role, party: s.party, kind: s.kind, ...(s.value !== undefined ? { value: s.value.toString() } : {}), ...(s.operator !== undefined ? { operator: s.operator } : {}) };
      save();
      journal({ event: "taken", step: s.step, hash: tx.hash, nonce: tx.nonce });
      rc = await tx.wait();
    }
    if (rc.status !== 1) { journal({ event: "failed", step: s.step, hash: rc.hash, block: rc.blockNumber }); throw new Error(`${s.step}: the transaction ${rc.hash} failed`); }
    let fromEpoch = null;
    for (const lg of rc.logs) {
      try { const ev = iface.parseLog(lg); if (ev && (ev.name === "AdmissionSet" || ev.name === "OperatorDeclared")) fromEpoch = ev.args.fromEpoch.toString(); } catch { /* not the policy's */ }
    }
    state.txs[s.step] = { ...state.txs[s.step], status: rc.status, block: rc.blockNumber, gasUsed: rc.gasUsed.toString(), ...(fromEpoch !== null ? { fromEpoch } : {}) };
    save();
    journal({ event: "confirmed", step: s.step, hash: rc.hash, block: rc.blockNumber });
    log(`  ${s.step}: ${rc.hash} in block ${rc.blockNumber}${fromEpoch !== null ? `, from epoch ${fromEpoch}` : ""}`);
    if (fromEpoch !== null && BigInt(fromEpoch) > plan.first) throw new Error(`${s.step}: it takes effect from epoch ${fromEpoch}, after the round's first epoch ${plan.first}: the round file needs a later first epoch`);
  }
  // read back: both parties as the log has them for the round's first epoch
  const block = await ctx.provider.getBlockNumber();
  const at = await a2.policyAt(ctx, plan.first, block);
  const after = {};
  for (const role of ROLES) {
    const p = r.round.parties[role];
    const address = ethers.getAddress(p.address);
    after[role] = { address, admitted: at.isAdmitted(address), operator: Number(at.operatorOf(address)), expectedOperator: Number(p.operator), balance: (await ctx.provider.getBalance(address, block)).toString() };
  }
  const ok = ROLES.every((role) => after[role].admitted && after[role].operator === after[role].expectedOperator);
  return { block, after, ok };
}

function record(ctx, r, steward, plan, result, state, { rpc = "", roundPath }) {
  return plain({
    schema: SCHEMA,
    recordedAt: new Date().toISOString(),
    client: { version: c.version(), ...c.hostInfo() },
    environment: r.round.environment,
    labels: [...r.round.labels],
    round: { name: r.round.name, file: path.relative(c.root, path.resolve(roundPath)), sha256: r.sha256 },
    deployment: { name: ctx.deployment.name, chainId: ctx.chainId, ledger: ctx.address, policy: ctx.policy.target, endpoint: c.endpointHost(rpc) },
    steward: steward.address,
    epochs: { first: r.round.epochs.first, last: r.round.epochs.last },
    planned: { block: plan.block, currentEpoch: plan.current, steps: plan.steps.map((s) => s.step) },
    transactions: Object.entries(state.txs ?? {}).map(([step, t]) => ({ step, ...t })),
    readBack: result,
    result: result.ok ? "both parties admitted and under the round's operators for its first epoch" : "a party is not as the round needs it",
    reading: [
      "Every transaction listed was sent by the round's steward key. An admission and an operator declaration take effect from the epoch named fromEpoch; the read-back is the policy's log replayed for the round's first epoch at the block named.",
      "A funding is a transfer of test-network ETH for gas and the bounty; it is recorded as funding by the project, and it does not make the party one the operator holds.",
    ],
  });
}

async function main() {
  const opts = c.parse(process.argv.slice(2), ["yes"]);
  const step = opts._[0];
  if (opts.help || !["plan", "send"].includes(step)) { console.log(USAGE); return opts.help ? 0 : 1; }
  const manifestPath = c.need(opts.manifest, "--manifest");
  const manifest = c.readJson(manifestPath);
  const roundPath = c.need(opts.round, "--round");
  const keys = c.expand(c.need(opts.keys, "--keys"));
  if (c.inRepository(keys)) throw new Error(`${keys} is inside this repository's checkout: keys stay outside it`);
  const out = c.expand(c.need(opts.out, "--out"));
  const rpc = c.need(opts.rpc ?? process.env.POUW_RPC ?? manifest.rpc, "--rpc (or POUW_RPC, or the manifest's rpc)");
  let r;
  try { r = loadRound(roundPath, manifestPath, manifest); } catch (e) { if (e instanceof Refused) { console.error(`r3-steward: ${e.message}`); return 2; } throw e; }
  const provider = c.connectRpc(rpc);
  const ctx = await a2.connect(roundLib.deploymentView(manifest, r), provider, { tag: "latest" });
  const steward = c.walletOf(keys, opts.steward ?? "steward", provider);
  const statePath = path.join(out, "r3-steward-state.json");
  const state = fs.existsSync(statePath) ? c.readJson(statePath) : { schema: `${SCHEMA}.state`, round: r.round.name, ledger: ctx.address, txs: {} };
  if (state.ledger !== ctx.address) throw new Error(`${statePath} belongs to another deployment`);
  let plan;
  try { plan = await planSteward(ctx, r, steward, { state, targets: { demander: opts["demander-eth"], worker: opts["worker-eth"] } }); } catch (e) {
    if (e instanceof Refused) { console.error(`r3-steward: ${e.message}`); return 2; }
    throw e;
  }
  console.log(`round ${r.round.name} (${r.round.environment}: ${r.round.labels.join(", ")}), epochs ${r.round.epochs.first} to ${r.round.epochs.last}; at block ${plan.block} epoch ${plan.current}, ${plan.end - plan.timestamp} s left`);
  for (const role of ROLES) {
    const p = plan.parties[role];
    console.log(`  ${role} ${p.address}: for epoch ${plan.first} ${p.admitted ? "admitted" : "not admitted"}, operator ${p.declared || "undeclared"} (the round's: ${p.operator}); ${eth(p.balance)}${p.fundedBefore ? `, funded before by ${p.fundedBefore}` : ""}`);
  }
  if (plan.steps.length === 0) console.log("nothing to send: both parties are as the round needs them, and each was funded or holds its balance");
  else for (const s of plan.steps) console.log(`  - ${s.step}${s.value !== undefined ? `: ${eth(s.value)}` : ""}`);
  if (step === "plan" || plan.steps.length === 0) return 0;
  if (!opts.yes) { console.log("nothing sent: run again with --yes"); return 0; }
  fs.mkdirSync(out, { recursive: true });
  const journalFile = path.join(out, "r3-steward.journal.jsonl");
  const journal = (e) => fs.appendFileSync(journalFile, `${JSON.stringify(plain({ at: new Date().toISOString(), ...e }))}\n`);
  const result = await sendSteward(ctx, r, steward, plan, { state, save: () => c.writeJson(statePath, state), journal, log: console.log });
  const file = c.freshPath(out, "r3-steward");
  c.createJson(file, record(ctx, r, steward, plan, result, state, { rpc, roundPath }));
  for (const role of ROLES) {
    const a = result.after[role];
    console.log(`  ${role} for epoch ${plan.first}: ${a.admitted ? "admitted" : "NOT admitted"}, operator ${a.operator || "undeclared"}${a.operator === a.expectedOperator ? "" : ` (NOT the round's ${a.expectedOperator})`}`);
  }
  console.log(`written: ${path.basename(file)}`);
  return result.ok ? 0 : 2;
}

if (require.main === module) c.run(main, "r3-steward");

module.exports = { SCHEMA, MIN_LEFT, Refused, loadRound, planSteward, sendSteward, record };
