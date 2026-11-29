// A tender on the World's ERC-8414 contract, from either side (docs/r3-plan.md 6, P89): the demander
// mints it with itself (or a verifier) as the acceptance authority and funds it; the worker submits a
// fulfilment; the demander accepts it, which pays the bounty from the escrow. These are the
// standard's own calls; the ledger never makes them, and the confirmation to the ledger stays the
// `bridge` command. A test tender carries no task and settles a fixed result: it exercises
// settlement and bridging between two parties and is evidence of nothing else.
//
// Every step first looks at where the tender stands on chain and sends nothing that is done, and
// every transaction is journaled the moment the endpoint takes it (client2.js sendTx). Accepted and
// paid are two facts: an acceptance whose payout the fulfiller's address did not take is credited in
// the contract and waits to be withdrawn (ERC-8414 PayoutCredited); the record says which.
"use strict";

const { ethers } = require("ethers");
const g = require("./genesis");
const v2 = require("./ledger2");
const c2 = require("./client2");
const { sealed } = require("./canonical");
const { CLIENT } = require("./report");

const RUN_SCHEMA = "finchain-pouw.tender-run/1";
const READ_SCHEMA = "finchain-pouw.tender-read/1";

const ABI = [
  "function mintTask(address to, address updateAuthority, address acceptanceAuthority, bytes32 tdHash, bytes32 taskHash, string taskURI, (address asset, uint256 rewardPerCompletion, uint64 maxCompletions, uint64 submitBy, uint64 settleBy, uint64 epochLength, uint64 maxCompletionsPerEpoch, uint64 judgmentWindow) terms) returns (uint256)",
  "function fundTask(uint256 tokenId, uint256 amount) payable",
  "function submitFulfillment(uint256 tokenId, bytes32 resultHash, string resultURI) returns (uint256)",
  "function acceptFulfillment(uint256 tokenId, uint256 submissionId)",
  "function withdrawCredit(uint256 tokenId, address account)",
  "function ownerOf(uint256 tokenId) view returns (address)",
  "function acceptanceAuthorityOf(uint256 tokenId) view returns (address)",
  "function updateAuthorityOf(uint256 tokenId) view returns (address)",
  "function tenderTermsOf(uint256 tokenId) view returns ((address asset, uint256 rewardPerCompletion, uint64 maxCompletions, uint64 submitBy, uint64 settleBy, uint64 epochLength, uint64 maxCompletionsPerEpoch, uint64 judgmentWindow))",
  "function taskOf(uint256 tokenId) view returns ((bytes32 tdHash, bytes32 taskHash, uint64 version))",
  "function taskURI(uint256 tokenId) view returns (string)",
  "function isTaskFrozen(uint256 tokenId) view returns (bool)",
  "function isTenderCancelled(uint256 tokenId) view returns (bool)",
  "function escrowBalanceOf(uint256 tokenId) view returns (uint256)",
  "function lockedEscrowOf(uint256 tokenId) view returns (uint256)",
  "function pendingOf(uint256 tokenId) view returns (uint64)",
  "function completionsOf(uint256 tokenId) view returns (uint64)",
  "function submissionCountOf(uint256 tokenId) view returns (uint256)",
  "function submissionOf(uint256 tokenId, uint256 submissionId) view returns ((address fulfiller, bytes32 resultHash, uint64 taskVersion, uint64 submittedAt, bool machineSettled, uint8 status))",
  "function creditOf(uint256 tokenId, address account) view returns (uint256)",
  "event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)",
  "event TenderFunded(uint256 indexed tokenId, address indexed funder, uint256 amount, uint256 escrowBalance)",
  "event FulfillmentSubmitted(uint256 indexed tokenId, uint256 indexed submissionId, address indexed fulfiller, bytes32 resultHash, string resultURI, uint64 taskVersion)",
  "event FulfillmentAccepted(uint256 indexed tokenId, uint256 indexed submissionId, address indexed fulfiller, uint256 reward)",
  "event FulfillmentRejected(uint256 indexed tokenId, uint256 indexed submissionId)",
  "event PayoutCredited(uint256 indexed tokenId, uint256 indexed submissionId, address indexed fulfiller, uint256 amount)",
  "event PayoutWithdrawn(uint256 indexed tokenId, address indexed account, uint256 amount)",
  "event AcceptanceAuthorityChanged(uint256 indexed tokenId, address indexed oldAuthority, address indexed newAuthority)",
];
const STATUS_NAME = ["pending", "accepted", "rejected"];
const same = (a, b) => typeof a === "string" && typeof b === "string" && ethers.isAddress(a) && ethers.isAddress(b) && ethers.getAddress(a) === ethers.getAddress(b);

/// The tender contract of a deployment: the manifest's, or the one given.
function contractOf(ctx, address, runner) {
  const named = address ?? ctx.deployment?.external?.taskToken8414?.address ?? ctx.manifest?.external?.taskToken8414?.address;
  if (!named) throw new Error("the deployment names no ERC-8414 contract: give --tender-contract");
  return new ethers.Contract(ethers.getAddress(named), ABI, runner ?? ctx.provider);
}

/// The hash a fulfilment commits to: given outright, or that of a text.
function resultHashOf({ resultHash = null, resultText = null }) {
  if (resultHash !== null && resultText !== null) throw new Error("give --result-hash or --result-text, not both");
  if (resultHash !== null) {
    if (!/^0x[0-9a-fA-F]{64}$/.test(resultHash)) throw new Error("--result-hash is 32 bytes in hexadecimal");
    return resultHash.toLowerCase();
  }
  if (resultText !== null) return ethers.keccak256(ethers.toUtf8Bytes(resultText));
  throw new Error("a fulfilment commits to a result: give --result-hash or --result-text");
}

/// The id of the submission `fulfiller` made on a tender, if any: only that address's own is ever
/// looked for, never the latest.
async function submissionBy(contract, tokenId, fulfiller, overrides = {}) {
  const count = await contract.submissionCountOf(tokenId, overrides);
  let found = null;
  for (let i = 1n; i <= count; i++) if (same((await contract.submissionOf(tokenId, i, overrides)).fulfiller, fulfiller)) found = i;
  return found;
}

/// Whether, and how, an accepted submission's bounty reached its fulfiller: from the contract's own
/// events in the accepting transaction and after it, and from its credit balance - never from a
/// balance of the address alone. `rc` is the accepting transaction's receipt when this run sent it;
/// otherwise the events are read from the contract's log up to `toBlock`.
async function paymentOf(ctx, contract, tokenId, submissionId, fulfiller, { rc = null, toBlock = null, overrides = {} } = {}) {
  let accepted = null; let credited = null; const withdrawn = [];
  if (rc) {
    for (const l of rc.logs) {
      if (l.address !== contract.target) continue;
      let p = null; try { p = contract.interface.parseLog(l); } catch { p = null; }
      if (!p) continue;
      if (p.name === "FulfillmentAccepted" && p.args.tokenId === tokenId && p.args.submissionId === submissionId) accepted = { txHash: rc.hash, block: rc.blockNumber, reward: p.args.reward };
      if (p.name === "PayoutCredited" && p.args.tokenId === tokenId && p.args.submissionId === submissionId) credited = { txHash: rc.hash, block: rc.blockNumber, amount: p.args.amount };
    }
  } else {
    const to = toBlock ?? await ctx.provider.getBlockNumber();
    const from = ctx.tenderFromBlock ?? ctx.fromBlock ?? 0;
    for (const ev of await g.logs(ctx, contract, "FulfillmentAccepted", [tokenId, submissionId], from, to)) accepted = { txHash: ev.transactionHash, block: ev.blockNumber, reward: ev.args.reward };
    for (const ev of await g.logs(ctx, contract, "PayoutCredited", [tokenId, submissionId], from, to)) credited = { txHash: ev.transactionHash, block: ev.blockNumber, amount: ev.args.amount };
    for (const ev of await g.logs(ctx, contract, "PayoutWithdrawn", [tokenId, fulfiller], from, to)) withdrawn.push({ txHash: ev.transactionHash, block: ev.blockNumber, amount: ev.args.amount });
  }
  const credit = await contract.creditOf(tokenId, fulfiller, overrides);
  let state;
  if (accepted === null) state = "not-accepted";
  else if (credited === null && credit === 0n) state = "paid";
  else if (credit > 0n) state = "credited";
  else state = withdrawn.length > 0 ? "withdrawn" : "credited-then-withdrawn-or-unread";
  return { state, accepted, credited, withdrawn, creditNow: credit,
    meaning: { paid: "the bounty went to the fulfiller's address in the accepting transaction", credited: "the fulfiller's address did not take the payout; the amount is credited in the contract and waits for withdrawCredit",
      withdrawn: "credited at the acceptance and withdrawn since", "not-accepted": "no acceptance", "credited-then-withdrawn-or-unread": "credited at the acceptance and no credit left; the withdrawal's event was not in the range read" }[state] };
}

/// Everything about one tender at one block, for anyone: owner, authorities, terms, task, escrow,
/// each submission with its payment where accepted, and the ledger's receipt where it was bridged.
async function tenderState(ctx, address, tokenId, pin, { demander = null, worker = null } = {}) {
  const contract = contractOf(ctx, address, ctx.provider);
  const o = pin ? g.at(pin) : {};
  const read = (what, call) => (pin ? g.stateRead(pin, what, call) : call());
  tokenId = BigInt(tokenId);
  let owner;
  try { owner = await read(`the owner of tender ${tokenId}`, () => contract.ownerOf(tokenId, o)); } catch (e) {
    if (e instanceof g.StateUnavailable) throw e;
    return { contract: contract.target, tokenId, exists: false, owner: null, acceptanceAuthority: null, terms: null, task: null, escrow: null, lockedEscrow: null, pending: null, completions: null, cancelled: null, frozen: null, submissions: [] };
  }
  const terms = await read("the tender's terms", () => contract.tenderTermsOf(tokenId, o));
  const task = await read("the tender's task", () => contract.taskOf(tokenId, o));
  const out = {
    contract: contract.target, tokenId, exists: true, owner, acceptanceAuthority: await read("the acceptance authority", () => contract.acceptanceAuthorityOf(tokenId, o)),
    updateAuthority: await read("the update authority", () => contract.updateAuthorityOf(tokenId, o)),
    terms: { asset: terms.asset, rewardPerCompletion: terms.rewardPerCompletion, maxCompletions: terms.maxCompletions, submitBy: terms.submitBy, settleBy: terms.settleBy,
      epochLength: terms.epochLength, maxCompletionsPerEpoch: terms.maxCompletionsPerEpoch, judgmentWindow: terms.judgmentWindow },
    task: { tdHash: task.tdHash, taskHash: task.taskHash, version: task.version, uri: await read("the task URI", () => contract.taskURI(tokenId, o)) },
    escrow: await read("the escrow", () => contract.escrowBalanceOf(tokenId, o)), lockedEscrow: await read("the locked escrow", () => contract.lockedEscrowOf(tokenId, o)),
    pending: await read("the pending count", () => contract.pendingOf(tokenId, o)), completions: await read("the completions", () => contract.completionsOf(tokenId, o)),
    cancelled: await read("whether cancelled", () => contract.isTenderCancelled(tokenId, o)), frozen: await read("whether frozen", () => contract.isTaskFrozen(tokenId, o)),
    submissions: [],
  };
  const count = await read("the submission count", () => contract.submissionCountOf(tokenId, o));
  for (let i = 1n; i <= count; i++) {
    const s = await read(`submission ${i}`, () => contract.submissionOf(tokenId, i, o));
    const status = STATUS_NAME[Number(s.status)] ?? String(s.status);
    const entry = { submissionId: i, fulfiller: s.fulfiller, resultHash: s.resultHash, taskVersion: s.taskVersion, submittedAt: s.submittedAt, machineSettled: s.machineSettled, status,
      role: same(s.fulfiller, worker) ? "worker" : same(s.fulfiller, demander) ? "demander" : "other", payment: null, receiptId: null };
    if (status === "accepted") {
      entry.payment = await read(`the payment of submission ${i}`, () => paymentOf(ctx, contract, tokenId, i, s.fulfiller, { toBlock: pin ? pin.number : null, overrides: o }));
      const id = await read(`the receipt of submission ${i}`, () => ctx.ledger.receiptOfContribution(v2.g1ContributionId(ctx.domain, contract.target, tokenId, i), o));
      entry.receiptId = id === 0n ? null : id;
    }
    out.submissions.push(entry);
  }
  return out;
}

// ---------------------------------------------------------------- the four steps

/// Mint a tender: the sender owns it and is its update authority; the acceptance authority is the
/// sender unless another is named (a verifier). The bounty is in the native asset.
async function mint(ctx, signer, { tenderContract = null, bounty, acceptanceAuthority = null, judgmentWindow = 3600, label, submitBy = 0, settleBy = 0, onEvent, wait = 1 }) {
  if (!(bounty > 0n)) throw new Error("the bounty must be above zero");
  if (!label) throw new Error("a label names the tender in its task hash and URI: give --label");
  const contract = contractOf(ctx, tenderContract, signer);
  const run = c2.newRun(onEvent);
  const judge = acceptanceAuthority === null ? signer.address : ethers.getAddress(acceptanceAuthority);
  const terms = { asset: ethers.ZeroAddress, rewardPerCompletion: bounty, maxCompletions: 1, submitBy, settleBy, epochLength: 0, maxCompletionsPerEpoch: 0, judgmentWindow };
  const taskHash = ethers.id(`${label}:task`);
  const args = [signer.address, signer.address, judge, ethers.id(`${label}:description`), taskHash, `urn:finchain-pouw:test-tender:${label}`, terms];
  await c2.dryRun(contract, "mintTask", args, run);
  const rc = await c2.sendTx(run, "mint", signer.address, () => contract.mintTask(...args), wait);
  const ev = g.eventOf(rc, contract, "Transfer");
  const tokenId = ev.args.tokenId;
  return { command: "tender-mint", contract: contract.target, tokenId, owner: signer.address, acceptanceAuthority: judge, terms, taskHash, label, transactions: run.transactions, txHash: rc.hash, block: rc.blockNumber, gasUsed: rc.gasUsed, alreadyDone: false };
}

/// Fund a tender's escrow with the native asset: nothing is sent when the escrow already holds at
/// least `amount` (the step was done), unless `add` is set.
async function fund(ctx, signer, { tenderContract = null, tokenId, amount, add = false, onEvent, wait = 1 }) {
  tokenId = BigInt(tokenId);
  if (!(amount > 0n)) throw new Error("the amount must be above zero");
  const contract = contractOf(ctx, tenderContract, signer);
  const run = c2.newRun(onEvent);
  const before = await contract.escrowBalanceOf(tokenId);
  const base = { command: "tender-fund", contract: contract.target, tokenId, funder: signer.address, amount, escrowBefore: before, transactions: run.transactions };
  if (!add && before >= amount) return { ...base, escrowAfter: before, txHash: null, block: null, gasUsed: null, alreadyDone: true };
  await c2.dryRun(contract, "fundTask", [tokenId, amount, { value: amount }], run);
  const rc = await c2.sendTx(run, "fund", signer.address, () => contract.fundTask(tokenId, amount, { value: amount }), wait);
  return { ...base, escrowAfter: await contract.escrowBalanceOf(tokenId), txHash: rc.hash, block: rc.blockNumber, gasUsed: rc.gasUsed, alreadyDone: false };
}

/// Submit a fulfilment as the worker: nothing is sent when the sender has one on the tender already.
async function submit(ctx, signer, { tenderContract = null, tokenId, resultHash, resultURI = null, onEvent, wait = 1 }) {
  tokenId = BigInt(tokenId);
  const contract = contractOf(ctx, tenderContract, signer);
  const run = c2.newRun(onEvent);
  const existing = await submissionBy(contract, tokenId, signer.address);
  const base = { command: "tender-submit", contract: contract.target, tokenId, fulfiller: signer.address, resultHash, transactions: run.transactions };
  if (existing !== null) {
    const s = await contract.submissionOf(tokenId, existing);
    return { ...base, submissionId: existing, resultHash: s.resultHash, status: STATUS_NAME[Number(s.status)], txHash: null, block: null, gasUsed: null, alreadyDone: true };
  }
  const uri = resultURI ?? `urn:finchain-pouw:result:${resultHash}`;
  await c2.dryRun(contract, "submitFulfillment", [tokenId, resultHash, uri], run);
  const rc = await c2.sendTx(run, "submit", signer.address, () => contract.submitFulfillment(tokenId, resultHash, uri), wait);
  const ev = g.eventOf(rc, contract, "FulfillmentSubmitted");
  return { ...base, submissionId: ev.args.submissionId, resultURI: uri, status: "pending", txHash: rc.hash, block: rc.blockNumber, gasUsed: rc.gasUsed, alreadyDone: false };
}

/// Accept a submission as the acceptance authority, and say how the bounty reached the fulfiller.
/// Nothing is sent when the submission is accepted already; a rejected one is refused.
async function accept(ctx, signer, { tenderContract = null, tokenId, submissionId, onEvent, wait = 1 }) {
  tokenId = BigInt(tokenId); submissionId = BigInt(submissionId);
  const contract = contractOf(ctx, tenderContract, signer);
  const run = c2.newRun(onEvent);
  const judge = await contract.acceptanceAuthorityOf(tokenId);
  if (!same(judge, signer.address)) throw new Error(`the acceptance authority of tender ${tokenId} is ${judge}, not the key's address ${signer.address}; nothing was sent`);
  const s = await contract.submissionOf(tokenId, submissionId);
  const status = STATUS_NAME[Number(s.status)];
  const base = { command: "tender-accept", contract: contract.target, tokenId, submissionId, judge: signer.address, fulfiller: s.fulfiller, transactions: run.transactions };
  if (status === "accepted") return { ...base, status, payment: await paymentOf(ctx, contract, tokenId, submissionId, s.fulfiller), txHash: null, block: null, gasUsed: null, alreadyDone: true };
  if (status === "rejected") throw new Error(`submission ${submissionId} of tender ${tokenId} was rejected; nothing was sent`);
  await c2.dryRun(contract, "acceptFulfillment", [tokenId, submissionId], run);
  const rc = await c2.sendTx(run, "accept", signer.address, () => contract.acceptFulfillment(tokenId, submissionId), wait);
  const payment = await paymentOf(ctx, contract, tokenId, submissionId, s.fulfiller, { rc });
  return { ...base, status: "accepted", payment, txHash: rc.hash, block: rc.blockNumber, gasUsed: rc.gasUsed, alreadyDone: false };
}

// ---------------------------------------------------------------- the records

const endpointHost = (rpc) => { try { return new URL(rpc).host; } catch { return "unknown"; } };

/// The record of one step: what was given, what was sent, what the contract shows.
function runRecord(ctx, r, { rpc = "", recordedAt = new Date().toISOString(), host = null } = {}) {
  const d = ctx.deployment ?? {};
  return sealed(g.jsonable({
    schema: RUN_SCHEMA, environment: d.environment ?? "unspecified", labels: d.labels ?? [], deployment: d.name ?? "unnamed", ...(d.round ? { round: d.round } : {}),
    chainId: ctx.chainId, ledger: ctx.address, endpointHost: endpointHost(rpc), recordedAt, client: CLIENT, ...(host ? { host } : {}),
    ...r,
    reading: [
      r.alreadyDone ? "The step was done before this run, which found its state on chain and sent nothing." : "This run sent the transactions listed, each written down when the endpoint took it and again with its outcome.",
      "A test tender carries no task and settles a fixed result: what it exercises is settlement between two parties, and it is evidence of nothing else. The ledger's receipt of it is made by the bridge command and recorded apart.",
      ...(r.payment ? ["Accepted and paid are two facts: payment.state says whether the bounty went to the fulfiller's address in the accepting transaction, or was credited in the contract because the address did not take it, from the contract's events and its credit balance."] : []),
      "Whoever holds the sending key started this run; the record does not say which program decided to do so.",
    ],
  }));
}

/// The record of a read of one tender at one block.
function readRecord(ctx, state, pin, { rpc = "", recordedAt = new Date().toISOString() } = {}) {
  const d = ctx.deployment ?? {};
  return g.withHashes(g.jsonable({
    schema: READ_SCHEMA, environment: d.environment ?? "unspecified", labels: d.labels ?? [], deployment: d.name ?? "unnamed", ...(d.round ? { round: d.round } : {}),
    chainId: ctx.chainId, ledger: ctx.address, snapshot: g.snapshotOf(pin), snapshotTag: pin.tag, snapshotFinality: pin.finality, observedAt: pin.observedAt,
    endpointHost: endpointHost(rpc), recordedAt, client: CLIENT, ...state,
    reading: [
      "Read-only: nothing was sent. Everything was read at the one block named in snapshot, and the block's hash was asked for again after the last read.",
      "A submission's role says whose address made it - the round's worker, its demander, or another - and nothing about who ran a program.",
      "Accepted and paid are two facts: an accepted submission's payment says whether the bounty went to the fulfiller's address, or was credited in the contract and waits to be withdrawn, from the contract's events and its credit balance.",
      "receiptId is the ledger's receipt of the submission where its owner confirmed it (the bridge); null means not bridged at the block, not that it cannot be.",
    ],
  }));
}

const wei = (v) => `${ethers.formatEther(v)} ETH`;

function runText(r) {
  const sent = r.alreadyDone ? "done before; nothing was sent" : `tx ${r.txHash}, block ${r.block}`;
  switch (r.command) {
    case "tender-mint": return `tender ${r.tokenId} minted on ${r.contract} by ${r.owner}: bounty ${wei(r.terms.rewardPerCompletion)}, acceptance authority ${r.acceptanceAuthority}, judgment window ${r.terms.judgmentWindow} s; ${sent}`;
    case "tender-fund": return `tender ${r.tokenId}: escrow ${wei(r.escrowBefore)} before, ${wei(r.escrowAfter)} after${r.alreadyDone ? " (held the amount already)" : ""}; ${sent}`;
    case "tender-submit": return `tender ${r.tokenId}: submission ${r.submissionId} by ${r.fulfiller}, result ${r.resultHash}, ${r.status}; ${sent}`;
    case "tender-accept": return `tender ${r.tokenId}: submission ${r.submissionId} of ${r.fulfiller} ${r.status} by ${r.judge}; payment ${r.payment.state} (${r.payment.meaning}); ${sent}`;
    default: return JSON.stringify(g.jsonable(r));
  }
}

function readText(state, pin) {
  if (!state.exists) return `tender ${state.tokenId} on ${state.contract}: no such tender at block ${pin.number}`;
  const lines = [`tender ${state.tokenId} on ${state.contract}: owner ${state.owner}, acceptance authority ${state.acceptanceAuthority}${state.cancelled ? ", CANCELLED" : ""}${state.frozen ? ", task frozen" : ""}`,
    `  read at block ${pin.number} ${pin.hash} (${pin.finality}); the hash asked for again after every read`,
    `  bounty ${wei(state.terms.rewardPerCompletion)} in ${state.terms.asset === ethers.ZeroAddress ? "the native asset" : state.terms.asset}; escrow ${wei(state.escrow)} (${wei(state.lockedEscrow)} locked, ${state.pending} pending); completions ${state.completions}/${state.terms.maxCompletions || "unbounded"}; judgment window ${state.terms.judgmentWindow} s`,
    `  task ${state.task.taskHash} v${state.task.version} ${state.task.uri}`];
  for (const s of state.submissions) {
    lines.push(`  submission ${s.submissionId} by ${s.fulfiller} (${s.role}): ${s.status}, result ${s.resultHash}, at ${new Date(Number(s.submittedAt) * 1000).toISOString()}`
      + (s.payment ? `; payment ${s.payment.state}` : "") + (s.receiptId !== null ? `; receipt ${s.receiptId}` : s.status === "accepted" ? "; not bridged" : ""));
  }
  if (state.submissions.length === 0) lines.push("  no submissions");
  return lines.join("\n");
}

module.exports = { ABI, RUN_SCHEMA, READ_SCHEMA, STATUS_NAME, contractOf, resultHashOf, submissionBy, paymentOf, tenderState, mint, fund, submit, accept, runRecord, readRecord, runText, readText };
