// A round file: one round's view of a deployment that is used again (docs/r3-plan.md 3, P86). It
// binds the deployment it is a view of - the manifest by its SHA-256, the chain, the ledger, the
// tender contract - and names what the round expects of the chain's state in its epochs: the parties
// with the operator each is to be declared under, the parameter version with every one of its
// values, the tender's acceptance. The records of a run made with it take the round's environment
// and labels in place of the manifest's. The labels describe where the round's configuration comes
// from; what operator a party has, whether two parties are related and whether a receipt is
// subsidized are the chain's, read from it, and no label adds to or takes from them.
//
// `roundCheck` is the read-only check made before the round's first work (P87): everything is read
// at one block, and the block's hash is asked for again after the last read. The state of an epoch
// that has begun is in force; the state of an epoch that has not is what the policy's log had
// registered for it at the block - a plan that a later transaction of the steward can still change
// until the epoch begins, since an admission or a declaration takes effect from the epoch after the
// one it is made in (`nextEpoch`). A run that sends checks the state again when it sends.
"use strict";

const fs = require("fs");
const crypto = require("crypto");
const { ethers } = require("ethers");
const g = require("./genesis");
const a2 = require("./audit2");
const { canonicalize, sha256 } = require("./canonical");
const { points } = require("./report");

const ROUND_SCHEMA = "finchain-pouw.round/1";
const CHECK_SCHEMA = "finchain-pouw.round-check/1";

const PARAM_FIELDS = ["activeFromEpoch", "budgetBase", "halvingInterval", "splitG0Bps", "workerCapBps", "operatorCapBps", "minBountyWei",
  "maxSubsidizedPerDemander", "maxSubsidizedPerPair", "subsidizeDeclaredRelated"];
const ROLES = ["demander", "worker", "steward"];
const ACCEPTANCE = ["demander", "verifier"];

const fileSha256 = (file) => crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
const same = (a, b) => typeof a === "string" && typeof b === "string" && ethers.isAddress(a) && ethers.isAddress(b) && ethers.getAddress(a) === ethers.getAddress(b);
const isAddress = (a) => typeof a === "string" && ethers.isAddress(a);
const isWhole = (v) => (typeof v === "number" && Number.isInteger(v) && v >= 0) || (typeof v === "string" && /^\d+$/.test(v)) || (typeof v === "bigint" && v >= 0n);

/// The values of a parameter version in their one form: every integer a decimal string, the flag a
/// boolean, the members in the policy's order. What the hash of a version is taken over.
function normalParams(values) {
  if (!values || typeof values !== "object") throw new Error("params.values must be an object with the policy's ten members");
  const out = {};
  for (const name of PARAM_FIELDS) {
    const v = values[name];
    if (v === undefined) throw new Error(`params.values.${name} is missing`);
    if (name === "subsidizeDeclaredRelated") {
      if (typeof v !== "boolean") throw new Error("params.values.subsidizeDeclaredRelated must be true or false");
      out[name] = v;
    } else {
      if (!isWhole(v)) throw new Error(`params.values.${name} must be a whole number, as a number or a decimal string`);
      out[name] = BigInt(v).toString();
    }
  }
  return out;
}

/// The SHA-256 of a parameter version's values, over their canonical text (RFC 8785) in the form of
/// `normalParams`: what a round file binds, and what the check recomputes from the chain.
const paramsSha256 = (values) => sha256(canonicalize(normalParams(values)));

/// The parameters the policy reports, in the same form.
const paramsOfChain = (p) => normalParams(a2.plainParams(p));

/// Read a round file and check its form. Returns the round with its file and the file's SHA-256.
/// A member the operation package has not filled in yet is null, and `incomplete` lists it: a
/// draft is read, and a check of it says what is missing instead of guessing.
function readRound(file) {
  const text = fs.readFileSync(file, "utf8");
  let round;
  try { round = JSON.parse(text); } catch (e) { throw new Error(`${file}: not JSON (${e.message})`); }
  if (round.schema !== ROUND_SCHEMA) throw new Error(`${file}: schema is ${round.schema}, expected ${ROUND_SCHEMA}`);
  const bad = (why) => { throw new Error(`${file}: ${why}`); };
  if (typeof round.name !== "string" || round.name === "") bad("name is required");
  if (typeof round.environment !== "string" || round.environment === "") bad("environment is required");
  if (!Array.isArray(round.labels) || round.labels.some((l) => typeof l !== "string")) bad("labels must be an array of strings");
  const d = round.deployment;
  if (!d || typeof d !== "object") bad("deployment is required");
  if (typeof d.manifest !== "string") bad("deployment.manifest (the manifest's path) is required");
  if (!/^[0-9a-f]{64}$/.test(d.manifestSha256 ?? "")) bad("deployment.manifestSha256 must be 64 hexadecimal digits");
  if (!isWhole(d.chainId)) bad("deployment.chainId is required");
  if (!isAddress(d.ledger)) bad("deployment.ledger must be an address");
  if (!isAddress(d.tenderContract)) bad("deployment.tenderContract must be an address");
  if (!round.params || typeof round.params !== "object") bad("params is required");
  if (!isWhole(round.params.version)) bad("params.version is required");
  let values;
  try { values = normalParams(round.params.values); } catch (e) { bad(e.message); }
  if (round.params.sha256 !== paramsSha256(values)) bad(`params.sha256 is ${round.params.sha256}; the values hash to ${paramsSha256(values)}`);
  if (!round.parties || typeof round.parties !== "object") bad("parties is required");
  for (const role of ROLES) {
    const p = round.parties[role];
    if (!p || typeof p !== "object") bad(`parties.${role} is required`);
    if (p.address !== null && !isAddress(p.address)) bad(`parties.${role}.address must be an address, or null while not yet known`);
    if (role !== "steward" && !isWhole(p.operator)) bad(`parties.${role}.operator is required`);
    if (role !== "steward" && Number(p.operator) === 0) bad(`parties.${role}.operator is 0, which is undeclared`);
    if (p.kind !== undefined && !["wallet", "account"].includes(p.kind)) bad(`parties.${role}.kind is wallet or account`);
  }
  if (!round.epochs || typeof round.epochs !== "object") bad("epochs is required");
  for (const k of ["first", "last"]) if (round.epochs[k] !== null && !isWhole(round.epochs[k])) bad(`epochs.${k} must be a whole number, or null while not yet decided`);
  if (round.epochs.first !== null && round.epochs.last !== null && BigInt(round.epochs.last) < BigInt(round.epochs.first)) bad("epochs.last is before epochs.first");
  if (!round.tender || typeof round.tender !== "object") bad("tender is required");
  if (!ACCEPTANCE.includes(round.tender.acceptance)) bad(`tender.acceptance is ${ACCEPTANCE.join(" or ")}`);
  if (round.tender.acceptance === "verifier" && round.tender.verifier !== null && !isAddress(round.tender.verifier)) bad("tender.verifier must be an address, or null while not yet known");
  if (round.tender.asset !== "native") bad("tender.asset is native: the ledger subsidizes no other asset");
  if (round.tender.tokenId !== null && round.tender.tokenId !== undefined && !isWhole(round.tender.tokenId)) bad("tender.tokenId must be a whole number, or null before the tender is minted");
  if (!Array.isArray(round.operatorsDiffer ?? [])) bad("operatorsDiffer must be an array of pairs of roles");
  for (const pair of round.operatorsDiffer ?? []) {
    if (!Array.isArray(pair) || pair.length !== 2 || pair.some((r) => !ROLES.includes(r) || r === "steward")) bad("operatorsDiffer holds pairs of demander and worker");
  }
  const incomplete = [];
  for (const role of ROLES) if (round.parties[role].address === null) incomplete.push(`parties.${role}.address`);
  for (const k of ["first", "last"]) if (round.epochs[k] === null) incomplete.push(`epochs.${k}`);
  if (round.tender.acceptance === "verifier" && round.tender.verifier === null) incomplete.push("tender.verifier");
  return { round, file, sha256: sha256(text), incomplete, params: values };
}

/// Hold a round to the manifest a run was given: the file's SHA-256, the chain and the ledger must
/// be the round's. Nothing is read from the chain here; the chain's own answer is held in the check
/// and in `connect`, which refuses an endpoint of another chain.
function bindRound(r, manifestPath, manifest) {
  const d = r.round.deployment;
  const actual = fileSha256(manifestPath);
  if (actual !== d.manifestSha256) throw new Error(`${r.file} binds the manifest ${d.manifestSha256}; ${manifestPath} is ${actual}: this round is not a view of that file`);
  if (manifest.chainId !== undefined && BigInt(manifest.chainId) !== BigInt(d.chainId)) throw new Error(`${r.file} is for chain ${d.chainId}; the manifest is for chain ${manifest.chainId}`);
  const ledger = manifest.contracts?.GenesisLedgerV2 ?? manifest.ledger;
  if (!same(ledger, d.ledger)) throw new Error(`${r.file} binds the ledger ${d.ledger}; the manifest names ${ledger}`);
  const tender = manifest.external?.taskToken8414?.address;
  if (tender !== undefined && !same(tender, d.tenderContract)) throw new Error(`${r.file} binds the tender contract ${d.tenderContract}; the manifest names ${tender}`);
  if (d.name !== undefined && manifest.name !== undefined && d.name !== manifest.name) throw new Error(`${r.file} is a view of the deployment ${d.name}; the manifest is ${manifest.name}`);
}

/// What a record says about the deployment when a run is made with a round: the manifest's name,
/// the round's environment and labels, and the round itself by name and SHA-256.
function deploymentView(manifest, r) {
  return {
    ...manifest, environment: r.round.environment, labels: [...r.round.labels],
    round: { schema: ROUND_SCHEMA, name: r.round.name, file: r.file, sha256: r.sha256, deployment: r.round.deployment.name ?? manifest.name ?? null },
  };
}

// ---------------------------------------------------------------- the check

/// The state of an epoch relative to the block read: ended before it, begun at it, or not begun.
function epochState(ctx, epoch, pin) {
  const start = ctx.genesisTime + epoch * ctx.epochDuration;
  const end = start + ctx.epochDuration;
  if (pin.timestamp >= end) return "passed";
  if (pin.timestamp >= start) return "in-force";
  return "planned";
}

/// The read-only check of a round at one block. `phase` is `ready` - before the tender is made - or
/// `tender`, after it is minted and funded, when `tokenId` names it (or the round file does). Every
/// read is of the pinned block; the block's hash is asked for again at the end. Returns the result,
/// which `checkRecord` turns into the record.
async function roundCheck(ctx, r, { phase = "ready", tokenId = null, pin = null, tenderState = null } = {}) {
  if (!["ready", "tender"].includes(phase)) throw new Error("the phase is ready or tender");
  pin = pin ?? ctx.pin ?? await g.pinBlock(ctx.provider, ctx.tag);
  const read = (what, call) => g.stateRead(pin, what, () => call(g.at(pin)));
  const round = r.round;
  const checks = [];
  const check = (id, what, ok, detail, state) => {
    const entry = { id, what, ok: ok === null ? null : Boolean(ok), ...(state ? { state } : {}), ...(detail === undefined ? {} : { detail: String(detail) }) };
    checks.push(entry);
    return entry.ok;
  };

  // R1: the file itself
  check("R1", "the round file is complete", r.incomplete.length === 0, r.incomplete.length === 0 ? "every member filled in" : `not filled in: ${r.incomplete.join(", ")}`);

  // R2: the binding, as the chain answers
  check("R2a", "the endpoint answers for the round's chain", ctx.chainId === BigInt(round.deployment.chainId), `chain ${ctx.chainId}`);
  check("R2b", "the connected ledger is the round's", same(ctx.address, round.deployment.ledger), ctx.address);
  const tenderCode = await read("the tender contract's code", (o) => ctx.provider.getCode(round.deployment.tenderContract, o.blockTag));
  check("R2c", "the tender contract has code at the block", tenderCode !== "0x", round.deployment.tenderContract);
  check("R2d", "the manifest's SHA-256 is the round's", true, round.deployment.manifestSha256); // held by bindRound before anything was read

  // R3: the clock and the epochs
  const current = pin.timestamp < ctx.genesisTime ? null : (pin.timestamp - ctx.genesisTime) / ctx.epochDuration;
  const next = current === null ? 0n : current + 1n;
  check("R3a", "the block read is after the genesis", current !== null, `block ${pin.number} at ${new Date(Number(pin.timestamp) * 1000).toISOString()}, genesis ${new Date(Number(ctx.genesisTime) * 1000).toISOString()}`);
  const epochs = [];
  if (round.epochs.first !== null && round.epochs.last !== null) {
    for (let e = BigInt(round.epochs.first); e <= BigInt(round.epochs.last); e++) epochs.push(e);
  }
  const passed = epochs.filter((e) => epochState(ctx, e, pin) === "passed");
  check("R3b", "no epoch of the round has ended at the block", epochs.length > 0 && passed.length === 0,
    epochs.length === 0 ? "the round names no epochs yet" : passed.length === 0 ? `epochs ${epochs[0]} to ${epochs[epochs.length - 1]}, the block in epoch ${current}` : `ended: ${passed.join(", ")}`);
  if (epochs.length > 20) throw new Error(`the round names ${epochs.length} epochs; a round-check reads at most 20`);

  // R4: the steward, and the ledger open for recording
  const steward = await read("the policy's steward", (o) => ctx.policy.steward(o));
  const paused = await read("whether the policy is paused", (o) => ctx.policy.paused(o));
  check("R4a", "the steward is the round's", round.parties.steward.address === null ? null : same(steward, round.parties.steward.address), steward);
  check("R4b", "recording is not paused", !paused, paused ? "PAUSED" : "open");

  // R5: the parties as addresses: code, and the kind the round expects
  const parties = {};
  for (const role of ["demander", "worker"]) {
    const p = round.parties[role];
    if (p.address === null) { parties[role] = null; continue; }
    const address = ethers.getAddress(p.address);
    const code = await read(`the code of the ${role}`, (o) => ctx.provider.getCode(address, o.blockTag));
    const hasCode = code !== "0x";
    parties[role] = { address, hasCode, expectedOperator: Number(p.operator), kind: p.kind ?? null };
    if (p.kind) check(`R5-${role}`, `the ${role} is a${p.kind === "wallet" ? " wallet (no code)" : "n account (with code)"}`, (p.kind === "account") === hasCode, `${address}: ${hasCode ? "code" : "no code"}`);
    else check(`R5-${role}`, `the ${role}'s address is read`, true, `${address}: ${hasCode ? "a contract account, which takes part through a delegate under its permit" : "no code"}`);
  }

  // R6: each epoch of the round - the parameters with every value, the budget, the parties' admission and operator
  const perEpoch = [];
  let history = "complete";
  for (const e of epochs) {
    const state = epochState(ctx, e, pin);
    const entry = { epoch: e, state, start: ctx.genesisTime + e * ctx.epochDuration, end: ctx.genesisTime + (e + 1n) * ctx.epochDuration };
    const [version, params] = await read(`the parameters of epoch ${e}`, (o) => ctx.policy.paramsFor(e, o));
    const values = paramsOfChain(params);
    const hash = sha256(canonicalize(values));
    entry.params = { version: Number(version), values, sha256: hash };
    const versionOk = Number(version) === Number(round.params.version);
    const valuesOk = hash === round.params.sha256;
    check(`R6a-${e}`, `epoch ${e}: the parameter version is ${round.params.version}, with the round's values`, versionOk && valuesOk,
      `version ${version}, values ${hash}${versionOk && valuesOk ? "" : valuesOk ? " (another version with the same values)" : versionOk ? ` (the same version, other values: ${differing(values, r.params).join(", ")})` : ""}`, state);
    entry.budget = await read(`the budget of epoch ${e}`, (o) => ctx.policy.budgetFor(e, o));
    if (round.budget && round.budget[String(e)] !== undefined) {
      check(`R6b-${e}`, `epoch ${e}: the budget is the round's`, BigInt(round.budget[String(e)]) === entry.budget, `${points(entry.budget)} test points`, state);
    }
    // the policy as its log had it registered for the epoch at the block: in force for an epoch that
    // has begun, the plan for one that has not
    let at = null;
    try { at = await a2.policyAt(ctx, e, pin.number); } catch (err) {
      if (!(err instanceof a2.HistoryIncomplete)) throw err;
      history = err.message;
    }
    entry.parties = {};
    for (const role of ["demander", "worker"]) {
      const p = parties[role];
      if (p === null) continue;
      let admitted; let operator;
      if (at !== null) { admitted = at.isAdmitted(p.address); operator = at.operatorOf(p.address); } else if (state !== "planned") {
        // the log could not be replayed: for an epoch that has begun the views say what is in force now
        admitted = await read(`the admission of the ${role}`, (o) => ctx.policy.isAdmitted(p.address, o));
        operator = Number(await read(`the operator of the ${role}`, (o) => ctx.policy.operatorOf(p.address, o)));
      } else { admitted = null; operator = null; }
      entry.parties[role] = { address: p.address, admitted, operator };
      const source = at !== null ? (state === "planned" ? "registered at the block for the epoch" : "in force") : state === "planned" ? "not read: the log could not be replayed" : "in force by the view";
      check(`R6c-${e}-${role}`, `epoch ${e}: the ${role} is admitted`, admitted, `${p.address}: ${admitted === null ? "not read" : admitted ? "admitted" : "not admitted"} (${source})`, state);
      check(`R6d-${e}-${role}`, `epoch ${e}: the ${role} is declared under operator ${p.expectedOperator}`, operator === null ? null : operator === p.expectedOperator,
        `operator ${operator === null ? "not read" : operator || "undeclared"} (${source})`, state);
    }
    for (const [x, y] of round.operatorsDiffer ?? []) {
      const a = entry.parties[x]; const b = entry.parties[y];
      if (!a || !b) continue;
      const ok = a.operator === null || b.operator === null ? null : a.operator !== 0 && b.operator !== 0 && a.operator !== b.operator;
      check(`R6e-${e}-${x}-${y}`, `epoch ${e}: the ${x} and the ${y} are declared under operators that differ`, ok, `${a.operator ?? "not read"} and ${b.operator ?? "not read"}`, state);
    }
    perEpoch.push(entry);
  }
  check("R6f", "the policy's log was replayed in full for the round's epochs", history === "complete", history);

  // R7: the tender's minimum, from the round's version, against what the round says it pays
  const minBounty = BigInt(r.params.minBountyWei);
  if (round.tender.minBountyWei !== undefined && round.tender.minBountyWei !== null) {
    check("R7", "the round's minimum bounty is the parameter version's", BigInt(round.tender.minBountyWei) === minBounty, `${minBounty} wei in version ${round.params.version}`);
  }

  // the tender itself, in the second phase
  let tender = null;
  if (phase === "tender") {
    const id = tokenId ?? round.tender.tokenId;
    if (id === null || id === undefined) throw new Error("the tender phase needs the tender: --token-id, or tender.tokenId in the round file");
    if (tenderState === null) throw new Error("the tender phase needs the tender reader");
    tender = await tenderState(ctx, round.deployment.tenderContract, BigInt(id), pin, { demander: parties.demander?.address ?? null, worker: parties.worker?.address ?? null });
    const expectedJudge = round.tender.acceptance === "demander" ? parties.demander?.address ?? null : round.tender.verifier;
    check("T1", "the tender exists and the demander owns it", tender.exists && parties.demander !== null && same(tender.owner, parties.demander.address), tender.exists ? `owner ${tender.owner}` : "no such tender");
    if (tender.exists) {
      check("T2", `the acceptance authority is the ${round.tender.acceptance}`, expectedJudge === null ? null : same(tender.acceptanceAuthority, expectedJudge), tender.acceptanceAuthority);
      check("T3a", "the asset is the native one", tender.terms.asset === ethers.ZeroAddress, tender.terms.asset);
      check("T3b", `the bounty is at least the version's minimum (${minBounty} wei)`, BigInt(tender.terms.rewardPerCompletion) >= minBounty, `${tender.terms.rewardPerCompletion} wei`);
      check("T3c", "the judgment window is set", BigInt(tender.terms.judgmentWindow) > 0n, `${tender.terms.judgmentWindow} s`);
      const lastEnd = epochs.length > 0 ? ctx.genesisTime + (epochs[epochs.length - 1] + 1n) * ctx.epochDuration : null;
      const by = BigInt(tender.terms.submitBy); const settle = BigInt(tender.terms.settleBy);
      check("T3d", "the deadlines, where set, do not end before the round's last epoch", lastEnd === null ? null : (by === 0n || by >= lastEnd) && (settle === 0n || settle >= lastEnd),
        `submitBy ${by === 0n ? "none" : by}, settleBy ${settle === 0n ? "none" : settle}`);
      check("T4", "the escrow holds the bounty", BigInt(tender.escrow) >= BigInt(tender.terms.rewardPerCompletion), `${tender.escrow} wei in escrow, ${tender.lockedEscrow} locked, ${tender.pending} pending`);
      check("T5", "the tender is not cancelled", !tender.cancelled, tender.cancelled ? "cancelled" : "open");
      const others = tender.submissions.filter((s) => parties.worker !== null && !same(s.fulfiller, parties.worker.address));
      const mine = tender.submissions.filter((s) => parties.worker !== null && same(s.fulfiller, parties.worker.address));
      check("T6", "the submissions are the worker's, if any", others.length === 0, `${tender.submissions.length} submission(s): ${mine.length} by the worker, ${others.length} by others`);
      if (mine.length > 0) {
        const s = mine[mine.length - 1];
        check("T7", "the worker's submission, where accepted, was paid or credited as the record says", s.status !== "accepted" ? null : s.payment.state !== "unknown", `submission ${s.submissionId}: ${s.status}; payment ${s.payment.state}`);
        check("T8", "the receipt of the worker's accepted submission, where the ledger has one", s.receiptId === null ? null : true, s.receiptId === null ? "not bridged at the block" : `receipt ${s.receiptId}`);
      }
    }
  }

  await g.recheck(ctx.provider, pin);
  const decided = checks.filter((c) => c.ok !== null);
  const ok = decided.every((c) => c.ok) && history === "complete" && r.incomplete.length === 0;
  return { phase, pin, current, next, ok, checks, epochs: perEpoch, parties, steward, paused, tender, history, incomplete: r.incomplete };
}

/// The members of `a` whose values differ from `b`'s.
const differing = (a, b) => PARAM_FIELDS.filter((k) => String(a[k]) !== String(b[k]));

/// The record of a check, sealed with its hashes as every record of the v2 client is.
function checkRecord(ctx, r, result, { rpc = "", recordedAt = new Date().toISOString(), client } = {}) {
  const m = ctx.manifest ?? {};
  return g.withHashes(g.jsonable({
    schema: CHECK_SCHEMA, environment: r.round.environment, labels: [...r.round.labels], deployment: m.name ?? r.round.deployment.name ?? "unnamed",
    round: { name: r.round.name, file: r.file, sha256: r.sha256 },
    chainId: ctx.chainId, ledger: ctx.address, policy: ctx.policy.target,
    snapshot: g.snapshotOf(result.pin), snapshotTag: result.pin.tag, snapshotFinality: result.pin.finality, observedAt: result.pin.observedAt,
    endpointHost: (() => { try { return new URL(rpc).host; } catch { return "unknown"; } })(), recordedAt, client,
    phase: result.phase, ok: result.ok, epochAtBlock: result.current, nextEpochAtBlock: result.next, steward: result.steward, paused: result.paused,
    incomplete: result.incomplete, history: result.history, checks: result.checks, epochs: result.epochs, parties: result.parties,
    ...(result.tender ? { tender: result.tender } : {}),
    reading: [
      "Read-only: no key was read and nothing was sent. Everything was read at the one block named in snapshot, and the block's hash was asked for again after the last read.",
      "An epoch marked in-force had begun at the block, and its state is the state in force. An epoch marked planned had not begun: its state is what the policy's log had registered for it at the block - a plan, which a later transaction of the steward can change until the epoch begins, because an admission or a declaration takes effect from the epoch after the one it is made in. A run that sends checks the state again when it sends.",
      "The parameter version is held with every one of its values: the version number and the budget alone do not tell a version from a later one registered under the same number with other values. sha256 is the SHA-256 of the values' canonical text.",
      "The labels are the round's and describe where its configuration comes from. The operator of a party, the relation of two parties and the eligibility of a receipt are the chain's, read from it; no label adds to or takes from them.",
      "A check whose ok is null was not decided: what it needs was not filled in, or could not be read at the block. history says whether the policy's log was replayed in full; where it was not, the states shown are the views' answers for the epochs that had begun, and nothing for the others.",
      "A read the endpoint could not serve at the block stops the check and is recorded nowhere as a state of the chain.",
      ...(result.tender ? ["Of the tender: accepted and paid are two facts. An acceptance whose payout the fulfiller's address did not take is credited in the tender contract and waits to be withdrawn; the record says which, from the contract's events and its credit balance, and a balance alone decides nothing."] : []),
    ],
  }));
}

/// The check in words.
function checkText(ctx, r, result) {
  const lines = [`round ${r.round.name} (${r.round.environment}: ${r.round.labels.join(", ")}) on chain ${ctx.chainId}, ledger ${ctx.address}: ${result.phase} check ${result.ok ? "READY" : "NOT READY"}`,
    `  read at block ${result.pin.number} ${result.pin.hash} (${result.pin.finality}), ${new Date(Number(result.pin.timestamp) * 1000).toISOString()}, epoch ${result.current ?? "before the genesis"}; the hash asked for again after every read`];
  for (const c of result.checks) lines.push(`  ${c.ok === null ? "?   " : c.ok ? "ok  " : "FAIL"} ${c.id.padEnd(16)} ${c.what}${c.state ? ` [${c.state}]` : ""}${c.detail ? ` - ${c.detail}` : ""}`);
  if (result.incomplete.length > 0) lines.push(`  not filled in: ${result.incomplete.join(", ")}`);
  if (result.history !== "complete") lines.push(`  history: ${result.history}`);
  return lines.join("\n");
}

module.exports = { ROUND_SCHEMA, CHECK_SCHEMA, PARAM_FIELDS, normalParams, paramsSha256, paramsOfChain, readRound, bindRound, deploymentView, epochState, roundCheck, checkRecord, checkText, fileSha256 };
