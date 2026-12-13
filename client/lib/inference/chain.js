// The reference demander and worker of the g1.inference profile, and what anyone reads of a
// delivery on chain (docs/production-increment-1.md 4, 5; release 0.2.9, P101). Each step is one
// function that sends one or a few transactions and returns a record of what it sent and read.
// Nothing here chooses a model: the answer is given to `commitAnswer` by its caller - a model's
// output, or the stand-in of the rehearsal - and the envelope states which.
"use strict";

const fs = require("fs");
const crypto = require("crypto");
const { ethers } = require("ethers");
const task = require("./task");
const commit = require("./commit");
const { canonicalize } = require("../canonical");
const t2 = require("../tender2");
const c2 = require("../client2");
const taskUri = require("./task-uri");

const ABI = { verifier: require("../../abi/InferenceVerifierV1.json"), module: require("../../abi/InferenceModuleV1.json") };
const PROFILE = "g1.inference";
const SET_SCHEMA = "finchain-pouw.fixture-set/1";
const TASK_DOCUMENT_SCHEMA = "finchain-pouw.task-document/1";
const SETTLEMENT_PATH = "commit-reveal-verifier";
const OUTCOME = { NONE: 0, SETTLED: 1, REFUSED: 2 };
const OUTCOME_NAME = ["none", "settled", "refused"];

const sha256 = (buf) => crypto.createHash("sha256").update(buf).digest("hex");
const INTERFACES = [new ethers.Interface(ABI.verifier), new ethers.Interface(ABI.module)];

/// The contract error behind a failed call or transaction: the verifier's and the module's first,
/// then ledger v2's and the kernel's (client2.refusal). `{ name, args }`, or null.
function refusal(e) {
  const data = [e?.data, e?.info?.error?.data, e?.error?.data, e?.info?.error?.data?.data].find((d) => typeof d === "string" && d.length >= 10);
  if (data) {
    for (const i of INTERFACES) {
      let parsed = null;
      try { parsed = i.parseError(data); } catch { parsed = null; }
      if (parsed) return { name: parsed.name, args: parsed.args.map((a) => a.toString()) };
    }
  }
  return c2.refusal(e);
}

/// The contracts of the profile on a deployment: from the manifest, or given.
function contractsOf(ctx, { verifier = null, module = null } = {}) {
  const m = ctx.manifest ?? ctx.deployment ?? {};
  const va = verifier ?? m.contracts?.InferenceVerifierV1;
  const ma = module ?? m.contracts?.InferenceModuleV1;
  if (!va || !ma) throw new Error("the deployment names no InferenceVerifierV1 and InferenceModuleV1 (manifest contracts), and none was given");
  const runner = ctx.signer ?? ctx.provider;
  const tender = t2.contractOf(ctx, null, runner);
  // the two functions of the settlement path that tender2's interface does not carry
  const tenderFull = new ethers.Contract(tender.target, [...t2.ABI,
    "function settleFulfillment(uint256 tokenId, uint256 submissionId, bytes proof)",
    "function nextId() view returns (uint256)",
    // the recovery of a tender whose deliveries can no longer be decided (0.3.5)
    "function releaseExpired(uint256 tokenId, uint256 submissionId)",
    "function cancelTask(uint256 tokenId)",
    "function reclaimEscrow(uint256 tokenId)",
    "event EscrowReclaimed(uint256 indexed tokenId, address indexed funder, uint256 amount)",
  ], runner);
  return { verifier: new ethers.Contract(va, ABI.verifier, runner), module: new ethers.Contract(ma, ABI.module, runner), tender: tenderFull };
}

/// The task document a tender of the profile binds: the specification, the task description and
/// the request id, in canonical form; its hash is the tender's `taskHash`, and `tdHash` is the hash
/// of the document's bytes as published (the same here, since the document is its canonical text).
function taskDocument(spec, document, requestId, { set = null, fixtureId = null } = {}) {
  const { description, contentKey } = task.taskDescription(spec, document);
  const doc = {
    schema: TASK_DOCUMENT_SCHEMA, profile: PROFILE, profileVersion: 1,
    specification: { instruction: spec.instructionHash, schema: spec.schemaHash },
    taskDescription: description, contentKey, requestId,
    fixture: set ? { set: set.name ?? null, root: set.root, id: fixtureId } : null,
  };
  const text = canonicalize(doc);
  const hash = task.keccak(text);
  return { document: doc, text, taskHash: hash, tdHash: hash, contentKey };
}

/// The task document a worker was given (by itself, or inside the demander's record of the
/// tender), checked against the tender at `blockTag`: its canonical hash must be the `taskHash`
/// the tender binds and its content key the fixture's. Returns the document; its request id is the
/// one the worker's envelope names (`production-service.md` 4.1).
async function boundTaskDocument(tender, tokenId, given, { contentKey = null, blockTag = "latest" } = {}) {
  const doc = given?.taskDocument ?? given;
  if (doc === null || typeof doc !== "object" || Array.isArray(doc) || doc.schema !== TASK_DOCUMENT_SCHEMA) {
    throw new Error(`--task is the task document of the tender (schema ${TASK_DOCUMENT_SCHEMA}), or the demander's record that holds it`);
  }
  if (!/^0x[0-9a-f]{64}$/.test(doc.requestId ?? "")) throw new Error("--task: the task document names no request id");
  const hash = task.keccak(canonicalize(doc));
  const bound = (await tender.taskOf(tokenId, { blockTag })).taskHash;
  if (hash !== bound) throw new Error(`--task: the document's hash ${hash} is not the task hash ${bound} that tender ${tokenId} binds`);
  if (contentKey !== null && doc.contentKey !== contentKey) throw new Error(`--task: the document's content key ${doc.contentKey} is not the fixture's ${contentKey}`);
  return doc;
}

/// A tender of the profile whose deliveries can no longer be decided (0.3.5): every pending
/// delivery on the machine path whose judgment window has closed is released - anyone may, and the
/// tender contract then counts it rejected - then the tender is cancelled by its update authority
/// and the signer's escrow reclaimed. Everything is checked before the first transaction: a
/// delivery that can still be decided, or one on the judged path, refuses the whole with nothing
/// sent. A tender with no escrow left is reported and nothing is sent.
async function recover(ctx, signer, { tender, tokenId }) {
  const now = BigInt((await ctx.provider.getBlock("latest")).timestamp);
  const escrowBefore = await tender.escrowBalanceOf(tokenId);
  const terms = await tender.tenderTermsOf(tokenId);
  const count = await tender.submissionCountOf(tokenId);
  const toRelease = [];
  for (let i = 1n; i <= count; i++) {
    const s = await tender.submissionOf(tokenId, i);
    if (Number(s.status) !== 0) continue;
    const closesAt = BigInt(s.submittedAt) + BigInt(terms.judgmentWindow);
    if (!s.machineSettled) throw new Error(`submission ${i} of tender ${tokenId} is on the judged path: its fulfiller claims it after the window; nothing sent`);
    if (now <= closesAt) throw new Error(`submission ${i} of tender ${tokenId} can still be decided until ${closesAt} (its judgment window): decide it instead; nothing sent`);
    toRelease.push(i);
  }
  const cancelled = await tender.isTenderCancelled(tokenId);
  const updateAuthority = await tender.updateAuthorityOf(tokenId);
  const base = { tokenId, escrowBefore, released: toRelease, cancelled: false, reclaimed: null, transactions: [] };
  if (escrowBefore === 0n && toRelease.length === 0) return { ...base, escrowAfter: escrowBefore, nothing: "the tender holds no escrow and no pending delivery" };
  if (!cancelled && ethers.getAddress(updateAuthority) !== ethers.getAddress(signer.address)) {
    throw new Error(`tender ${tokenId}: only its update authority ${updateAuthority} cancels it, not ${signer.address}; nothing sent`);
  }
  const transactions = [];
  for (const i of toRelease) transactions.push(await sent(`release ${i}`, tender.connect(signer).releaseExpired(tokenId, i)));
  if (!cancelled) transactions.push(await sent("cancel", tender.connect(signer).cancelTask(tokenId)));
  let reclaimed = null;
  let reclaimRefused = null;
  try {
    await tender.connect(signer).reclaimEscrow.staticCall(tokenId);
    const tx = await tender.connect(signer).reclaimEscrow(tokenId);
    const rc = await tx.wait();
    transactions.push({ step: "reclaim", txHash: rc.hash, block: rc.blockNumber, gasUsed: rc.gasUsed.toString(), status: rc.status });
    for (const log of rc.logs) {
      let ev = null;
      try { ev = tender.interface.parseLog(log); } catch { ev = null; }
      if (ev?.name === "EscrowReclaimed") reclaimed = ev.args.amount;
    }
  } catch (e) {
    // what was sent stays in the record: the reclaim is the funder's and may be made again
    reclaimRefused = String(e?.reason ?? e?.shortMessage ?? e?.message).slice(0, 200);
  }
  return { ...base, cancelled: !cancelled, reclaimed, ...(reclaimRefused ? { reclaimRefused } : {}), escrowAfter: await tender.escrowBalanceOf(tokenId), transactions };
}

/// A request id: the demander, the specification, the content key and a salt the demander chose.
const requestIdOf = (demander, spec, contentKey, salt) =>
  ethers.keccak256(ethers.AbiCoder.defaultAbiCoder().encode(["address", "bytes32", "bytes32", "bytes32", "bytes32"], [demander, spec.instructionHash, spec.schemaHash, contentKey, salt]));

/// The published form of an acceptance set: the references and the salts taken out, each fixture's
/// reference commitment and the root kept, so that a worker can show membership and nobody can
/// read an answer. Written to `file` when given.
function publishedSet(set, file = null) {
  const out = {
    schema: SET_SCHEMA, name: set.name, profile: PROFILE, profileVersion: set.profileVersion ?? 1, taskClass: set.taskClass ?? task.TASK_CLASS,
    kind: "acceptance", published: true, root: set.root,
    reading: [
      "The committed form of an acceptance set: each fixture with its document, its content key and the commitment to its reference; the references and their salts are revealed on chain after the reveals, one by one, as the tenders settle.",
    ],
    fixtures: set.fixtures.map((f) => ({ id: f.id, document: f.document, contentKey: f.contentKey, referenceCommitment: f.commitment })),
  };
  const text = JSON.stringify(out, null, 2) + "\n";
  if (file) fs.writeFileSync(file, text);
  return { set: out, text, sha256: sha256(text) };
}

/// Load a published set as the loader does, with the roots recomputed from the commitments.
function loadPublishedSet(file, spec) {
  const published = JSON.parse(fs.readFileSync(file, "utf8"));
  if (published.schema !== SET_SCHEMA || !published.published) throw new Error(`${file}: not a published fixture set (${SET_SCHEMA}, published)`);
  const fixtures = published.fixtures.map((f) => {
    const { description, contentKey } = task.taskDescription(spec, f.document);
    if (f.contentKey && f.contentKey.toLowerCase() !== contentKey.toLowerCase()) throw new Error(`${file}: fixture ${f.id}: the content key stated is not the document's under this specification`);
    return { ...f, description, contentKey, commitment: f.referenceCommitment, leaf: task.leafOf(contentKey, f.referenceCommitment) };
  });
  const root = task.fixtureRoot(fixtures.map((f) => f.leaf));
  if (published.root && published.root.toLowerCase() !== root.toLowerCase()) throw new Error(`${file}: the root stated is not the root of the fixtures`);
  return { ...published, file, fixtures, root, byKey: new Map(fixtures.map((f) => [f.contentKey.toLowerCase(), f])) };
}

const sent = async (name, promise) => {
  const tx = await promise;
  const rc = await tx.wait();
  return { step: name, txHash: rc.hash, block: rc.blockNumber, gasUsed: rc.gasUsed.toString(), status: rc.status };
};

/// The demander's side: a tender of the profile for one fixture of a committed set - minted with
/// the verifier as its acceptance authority, configured with the set's root and the two deadlines,
/// funded with the bounty. Returns the tender's record; the task document is in it.
/// `completions` is how many commitments the tender takes at once: the reference ERC-8414 contract
/// holds a bounty in escrow for every pending submission, so a demander who lets several workers
/// commit to one fixture funds that many bounties; one of them is paid, the rest stay the demander's.
/// `publish` makes the tender's URI carry the task payload a worker elsewhere needs (task-uri.js;
/// M6, P168): `{ mode: "data" }` stores it in the URI itself, `{ mode: "https", base }` names
/// `<base><tokenId>.json`, which the demander serves with the payload returned here. Without it the
/// URI is the label of before, and the task document travels by hand.
async function demand(ctx, signer, { verifier, tender, set, fixtureId, bounty, commitAfter, revealAfter, completions = 1, judgmentWindow = null, settleBy = 0n, requestSalt = null, taskURI = null, publish = null }) {
  const f = set.fixtures.find((x) => x.id === fixtureId);
  if (!f) throw new Error(`no fixture ${fixtureId} in the set`);
  const spec = task.loadSpec();
  const salt = requestSalt ?? commit.newSalt();
  const requestId = requestIdOf(signer.address, spec, f.contentKey, salt);
  const td = taskDocument(spec, f.document, requestId, { set, fixtureId });
  let payload = null;
  if (publish) {
    if (taskURI !== null) throw new Error("--publish builds the task URI: give one or the other");
    payload = taskUri.build({ taskDocument: td.document, set, fixtureId, setUrl: publish.setUrl ?? null, setSha256: publish.setSha256 ?? null });
    if (publish.mode === "data") taskURI = taskUri.toDataUri(payload, { cap: publish.cap ?? taskUri.DEFAULT_DATA_CAP });
    else if (publish.mode === "https") {
      if (!/^https:\/\/.+\/$/.test(publish.base ?? "")) throw new Error("--publish is `data`, or an HTTPS base URL ending in / under which <tokenId>.json is served");
      taskURI = `${publish.base}${await tender.nextId()}.json`;
    } else throw new Error("publish.mode is data or https");
  }
  const now = BigInt((await ctx.provider.getBlock("latest")).timestamp);
  const commitDeadline = now + BigInt(commitAfter);
  const revealDeadline = now + BigInt(revealAfter);
  const window = judgmentWindow ?? Number(revealDeadline - now) + 3600;
  if (!Number.isInteger(completions) || completions < 1) throw new Error("completions is a whole number from 1");
  const terms = { asset: ethers.ZeroAddress, rewardPerCompletion: bounty, maxCompletions: completions, submitBy: commitDeadline, settleBy, epochLength: 0, maxCompletionsPerEpoch: 0, judgmentWindow: window };
  const tokenId = await tender.nextId();
  const transactions = [];
  transactions.push(await sent("mint", tender.connect(signer).mintTask(signer.address, signer.address, verifier.target, td.tdHash, td.taskHash, taskURI ?? `finchain-pouw:${PROFILE}/1/${f.id}`, terms)));
  transactions.push(await sent("configure", verifier.connect(signer).configure(tender.target, tokenId, set.root, commitDeadline, revealDeadline)));
  const escrow = bounty * BigInt(completions);
  transactions.push(await sent("fund", tender.connect(signer).fundTask(tokenId, escrow, { value: escrow })));
  return {
    tokenId, demander: signer.address, fixtureId: f.id, contentKey: f.contentKey, requestId, requestSalt: salt, taskDocument: td.document, taskHash: td.taskHash,
    unitSetRoot: set.root, commitDeadline, revealDeadline, judgmentWindow: window, bounty, completions, escrow, transactions,
    taskURI: taskURI ?? `finchain-pouw:${PROFILE}/1/${f.id}`, taskURIKind: taskUri.kindOf(taskURI ?? ""), ...(payload ? { payload } : {}),
  };
}

/// The task a tender carries, read as a worker elsewhere reads it (M6, P168): the URI, the payload
/// it holds or names, and the payload checked against the task hash the tender binds, the root the
/// verifier holds and the specification. `fetchImpl` reads a served payload.
async function readTask(ctx, { verifier, tender, tokenId, at = "latest", fetchImpl = undefined }) {
  const o = { blockTag: at };
  const uri = await tender.taskURI(tokenId, o);
  const bound = await tender.taskOf(tokenId, o);
  const cfg = await verifier.configOf(tender.target, tokenId, o);
  const terms = await tender.tenderTermsOf(tokenId, o);
  const authority = await tender.acceptanceAuthorityOf(tokenId, o);
  const base = { tokenId, taskURI: uri, taskURIKind: taskUri.kindOf(uri), taskHash: bound.taskHash, unitSetRoot: cfg.unitSetRoot, commitDeadline: cfg.commitDeadline, revealDeadline: cfg.revealDeadline, bounty: terms.rewardPerCompletion, acceptanceAuthority: authority, verifierIsAuthority: ethers.getAddress(authority) === ethers.getAddress(verifier.target) };
  let got;
  try { got = await taskUri.payloadOf(uri, fetchImpl === undefined ? {} : { fetchImpl }); } catch (e) { return { ...base, payload: null, findings: [{ what: "payload", expected: "a payload this client can read", found: e.message }] }; }
  if (!got.payload) return { ...base, payload: null, findings: [{ what: "payload", expected: "a data URI or an HTTPS URL of a task payload", found: `a ${got.kind} URI that carries nothing` }] };
  const findings = taskUri.verify(got.payload, { spec: task.loadSpec(), taskHash: bound.taskHash, unitSetRoot: cfg.unitSetRoot });
  return { ...base, payload: got.payload, findings };
}

/// The worker's side, first half: commit to an answer by submitting its commitment as the result
/// hash. The salt is returned and is the worker's to keep until the reveal.
async function commitAnswer(ctx, signer, { tender, tokenId, contentKey, answer, salt = null, resultURI = "finchain-pouw:commitment" }) {
  const { chainId } = await ctx.provider.getNetwork();
  const s = salt ?? commit.newSalt();
  const canonical = commit.canonicalBytes(answer);
  const c = commit.commitment({ chainId, taskContract: tender.target, tokenId, contentKey, worker: signer.address, answerHash: canonical.hash, salt: s });
  const t = await sent("commit", tender.connect(signer).submitFulfillment(tokenId, c, resultURI));
  const submissionId = await tender.submissionCountOf(tokenId);
  return { tokenId, submissionId, worker: signer.address, contentKey, commitment: c, salt: s, answerHash: canonical.hash, answerBytes: canonical.bytes, canonicalAnswer: canonical.text, transaction: t };
}

/// The worker's side, second half, after the commit deadline: reveal the answer, with the
/// membership proof from the published set and the envelope's hash. Anyone holding the answer and
/// the salt may send it; the commitment names the worker.
async function reveal(ctx, signer, { verifier, tender, set, tokenId, submissionId, contentKey, answer, salt, envelopeHash }) {
  const p = commit.unitProofOf(set, contentKey);
  const canonical = commit.canonicalBytes(answer);
  const input = { taskContract: tender.target, tokenId, submissionId, contentKey, referenceCommitment: p.referenceCommitment, siblings: p.siblings, positions: p.positions, answer: canonical.bytes, salt, envelopeHash };
  const t = await sent("reveal", verifier.connect(signer).reveal(input));
  return { tokenId, submissionId, contentKey, answerHash: canonical.hash, envelopeHash, referenceCommitment: p.referenceCommitment, transaction: t };
}

/// After the reveal deadline, by anyone who holds the reference and its salt (the demander
/// publishes them then): settle the submission when the reference equals the revealed answer, or
/// refuse it on the record when it differs. Returns which happened.
async function decide(ctx, signer, { verifier, tender, tokenId, submissionId, reference, salt }) {
  const r = await verifier.revealOf(tender.target, tokenId, submissionId);
  if (r.revealedAt === 0n) {
    const t = await sent("refuse-unrevealed", verifier.connect(signer).refuseUnrevealed(tender.target, tokenId, submissionId));
    return { tokenId, submissionId, outcome: "refused", reason: "unrevealed", transaction: t };
  }
  const canonical = commit.canonicalBytes(reference);
  if (canonical.hash === r.answerHash) {
    const t = await sent("settle", tender.connect(signer).settleFulfillment(tokenId, submissionId, commit.referenceProof(reference, salt)));
    return { tokenId, submissionId, outcome: "settled", referenceHash: canonical.hash, transaction: t };
  }
  const t = await sent("refuse", verifier.connect(signer).refuse(tender.target, tokenId, submissionId, canonical.bytes, salt));
  return { tokenId, submissionId, outcome: "refused", reason: "mismatch", referenceHash: canonical.hash, answerHash: r.answerHash, transaction: t };
}

/// The demander's confirmation of a settled submission: the worker's envelope hash and the two
/// proofs against the profile version's roots - from the set the version committed and the list
/// of demanders it names.
function confirmationOf({ set, issuers, tokenId, submissionId, contentKey, envelopeHash, demander }) {
  const u = commit.unitProofOf(set, contentKey);
  const i = issuers.proofOf(demander);
  return { tokenId, submissionId, envelopeHash, unitProof: { siblings: u.siblings, positions: u.positions }, issuerProof: { siblings: i.siblings, positions: i.positions } };
}

async function confirm(ctx, signer, { module, ...rest }) {
  const c = confirmationOf({ ...rest, demander: rest.demander ?? signer.address });
  const t = await sent("confirm", module.connect(signer).confirm(c));
  const rc = await ctx.provider.getTransactionReceipt(t.txHash);
  const ev = rc.logs.map((l) => { try { return module.interface.parseLog(l); } catch { return null; } }).find((x) => x && x.name === "InferenceConfirmed");
  return { ...c, receiptId: ev ? ev.args.receiptId : null, ineligible: ev ? Number(ev.args.ineligible) : null, unit: ev ? Number(ev.args.unit) : null, transaction: t };
}

/// What anyone reads of a delivery under the profile at one block: the verifier's configuration,
/// reveal and outcome, the submission, and the ledger's receipt if the demander confirmed.
async function readDelivery(ctx, { verifier, module, tender, tokenId, submissionId, at = "latest" }) {
  const o = { blockTag: at };
  const cfg = await verifier.configOf(tender.target, tokenId, o);
  const rev = await verifier.revealOf(tender.target, tokenId, submissionId, o);
  const oc = await verifier.outcomeOf(tender.target, tokenId, submissionId, o);
  const sub = await tender.submissionOf(tokenId, submissionId, o);
  const owner = await tender.ownerOf(tokenId, o);
  const v2 = require("../ledger2");
  const contributionId = v2.g1ContributionId(ctx.domain, tender.target, tokenId, submissionId);
  const receiptId = await ctx.ledger.receiptOfContribution(contributionId, o);
  const receipt = receiptId === 0n ? null : { id: receiptId, receipt: v2.plainReceipt(await ctx.ledger.receipt(receiptId, o)), status: v2.plainStatus(await ctx.ledger.status(receiptId, o)) };
  return {
    tokenId, submissionId, demander: owner, worker: sub.fulfiller,
    config: { unitSetRoot: cfg.unitSetRoot, commitDeadline: cfg.commitDeadline, revealDeadline: cfg.revealDeadline, configuredBy: cfg.configuredBy },
    submission: { resultHash: sub.resultHash, submittedAt: sub.submittedAt, machineSettled: sub.machineSettled, status: Number(sub.status) },
    reveal: rev.revealedAt === 0n ? null : { contentKey: rev.contentKey, referenceCommitment: rev.referenceCommitment, answerHash: rev.answerHash, envelopeHash: rev.envelopeHash, revealedAt: rev.revealedAt, revealer: rev.revealer },
    outcome: { kind: Number(oc.kind), name: OUTCOME_NAME[Number(oc.kind)], referenceHash: oc.referenceHash, decidedAt: oc.decidedAt },
    module: module.target, receipt,
  };
}

module.exports = { ABI, PROFILE, refusal, SET_SCHEMA, TASK_DOCUMENT_SCHEMA, SETTLEMENT_PATH, OUTCOME, OUTCOME_NAME, contractsOf, taskDocument, boundTaskDocument, requestIdOf, publishedSet, loadPublishedSet, demand, readTask, commitAnswer, reveal, decide, recover, confirmationOf, confirm, readDelivery };
