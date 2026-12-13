#!/usr/bin/env node
// The steward's part of M6-0 for a cell account (docs/m6-ai-node.md 5.1; specs/cell-adapter/1 section
// 3): admit the account, declare it under its operator of record and bind the deployment's cell guard
// to it, each only where the policy does not have it so already, each from the next epoch. Nothing
// else: the steward never acts for the cell, never funds it (the cell's owner does), never touches a
// key but the steward's own. Every transaction is journaled when the endpoint takes it and is never
// sent twice, and the record lists each with its hash.
"use strict";

const fs = require("fs");
const path = require("path");
const { ethers } = require("ethers");
const c = require("./lib/common");
const a2 = require("../client/lib/audit2");

const SCHEMA = "finchain-pouw.cell-admit/1";

const USAGE = `usage: node scripts/cell-admit.js plan|send --manifest <file> --account <address> --operator <n> --keys <directory> --out <directory>
                                 [--guard <address>|none] [--steward <name>] [--rpc <url>] [--yes]

  plan   read only: the account's admission, operator and guard binding as the policy has them in
         force now and scheduled for the next epoch, and the transactions send would make
  send   the steward admits the account, declares it under --operator and binds the guard (the
         manifest's FogaCellGuard unless --guard names another, or none) where the policy does not
         have it so for the next epoch. Sends only with --yes. A transaction taken by the endpoint
         is journaled and never sent again

An admission, a declaration and a binding each take effect from the epoch after the one they are
sent in. The account must have code: a steward admits a cell, not a key.
Exit status: 0 done or nothing to do; 2 refused (the account, the key or the policy); 1 failure.`;

const plain = (x) => JSON.parse(JSON.stringify(x, (_, v) => (typeof v === "bigint" ? v.toString() : v)));

class Refused extends Error {}

/// What the policy has for the account now and for the next epoch, and the steps send would make.
async function planAdmit(ctx, steward, { account, operator, guard }) {
  const address = ethers.getAddress(account);
  const block = await ctx.provider.getBlock("latest");
  const o = { blockTag: block.number };
  const onchainSteward = await ctx.policy.steward(o);
  if (ethers.getAddress(onchainSteward) !== ethers.getAddress(steward.address)) throw new Refused(`the policy's steward is ${onchainSteward}; the key given is ${steward.address}`);
  if (await ctx.policy.paused(o)) throw new Refused("recording is paused");
  if ((await ctx.provider.getCode(address, block.number)) === "0x") throw new Refused(`${address} has no code: a steward admits a cell account, not a key`);
  if (guard !== null && (await ctx.provider.getCode(guard, block.number)) === "0x") throw new Refused(`the guard ${guard} has no code`);
  const current = await ctx.policy.currentEpoch(o);
  const next = current + 1n;
  const end = await ctx.policy.epochEnd(current, o);
  // in force now, and as scheduled for the next epoch (the log replayed for it)
  const now = { admitted: await ctx.policy.isAdmitted(address, o), operator: Number(await ctx.policy.operatorOf(address, o)), guard: await ctx.policy.guardOf(address, o) };
  const at = await a2.policyAt(ctx, next, block.number);
  const scheduled = { admitted: at.isAdmitted(address), operator: Number(at.operatorOf(address)), guard: at.guardOf(address) };
  const steps = [];
  if (!scheduled.admitted) steps.push({ step: "admit the account", kind: "admit", party: address });
  if (scheduled.operator !== operator) steps.push({ step: `declare the account under operator ${operator}`, kind: "declare", party: address, operator });
  const boundGuard = scheduled.guard?.guard ?? ethers.ZeroAddress;
  const wanted = guard ?? ethers.ZeroAddress;
  if (ethers.getAddress(boundGuard) !== ethers.getAddress(wanted)) steps.push({ step: guard ? `bind the guard ${guard}` : "unbind the guard", kind: "bind", party: address, guard: wanted });
  const balance = await ctx.provider.getBalance(address, block.number);
  return { block: block.number, timestamp: BigInt(block.timestamp), current, next, end, account: address, operator, guard: wanted, now: { ...now, guard: { guard: now.guard[0], version: now.guard[1] } }, scheduled: { ...scheduled, guard: scheduled.guard ? { guard: scheduled.guard.guard, version: scheduled.guard.version } : null }, balance, steps };
}

/// Send the planned steps, each once: a step whose transaction the state names is waited for and
/// never sent again, and a transaction whose outcome cannot be found stops the run.
async function sendAdmit(ctx, steward, plan, { state, save = () => {}, journal = () => {}, log = () => {} }) {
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
          : await policy.bindGuard(s.party, s.guard);
      state.txs[s.step] = { hash: tx.hash, nonce: tx.nonce, party: s.party, kind: s.kind, ...(s.operator !== undefined ? { operator: s.operator } : {}), ...(s.guard !== undefined ? { guard: s.guard } : {}) };
      save();
      journal({ event: "taken", step: s.step, hash: tx.hash, nonce: tx.nonce });
      rc = await tx.wait();
    }
    if (rc.status !== 1) { journal({ event: "failed", step: s.step, hash: rc.hash, block: rc.blockNumber }); throw new Error(`${s.step}: the transaction ${rc.hash} failed`); }
    let fromEpoch = null;
    for (const lg of rc.logs) {
      try { const ev = iface.parseLog(lg); if (ev && ["AdmissionSet", "OperatorDeclared", "GuardBound"].includes(ev.name)) fromEpoch = ev.args.fromEpoch.toString(); } catch { /* not the policy's */ }
    }
    state.txs[s.step] = { ...state.txs[s.step], status: rc.status, block: rc.blockNumber, gasUsed: rc.gasUsed.toString(), ...(fromEpoch !== null ? { fromEpoch } : {}) };
    save();
    journal({ event: "confirmed", step: s.step, hash: rc.hash, block: rc.blockNumber });
    log(`  ${s.step}: ${rc.hash} in block ${rc.blockNumber}${fromEpoch !== null ? `, from epoch ${fromEpoch}` : ""}`);
  }
  // read back: the account as the log has it for the next epoch
  const block = await ctx.provider.getBlockNumber();
  const current = await ctx.policy.currentEpoch({ blockTag: block });
  const at = await a2.policyAt(ctx, current + 1n, block);
  const g = at.guardOf(plan.account);
  const after = { admitted: at.isAdmitted(plan.account), operator: Number(at.operatorOf(plan.account)), guard: g ? g.guard : ethers.ZeroAddress, guardVersion: g ? g.version : 0n, forEpoch: current + 1n };
  const ok = after.admitted && after.operator === plan.operator && ethers.getAddress(after.guard) === ethers.getAddress(plan.guard);
  return { block, after, ok };
}

function record(ctx, steward, plan, result, state, { rpc = "" }) {
  const m = ctx.manifest ?? ctx.deployment;
  return plain({
    schema: SCHEMA,
    recordedAt: new Date().toISOString(),
    client: { version: c.version(), ...c.hostInfo() },
    environment: m.environment ?? "unspecified",
    labels: [...(m.labels ?? [])],
    deployment: { name: m.name, chainId: ctx.chainId, ledger: ctx.address, policy: ctx.policy.target, endpoint: c.endpointHost(rpc) },
    steward: steward.address,
    account: plan.account, operator: plan.operator, guard: plan.guard,
    planned: { block: plan.block, currentEpoch: plan.current, before: { now: plan.now, scheduled: plan.scheduled }, steps: plan.steps.map((s) => s.step) },
    transactions: Object.entries(state.txs ?? {}).map(([step, t]) => ({ step, ...t })),
    readBack: result,
    result: result.ok ? `the account is admitted, under operator ${plan.operator} and bound to ${plan.guard} for epoch ${result.after.forEpoch}` : "the account is not as asked",
    reading: [
      "Every transaction listed was sent by the policy's steward key. An admission, an operator declaration and a guard binding take effect from the epoch named fromEpoch; the read-back is the policy's log replayed for the next epoch at the block named.",
      "The steward admits a cell account and nothing else: it does not fund it, does not act for it and reads no key of it.",
    ],
  });
}

async function main() {
  const opts = c.parse(process.argv.slice(2), ["yes"]);
  const step = opts._[0];
  if (opts.help || !["plan", "send"].includes(step)) { console.log(USAGE); return opts.help ? 0 : 1; }
  const manifestPath = c.need(opts.manifest, "--manifest");
  const manifest = c.readJson(manifestPath);
  const account = c.need(opts.account, "--account");
  if (!ethers.isAddress(account)) throw new Error("--account is an address");
  const operatorText = String(c.need(opts.operator, "--operator"));
  if (!/^[1-9][0-9]*$/.test(operatorText)) throw new Error("--operator is a whole number from 1");
  const operator = Number(operatorText);
  const keys = c.expand(c.need(opts.keys, "--keys"));
  if (c.inRepository(keys)) throw new Error(`${keys} is inside this repository's checkout: keys stay outside it`);
  const out = c.expand(c.need(opts.out, "--out"));
  const rpc = c.need(opts.rpc ?? process.env.POUW_RPC ?? manifest.rpc, "--rpc (or POUW_RPC, or the manifest's rpc)");
  const guardOpt = opts.guard ?? manifest.contracts?.FogaCellGuard ?? null;
  const guard = guardOpt === null || String(guardOpt) === "none" ? null : ethers.getAddress(String(guardOpt));
  const provider = c.connectRpc(rpc);
  const ctx = await a2.connect(manifest, provider, { tag: "latest" });
  ctx.manifest = manifest;
  const steward = c.walletOf(keys, opts.steward ?? "steward", provider);
  const statePath = path.join(out, `cell-admit-${account.toLowerCase()}-state.json`);
  const state = fs.existsSync(statePath) ? c.readJson(statePath) : { schema: `${SCHEMA}.state`, account: ethers.getAddress(account), ledger: ctx.address, txs: {} };
  if (state.ledger !== ctx.address) throw new Error(`${statePath} belongs to another deployment`);
  let plan;
  try { plan = await planAdmit(ctx, steward, { account, operator, guard }); } catch (e) {
    if (e instanceof Refused) { console.error(`cell-admit: ${e.message}`); return 2; }
    throw e;
  }
  console.log(`${manifest.name} on chain ${ctx.chainId}: at block ${plan.block} epoch ${plan.current}, ${plan.end - plan.timestamp} s left; the next epoch is ${plan.next}`);
  console.log(`  account ${plan.account}: now ${plan.now.admitted ? "admitted" : "not admitted"}, operator ${plan.now.operator || "undeclared"}, guard ${plan.now.guard.guard} v${plan.now.guard.version}; balance ${ethers.formatEther(plan.balance)} ETH`);
  console.log(`  for epoch ${plan.next}: ${plan.scheduled.admitted ? "admitted" : "not admitted"}, operator ${plan.scheduled.operator || "undeclared"}, guard ${plan.scheduled.guard ? `${plan.scheduled.guard.guard} v${plan.scheduled.guard.version}` : "none"} (asked: operator ${plan.operator}, guard ${plan.guard})`);
  if (plan.steps.length === 0) console.log("nothing to send: the account is as asked for the next epoch");
  else for (const s of plan.steps) console.log(`  - ${s.step}`);
  if (step === "plan" || plan.steps.length === 0) return 0;
  if (!opts.yes) { console.log("nothing sent: run again with --yes"); return 0; }
  fs.mkdirSync(out, { recursive: true });
  const journalFile = path.join(out, "cell-admit.journal.jsonl");
  const journal = (e) => fs.appendFileSync(journalFile, `${JSON.stringify(plain({ at: new Date().toISOString(), account: plan.account, ...e }))}\n`);
  const result = await sendAdmit(ctx, steward, plan, { state, save: () => c.writeJson(statePath, state), journal, log: console.log });
  const file = c.freshPath(out, "cell-admit");
  c.createJson(file, record(ctx, steward, plan, result, state, { rpc }));
  const a = result.after;
  console.log(`  for epoch ${a.forEpoch}: ${a.admitted ? "admitted" : "NOT admitted"}, operator ${a.operator || "undeclared"}${a.operator === plan.operator ? "" : ` (NOT ${plan.operator})`}, guard ${a.guard} v${a.guardVersion}`);
  console.log(`written: ${path.basename(file)}`);
  return result.ok ? 0 : 2;
}

if (require.main === module) c.run(main, "cell-admit");

module.exports = { SCHEMA, Refused, planAdmit, sendAdmit, record };
