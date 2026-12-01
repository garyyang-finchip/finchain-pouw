// A tender on the World's ERC-8414 contract, from either side (docs/r3-plan.md 6, P89): the demander
// mints it with itself (or a verifier) as the acceptance authority and funds it; the worker submits a
// fulfilment; the demander accepts it, which pays the bounty from the escrow. These are the
// standard's own calls; the ledger never makes them, and the confirmation to the ledger stays the
// `bridge` command. A test tender carries no task and settles a fixed result: it exercises
// settlement and bridging between two parties and is evidence of nothing else.
//
// Every step first looks at where the tender stands on chain and sends nothing that is done, and
// every transaction is journaled the moment the endpoint takes it (client2.js sendTx). What "done"
// is differs by step (P104): a mint is an operation of its own, recovered from the transaction a
// run sent (`resume`) and never told from another mint by its label alone; a deposit is done when
// this key's deposit is in the contract's events, and a complete tender is not deposited into
// again by itself; a submission is done when the same result is pending or accepted, is in
// conflict when another result is, and after a rejection a new result is a new attempt. Accepted
// and paid are two facts: an acceptance whose payout the fulfiller's address did not take is
// credited in the contract and waits to be withdrawn (ERC-8414 PayoutCredited); the record says
// which, from the events of the accepting transaction and never from the address's aggregate
// credit, which several acceptances share.
"use strict";

const fs = require("fs");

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

/// The submissions `fulfiller` made on a tender, each with its result and status, oldest first:
/// only that address's own are ever looked at, never the latest of anyone.
async function submissionsBy(contract, tokenId, fulfiller, overrides = {}) {
  const count = await contract.submissionCountOf(tokenId, overrides);
  const out = [];
  for (let i = 1n; i <= count; i++) {
    const s = await contract.submissionOf(tokenId, i, overrides);
    if (same(s.fulfiller, fulfiller)) out.push({ submissionId: i, resultHash: s.resultHash, status: STATUS_NAME[Number(s.status)] ?? String(s.status) });
  }
  return out;
}

/// The id of the submission `fulfiller` made on a tender, if any (the latest of its own).
async function submissionBy(contract, tokenId, fulfiller, overrides = {}) {
  const mine = await submissionsBy(contract, tokenId, fulfiller, overrides);
  return mine.length === 0 ? null : mine[mine.length - 1].submissionId;
}

/// The events of the contract in one transaction's receipt, parsed.
function eventsIn(contract, rc) {
  const out = [];
  for (const l of rc.logs) {
    if (l.address !== contract.target) continue;
    try { out.push(contract.interface.parseLog(l)); } catch { /* another contract's event, or not in the ABI */ }
  }
  return out;
}

/// Whether, and how, an accepted submission's bounty reached its fulfiller: from the events of the
/// accepting transaction - this run's receipt when it sent it, otherwise the transaction the
/// FulfillmentAccepted event names, read back - and never from the address's credit balance,
/// which every acceptance credited to it shares (V026-04). The address's credit now is reported as
/// what it is, an aggregate, and decides nothing about this acceptance.
///   paid       - no PayoutCredited for this submission in the accepting transaction: the bounty
///                went to the fulfiller's address in it
///   credited   - PayoutCredited for this submission in that transaction, and no withdrawal of the
///                address on this tender since: the amount waits for withdrawCredit
///   withdrawn  - credited, and the address's credit on this tender is zero after a withdrawal
///                since the credit: this amount, with every other, was withdrawn
///   credited-withdrawn-partly - credited; withdrawals since, and credit still outstanding: which
///                credits were withdrawn the aggregate does not tell
///   evidence-insufficient - the acceptance's event or its transaction could not be read
async function paymentOf(ctx, contract, tokenId, submissionId, fulfiller, { rc = null, toBlock = null, overrides = {} } = {}) {
  let accepted = null; let credited = null; let evidence = null; const withdrawnSince = [];
  const to = toBlock ?? await ctx.provider.getBlockNumber();
  const from = ctx.tenderFromBlock ?? ctx.fromBlock ?? 0;
  const inTx = (receipt) => {
    for (const p of eventsIn(contract, receipt)) {
      if (p.name === "FulfillmentAccepted" && p.args.tokenId === tokenId && p.args.submissionId === submissionId) accepted = { txHash: receipt.hash, block: receipt.blockNumber, reward: p.args.reward };
      if (p.name === "PayoutCredited" && p.args.tokenId === tokenId && p.args.submissionId === submissionId) credited = { txHash: receipt.hash, block: receipt.blockNumber, amount: p.args.amount };
    }
  };
  if (rc) inTx(rc);
  else {
    const found = await g.logs(ctx, contract, "FulfillmentAccepted", [tokenId, submissionId], from, to);
    if (found.length === 0) evidence = `no FulfillmentAccepted event of submission ${submissionId} in the contract's log from block ${from} to ${to}`;
    else {
      const receipt = await ctx.provider.getTransactionReceipt(found[found.length - 1].transactionHash);
      if (!receipt) evidence = `the accepting transaction ${found[found.length - 1].transactionHash} could not be read back`;
      else inTx(receipt);
    }
  }
  if (accepted !== null && credited !== null) {
    for (const ev of await g.logs(ctx, contract, "PayoutWithdrawn", [tokenId, fulfiller], credited.block, to)) withdrawnSince.push({ txHash: ev.transactionHash, block: ev.blockNumber, amount: ev.args.amount });
  }
  const creditNow = await contract.creditOf(tokenId, fulfiller, overrides);
  let state;
  if (accepted === null) state = "evidence-insufficient";
  else if (credited === null) state = "paid";
  else if (withdrawnSince.length === 0) state = "credited";
  else state = creditNow === 0n ? "withdrawn" : "credited-withdrawn-partly";
  return { state, accepted, credited, withdrawnSince, creditNow, aggregate: "creditNow is the address's credit on this tender over every acceptance credited to it, and decides nothing about this one",
    ...(evidence ? { evidence } : {}),
    meaning: { paid: "the bounty went to the fulfiller's address in the accepting transaction", credited: "the fulfiller's address did not take the payout; the amount is credited in the contract and waits for withdrawCredit",
      withdrawn: "credited at the acceptance and withdrawn since (the address's credit on this tender is zero after the withdrawal)", "credited-withdrawn-partly": "credited at the acceptance; the address has withdrawn since and still has credit, and which credits were withdrawn the aggregate does not tell",
      "evidence-insufficient": `whether the bounty was paid or credited could not be read: ${evidence ?? "the accepting transaction shows no acceptance of this submission"}` }[state] };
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

/// The tenders `owner` minted on the contract whose task hash is `taskHash` (a label's), from the
/// contract's Transfer events from the zero address: what a mint under the same label finds.
async function mintedBy(ctx, contract, owner, taskHash, toBlock = null) {
  const to = toBlock ?? await ctx.provider.getBlockNumber();
  const from = ctx.tenderFromBlock ?? ctx.fromBlock ?? 0;
  const out = [];
  for (const ev of await g.logs(ctx, contract, "Transfer", [ethers.ZeroAddress, owner], from, to)) {
    const task = await contract.taskOf(ev.args.tokenId);
    if (task.taskHash === taskHash) out.push({ tokenId: ev.args.tokenId, txHash: ev.transactionHash, block: ev.blockNumber });
  }
  return out;
}

/// Mint a tender: the sender owns it and is its update authority; the acceptance authority is the
/// sender unless another is named (a verifier). The bounty is in the native asset. A mint is an
/// operation of its own: when the sender owns a tender under the same label already, nothing is
/// sent unless `another` says a second one is meant - the first is gone on from with `resume`,
/// from the record of the run that sent it, never by the label, which names no one operation.
async function mint(ctx, signer, { tenderContract = null, bounty, acceptanceAuthority = null, judgmentWindow = 3600, label, submitBy = 0, settleBy = 0, another = false, onEvent, wait = 1 }) {
  if (!(bounty > 0n)) throw new Error("the bounty must be above zero");
  if (!label) throw new Error("a label names the tender in its task hash and URI: give --label");
  const contract = contractOf(ctx, tenderContract, signer);
  const run = c2.newRun(onEvent);
  const judge = acceptanceAuthority === null ? signer.address : ethers.getAddress(acceptanceAuthority);
  const terms = { asset: ethers.ZeroAddress, rewardPerCompletion: bounty, maxCompletions: 1, submitBy, settleBy, epochLength: 0, maxCompletionsPerEpoch: 0, judgmentWindow };
  const taskHash = ethers.id(`${label}:task`);
  const before = await mintedBy(ctx, contract, signer.address, taskHash);
  if (before.length > 0 && !another) {
    throw new Error(`${signer.address} owns ${before.length} tender(s) under the label ${label} already (${before.map((m) => `tender ${m.tokenId}, minted in tx ${m.txHash}`).join("; ")}): `
      + "to go on from a mint a run of this client sent, give --resume with that run's record or journal; to mint another tender under the same label, give --new; nothing was sent");
  }
  const args = [signer.address, signer.address, judge, ethers.id(`${label}:description`), taskHash, `urn:finchain-pouw:test-tender:${label}`, terms];
  await c2.dryRun(contract, "mintTask", args, run);
  const rc = await c2.sendTx(run, "mint", signer.address, () => contract.mintTask(...args), wait);
  const ev = g.eventOf(rc, contract, "Transfer");
  const tokenId = ev.args.tokenId;
  return { command: "tender-mint", contract: contract.target, tokenId, owner: signer.address, acceptanceAuthority: judge, terms, taskHash, label, mintedBefore: before.map((m) => m.tokenId),
    transactions: run.transactions, txHash: rc.hash, block: rc.blockNumber, gasUsed: rc.gasUsed, alreadyDone: false };
}

/// Fund a tender's escrow with the native asset. Done when this key's deposit of the amount is in
/// the contract's events (TenderFunded), or when the escrow holds the amount already; a tender
/// that is complete - its completions at the maximum, the bounty paid out of the escrow - is not
/// deposited into again because its escrow is low, and nothing is sent for it. `add` is an
/// explicit further deposit, sent whatever the escrow holds.
async function fund(ctx, signer, { tenderContract = null, tokenId, amount, add = false, onEvent, wait = 1 }) {
  tokenId = BigInt(tokenId);
  if (!(amount > 0n)) throw new Error("the amount must be above zero");
  const contract = contractOf(ctx, tenderContract, signer);
  const run = c2.newRun(onEvent);
  const before = await contract.escrowBalanceOf(tokenId);
  const terms = await contract.tenderTermsOf(tokenId);
  const completions = await contract.completionsOf(tokenId);
  const complete = terms.maxCompletions > 0n && completions >= terms.maxCompletions;
  const base = { command: "tender-fund", contract: contract.target, tokenId, funder: signer.address, amount, escrowBefore: before, completions: `${completions}/${terms.maxCompletions || "unbounded"}`, transactions: run.transactions };
  if (!add) {
    const to = await ctx.provider.getBlockNumber();
    const deposits = await g.logs(ctx, contract, "TenderFunded", [tokenId, signer.address], ctx.tenderFromBlock ?? ctx.fromBlock ?? 0, to);
    const mine = deposits.find((ev) => ev.args.amount === amount);
    if (mine) {
      return { ...base, escrowAfter: before, txHash: null, block: null, gasUsed: null, alreadyDone: true,
        done: { how: "this key deposited the amount before", txHash: mine.transactionHash, block: mine.blockNumber, escrowThen: mine.args.escrowBalance } };
    }
    if (complete) {
      throw new Error(`tender ${tokenId} is complete (${completions}/${terms.maxCompletions}) and its escrow holds ${before} wei: the bounty was paid out of it, and a complete tender is not deposited into again because its escrow is low; `
        + "a further deposit is --add, said on purpose; nothing was sent");
    }
    if (before >= amount) return { ...base, escrowAfter: before, txHash: null, block: null, gasUsed: null, alreadyDone: true, done: { how: "the escrow holds the amount already" } };
  }
  await c2.dryRun(contract, "fundTask", [tokenId, amount, { value: amount }], run);
  const rc = await c2.sendTx(run, "fund", signer.address, () => contract.fundTask(tokenId, amount, { value: amount }), wait);
  return { ...base, escrowAfter: await contract.escrowBalanceOf(tokenId), txHash: rc.hash, block: rc.blockNumber, gasUsed: rc.gasUsed, alreadyDone: false, ...(add ? { added: true } : {}) };
}

/// Submit a fulfilment as the worker. The sender's own submissions decide: the same result pending
/// or accepted is done, and nothing is sent; another result while one is pending or accepted is a
/// conflict, refused; after a rejection a new result is a new attempt, sent, and the same result
/// again is sent only when `again` says so.
async function submit(ctx, signer, { tenderContract = null, tokenId, resultHash, resultURI = null, again = false, onEvent, wait = 1 }) {
  tokenId = BigInt(tokenId);
  const contract = contractOf(ctx, tenderContract, signer);
  const run = c2.newRun(onEvent);
  const mine = await submissionsBy(contract, tokenId, signer.address);
  const live = mine.filter((s) => s.status !== "rejected");
  const rejected = mine.filter((s) => s.status === "rejected");
  const base = { command: "tender-submit", contract: contract.target, tokenId, fulfiller: signer.address, resultHash, attempt: mine.length + 1, rejectedBefore: rejected.map((s) => s.submissionId), transactions: run.transactions };
  if (live.length > 0) {
    const s = live[live.length - 1];
    if (s.resultHash === resultHash) return { ...base, attempt: mine.length, submissionId: s.submissionId, status: s.status, txHash: null, block: null, gasUsed: null, alreadyDone: true };
    throw new Error(`submission ${s.submissionId} of ${signer.address} on tender ${tokenId} is ${s.status} with the result ${s.resultHash}; this run was given ${resultHash}: a second result is not sent while one is pending or accepted; nothing was sent`);
  }
  const sameRejected = rejected.find((s) => s.resultHash === resultHash);
  if (sameRejected && !again) {
    throw new Error(`submission ${sameRejected.submissionId} of ${signer.address} on tender ${tokenId} committed to this result and was rejected: a new attempt commits to another result, or --again sends the same one knowingly; nothing was sent`);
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

// ---------------------------------------------------------------- going on from a run

/// The transactions a previous run of this client wrote down: from its record (a JSON object with
/// transactions) or from the journal it left when it stopped (one event per line).
function transactionsOf(file) {
  const text = fs.readFileSync(file, "utf8");
  let value = null;
  try { value = JSON.parse(text); } catch { value = null; }
  if (value && typeof value === "object" && Array.isArray(value.transactions)) return { kind: "record", transactions: value.transactions, record: value };
  const events = [];
  for (const line of text.split("\n")) {
    if (line.trim() === "") continue;
    let ev; try { ev = JSON.parse(line); } catch { throw new Error(`${file}: neither a record of this client nor its journal (a line is not JSON)`); }
    events.push(ev);
  }
  // the journal has each transaction when it was taken and again with its outcome: the last word on each
  const byHash = new Map();
  for (const ev of events) if (ev.step) byHash.set(`${ev.step}:${ev.txHash ?? ev.nonce}`, { step: ev.step, txHash: ev.txHash ?? null, from: ev.from, nonce: ev.nonce ?? null, status: ev.event === "submitted" ? "submitted" : ev.event });
  return { kind: "journal", transactions: [...byHash.values()] };
}

/// Go on from a run that sent a step's transaction and did not finish (P104): the transaction the
/// run wrote down is looked up by its hash, and what it did is read from its receipt and events.
/// Nothing is sent. A transaction still pending, one the endpoint does not know whose nonce was
/// used since, one whose nonce is still unused, and one that failed, are each said apart, so that
/// what to do next - wait, look up the nonce, run again as a new operation - is the operator's
/// decision and not this client's guess.
async function resume(ctx, step, file, { tenderContract = null } = {}) {
  const name = { mint: "mint", fund: "fund", submit: "submit", accept: "accept" }[step];
  if (!name) throw new Error(`--resume is for mint, fund, submit or accept, not ${step}`);
  const contract = contractOf(ctx, tenderContract, ctx.provider);
  const { kind, transactions, record } = transactionsOf(file);
  const sent = transactions.filter((t) => t.step === name && t.txHash);
  if (sent.length === 0) {
    throw new Error(`${file} (${kind}) names no transaction of a ${name} step with a hash: there is nothing to go on from, and a run without --resume is a new operation; nothing was sent`);
  }
  const t = sent[sent.length - 1];
  const where = `tx ${t.txHash} (${name}, nonce ${t.nonce ?? "?"} of ${t.from ?? "?"}, from ${file})`;
  const rc = await ctx.provider.getTransactionReceipt(t.txHash);
  if (!rc) {
    const pending = await ctx.provider.getTransaction(t.txHash);
    if (pending) throw new Error(`${where} is known to the endpoint and not yet in a block: wait for it, or look it up; nothing was sent`);
    if (t.from && t.nonce !== null && t.nonce !== undefined) {
      const count = await ctx.provider.getTransactionCount(t.from);
      if (count > Number(t.nonce)) throw new Error(`${where} is not known to the endpoint, and nonce ${t.nonce} of ${t.from} has been used since: the ${name} landed under another hash or was replaced; look up that nonce before anything is sent again; nothing was sent`);
      throw new Error(`${where} is not known to the endpoint, and nonce ${t.nonce} of ${t.from} is still unused: the transaction was dropped; a run without --resume is a new operation; nothing was sent`);
    }
    throw new Error(`${where} is not known to the endpoint; look it up; nothing was sent`);
  }
  if (!same(rc.to, contract.target)) throw new Error(`${where} was sent to ${rc.to}, not to the tender contract ${contract.target}; nothing was sent`);
  if (rc.status !== 1) throw new Error(`${where} failed in block ${rc.blockNumber}: the ${name} did not happen; a run without --resume is a new operation; nothing was sent`);
  // the transaction is the step it is said to be (V027-04): a journal line saying mint is a claim,
  // and the transaction's own call, sender and events are the proof - a transfer of a tender, a
  // deposit by another address, a submission by another address are not this run's step
  if (t.from && !same(rc.from, t.from)) throw new Error(`${where} was sent by ${rc.from}, not by ${t.from} as the ${kind} says; nothing was sent`);
  const tx = await ctx.provider.getTransaction(t.txHash);
  let call = null;
  try { call = tx ? contract.interface.parseTransaction({ data: tx.data, value: tx.value }) : null; } catch { call = null; }
  const method = { mint: "mintTask", fund: "fundTask", submit: "submitFulfillment", accept: "acceptFulfillment" }[name];
  if (!call || call.name !== method) throw new Error(`${where} called ${call ? call.name : `a function this client does not know (selector ${tx ? tx.data.slice(0, 10) : "unknown"})`}, not ${method}: it is not a ${name}; nothing was sent`);
  const events = eventsIn(contract, rc);
  const recovered = { file, kind, txHash: rc.hash, block: rc.blockNumber, from: rc.from, call: method };
  const common = { contract: contract.target, transactions: [], txHash: null, block: null, gasUsed: null, alreadyDone: true, recovered };
  const one = (eventName, fits = () => true, why = "") => {
    const ev = events.find((e) => e.name === eventName && fits(e));
    if (!ev) throw new Error(`${where} shows no ${eventName} event of the tender contract${why ? ` ${why}` : ""}: it was not a ${name}${why ? " of this run" : ""}; nothing was sent`);
    return ev;
  };
  /// what the earlier run's record says the step was given, where it says it: compared with the call
  const said = kind === "record" ? record : null;
  const expectId = (value) => { if (said && said.tokenId !== undefined && said.tokenId !== null && BigInt(said.tokenId) !== BigInt(value)) throw new Error(`${where} is of tender ${value}, and the record says tender ${said.tokenId}; nothing was sent`); };
  if (name === "mint") {
    // a mint is a Transfer from the zero address in a mintTask call by this sender
    const ev = one("Transfer", (e) => e.args.from === ethers.ZeroAddress, "from the zero address (a mint, not a transfer)");
    const tokenId = ev.args.tokenId;
    if (said && said.taskHash && said.taskHash !== call.args[4]) throw new Error(`${where} minted a tender with the task hash ${call.args[4]}, and the record says ${said.taskHash}; nothing was sent`);
    const terms = await contract.tenderTermsOf(tokenId);
    const task = await contract.taskOf(tokenId);
    return { command: "tender-mint", ...common, tokenId, owner: await contract.ownerOf(tokenId), acceptanceAuthority: await contract.acceptanceAuthorityOf(tokenId),
      terms: { asset: terms.asset, rewardPerCompletion: terms.rewardPerCompletion, maxCompletions: terms.maxCompletions, submitBy: terms.submitBy, settleBy: terms.settleBy, epochLength: terms.epochLength, maxCompletionsPerEpoch: terms.maxCompletionsPerEpoch, judgmentWindow: terms.judgmentWindow },
      taskHash: task.taskHash, label: null };
  }
  if (name === "fund") {
    const ev = one("TenderFunded", (e) => same(e.args.funder, rc.from), "by the sender (a deposit of this key)");
    expectId(ev.args.tokenId);
    return { command: "tender-fund", ...common, tokenId: ev.args.tokenId, funder: ev.args.funder, amount: ev.args.amount, escrowBefore: ev.args.escrowBalance - ev.args.amount, escrowAfter: await contract.escrowBalanceOf(ev.args.tokenId),
      done: { how: "this run's deposit was found by its transaction", txHash: rc.hash, block: rc.blockNumber, escrowThen: ev.args.escrowBalance } };
  }
  if (name === "submit") {
    const ev = one("FulfillmentSubmitted", (e) => same(e.args.fulfiller, rc.from), "by the sender (a submission of this key)");
    expectId(ev.args.tokenId);
    const s = await contract.submissionOf(ev.args.tokenId, ev.args.submissionId);
    return { command: "tender-submit", ...common, tokenId: ev.args.tokenId, fulfiller: ev.args.fulfiller, resultHash: ev.args.resultHash, resultURI: ev.args.resultURI, submissionId: ev.args.submissionId, status: STATUS_NAME[Number(s.status)] };
  }
  const ev = one("FulfillmentAccepted");
  expectId(ev.args.tokenId);
  if (said && said.submissionId !== undefined && said.submissionId !== null && BigInt(said.submissionId) !== ev.args.submissionId) throw new Error(`${where} accepted submission ${ev.args.submissionId}, and the record says ${said.submissionId}; nothing was sent`);
  return { command: "tender-accept", ...common, tokenId: ev.args.tokenId, submissionId: ev.args.submissionId, judge: rc.from, fulfiller: ev.args.fulfiller, status: "accepted",
    payment: await paymentOf(ctx, contract, ev.args.tokenId, ev.args.submissionId, ev.args.fulfiller, { rc }) };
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
      r.recovered ? `The step's transaction was sent by an earlier run and looked up by its hash from that run's ${r.recovered.kind}; this run read what it did and sent nothing.`
        : r.alreadyDone ? "The step was done before this run, which found its state on chain and sent nothing." : "This run sent the transactions listed, each written down when the endpoint took it and again with its outcome.",
      "A test tender carries no task and settles a fixed result: what it exercises is settlement between two parties, and it is evidence of nothing else. The ledger's receipt of it is made by the bridge command and recorded apart.",
      ...(r.payment ? ["Accepted and paid are two facts: payment.state says whether the bounty went to the fulfiller's address in the accepting transaction, or was credited in the contract because the address did not take it, from the events of that transaction. creditNow is the address's credit on the tender over every acceptance credited to it, and decides nothing about this one."] : []),
      ...(r.command === "tender-mint" && !r.alreadyDone ? ["A mint is an operation of its own: a run that sent one and stopped is gone on from with --resume and that run's record, never by minting again under the label."] : []),
      ...(r.command === "tender-submit" && !r.alreadyDone && r.rejectedBefore.length > 0 ? [`This is attempt ${r.attempt} of the fulfiller on the tender; its earlier submission(s) ${r.rejectedBefore.join(", ")} were rejected and stay in the contract's record.`] : []),
      "Whoever holds the sending key started this run; the record does not say which program decided to do so.",
      ...(r.roundConstraints ? require("./round").ROUND_READING : []),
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
      "Accepted and paid are two facts: an accepted submission's payment says whether the bounty went to the fulfiller's address, or was credited in the contract and waits to be withdrawn, from the events of the accepting transaction; the address's credit on the tender is an aggregate over every acceptance credited to it and decides nothing about one of them.",
      "receiptId is the ledger's receipt of the submission where its owner confirmed it (the bridge); null means not bridged at the block, not that it cannot be.",
    ],
  }));
}

const wei = (v) => `${ethers.formatEther(v)} ETH`;

function runText(r) {
  const sent = r.alreadyDone ? "done before; nothing was sent" : `tx ${r.txHash}, block ${r.block}`;
  switch (r.command) {
    case "tender-mint": return `tender ${r.tokenId} minted on ${r.contract} by ${r.owner}: bounty ${wei(r.terms.rewardPerCompletion)}, acceptance authority ${r.acceptanceAuthority}, judgment window ${r.terms.judgmentWindow} s; ${r.recovered ? `sent by an earlier run, tx ${r.recovered.txHash}, block ${r.recovered.block}; nothing was sent now` : sent}`;
    case "tender-fund": return `tender ${r.tokenId}: escrow ${wei(r.escrowBefore)} before, ${wei(r.escrowAfter)} after${r.alreadyDone ? ` (${r.done.how})` : ""}; ${r.recovered ? `sent by an earlier run, tx ${r.recovered.txHash}; nothing was sent now` : sent}`;
    case "tender-submit": return `tender ${r.tokenId}: submission ${r.submissionId} by ${r.fulfiller}, result ${r.resultHash}, ${r.status}${r.rejectedBefore && r.rejectedBefore.length > 0 ? ` (attempt ${r.attempt}; rejected before: ${r.rejectedBefore.join(", ")})` : ""}; ${r.recovered ? `sent by an earlier run, tx ${r.recovered.txHash}; nothing was sent now` : sent}`;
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

module.exports = { ABI, RUN_SCHEMA, READ_SCHEMA, STATUS_NAME, contractOf, resultHashOf, submissionBy, submissionsBy, mintedBy, paymentOf, tenderState, mint, fund, submit, accept, resume, transactionsOf, runRecord, readRecord, runText, readText };
