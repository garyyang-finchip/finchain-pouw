// The acceptance path of the g1.inference profile on chain (release 0.2.9, P101): the verifier that
// enforces commit, reveal and the reference's reveal in that order, and the module that turns a
// settlement by that path, confirmed by its demander, into a receipt that counts a task unit once.
// Rows L87 to L96 and L102 of docs/acceptance-matrix.md.
"use strict";

const { expect } = require("chai");
const { ethers } = require("hardhat");
const fs = require("fs");
const os = require("os");
const path = require("path");
const h = require("./helpers");
const t2 = require("./v2.helpers");
const v2 = require("../client/lib/ledger2");
const task = require("../client/lib/inference/task");
const commit = require("../client/lib/inference/commit");
const a2 = require("../client/lib/audit2");
const chain = require("../client/lib/inference/chain");
const g = require("../client/lib/genesis");

const PROFILE = "g1.inference";
const ZERO = ethers.ZeroAddress;
const NONE = ethers.ZeroHash;
const reward = ethers.parseEther("0.002");

/// An acceptance fixture set made for a test from the development documents, with fresh salts:
/// written as a file (the loader reads files), loaded with every identity computed.
function acceptanceSet(spec, ids, name = "test acceptance set") {
  const dev = JSON.parse(fs.readFileSync(path.join(task.SPEC_DIR, "fixtures-dev.json"), "utf8"));
  const fixtures = dev.fixtures.filter((f) => ids.includes(f.id)).map((f, i) => ({
    id: `acc-${i + 1}`, document: f.document, reference: f.reference, salt: ethers.hexlify(ethers.randomBytes(32)),
  }));
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "pouw-set-")), "set.json");
  fs.writeFileSync(file, JSON.stringify({ schema: "finchain-pouw.fixture-set/1", name, profile: PROFILE, profileVersion: 1, taskClass: task.TASK_CLASS, kind: "acceptance", fixtures }));
  return task.loadFixtureSet(file, spec);
}

describe("Ledger v2: the g1.inference acceptance path and module", function () {
  this.timeout(120000);
  let d, verifier, module, spec, set, issuers, demander, demander2, worker, worker2, stranger, chainId, token, tokenAddress;

  before(async () => {
    [, demander, demander2, worker, worker2, stranger] = await ethers.getSigners();
    d = await t2.deploy({ admit: [demander, demander2, worker, worker2], params: { maxSubsidizedPerDemander: 10, maxSubsidizedPerPair: 10 }, start: false });
    token = d.taskToken;
    tokenAddress = await token.getAddress();
    chainId = d.chainId;
    verifier = await (await ethers.getContractFactory("InferenceVerifierV1")).deploy();
    module = await (await ethers.getContractFactory("InferenceModuleV1")).deploy(d.ledgerAddress, await d.policy.getAddress(), tokenAddress, await verifier.getAddress(), PROFILE);
    spec = task.loadSpec();
    set = acceptanceSet(spec, ["dev-001", "dev-002", "dev-003"]);
    issuers = commit.issuerSet([demander.address, demander2.address]);
    await d.policy.registerProfile(d.spec(PROFILE, 1, await module.getAddress(), 50, 500, 0,
      { role: v2.ROLE.INTELLIGENCE_PRODUCTION, countsUnits: true, unitSetRoot: set.root, issuerSetRoot: issuers.root }));
    await h.setTime(d.genesisTime);
  });

  /// A tender of the profile: minted by `owner` with the verifier as its acceptance authority,
  /// configured with `root` (the profile's set unless told otherwise) and two deadlines, funded.
  async function profileTender(owner, { root = set.root, commitIn = 100n, revealIn = 200n, judgmentWindow = 3600n, settleBy = 0n, fundTimes = 1n, judge = null } = {}) {
    const now = await h.now();
    const terms = { asset: ZERO, rewardPerCompletion: reward, maxCompletions: 0, submitBy: 0, settleBy, epochLength: 0, maxCompletionsPerEpoch: 0, judgmentWindow };
    const tokenId = await token.nextId();
    await (await token.connect(owner).mintTask(owner.address, owner.address, judge ?? (await verifier.getAddress()), ethers.id(`td ${tokenId}`), ethers.id(`task ${tokenId}`), `ipfs://task-${tokenId}`, terms)).wait();
    await (await token.connect(owner).fundTask(tokenId, reward * fundTimes, { value: reward * fundTimes })).wait();
    const commitDeadline = now + commitIn;
    const revealDeadline = now + revealIn;
    if (judge === null) await (await verifier.connect(owner).configure(tokenAddress, tokenId, root, commitDeadline, revealDeadline)).wait();
    return { tokenId, owner, commitDeadline, revealDeadline };
  }

  /// A worker's commitment to its answer for a fixture, submitted as the result hash.
  async function commitAnswer(tender, signer, fixture, answer = fixture.reference) {
    const salt = commit.newSalt();
    const { hash: answerHash, bytes } = commit.canonicalBytes(answer);
    const c = commit.commitment({ chainId, taskContract: tokenAddress, tokenId: tender.tokenId, contentKey: fixture.contentKey, worker: signer.address, answerHash, salt });
    await (await token.connect(signer).submitFulfillment(tender.tokenId, c, "ipfs://commitment")).wait();
    const submissionId = await token.submissionCountOf(tender.tokenId);
    return { submissionId, salt, answerHash, bytes, commitment: c, fixture, envelopeHash: ethers.id(`envelope ${tender.tokenId}/${submissionId}`) };
  }

  const revealInput = (tender, s, { answer = s.bytes, salt = s.salt, contentKey = s.fixture.contentKey, proofSet = set, envelopeHash = s.envelopeHash } = {}) => {
    const p = commit.unitProofOf(proofSet, contentKey);
    return { taskContract: tokenAddress, tokenId: tender.tokenId, submissionId: s.submissionId, contentKey, referenceCommitment: p.referenceCommitment, siblings: p.siblings, positions: p.positions, answer, salt, envelopeHash };
  };

  const confirmation = (tender, s, { envelopeHash = s.envelopeHash, demanderAddress = tender.owner.address, proofSet = set } = {}) => {
    const u = commit.unitProofOf(proofSet, s.fixture.contentKey);
    const i = issuers.leaves.includes(commit.issuerLeaf(demanderAddress)) ? issuers.proofOf(demanderAddress) : { siblings: [], positions: 0n };
    return { tokenId: tender.tokenId, submissionId: s.submissionId, envelopeHash, unitProof: { siblings: u.siblings, positions: u.positions }, issuerProof: { siblings: i.siblings, positions: i.positions } };
  };

  const settle = (tender, s, reference = s.fixture.reference, salt = s.fixture.salt, by = stranger) =>
    token.connect(by).settleFulfillment(tender.tokenId, s.submissionId, commit.referenceProof(reference, salt));

  it("verifies the client's membership proofs for sets of one to five leaves, and nothing else (L87)", async () => {
    const probe = await (await ethers.getContractFactory("MerkleProbe")).deploy();
    for (const n of [1, 2, 3, 4, 5]) {
      const leaves = Array.from({ length: n }, (_, i) => ethers.id(`leaf ${n}/${i}`));
      const root = task.fixtureRoot(leaves);
      expect(commit.tree(leaves).root).to.equal(root);
      for (const leaf of leaves) {
        const p = commit.proofOf(leaves, leaf);
        expect(p.root).to.equal(root);
        expect(commit.verify(root, leaf, p.siblings, p.positions)).to.equal(true);
        expect(await probe.verify(root, leaf, p.siblings, p.positions)).to.equal(true);
        expect(await probe.verify(root, ethers.id("another leaf"), p.siblings, p.positions)).to.equal(false);
        if (p.siblings.length) expect(await probe.verify(root, leaf, p.siblings, p.positions ^ 1n)).to.equal(false);
      }
    }
    expect(await verifier.supportsInterface("0x01ffc9a7")).to.equal(true);
    const vendorId = ethers.dataSlice(ethers.id("verifyFulfillment(address,uint256,uint256,address,bytes32,bytes)"), 0, 4);
    expect(await verifier.supportsInterface(vendorId)).to.equal(true);
    expect(await verifier.supportsInterface("0xffffffff")).to.equal(false);
  });

  it("configures a tender once, by its owner, before any delivery, with deadlines its terms can carry (L88)", async () => {
    const now = await h.now();
    const terms = { asset: ZERO, rewardPerCompletion: reward, maxCompletions: 0, submitBy: 0, settleBy: 0, epochLength: 0, maxCompletionsPerEpoch: 0, judgmentWindow: 3600 };
    const va = await verifier.getAddress();
    const tokenId = await token.nextId();
    await (await token.connect(demander).mintTask(demander.address, demander.address, va, ethers.id("td"), ethers.id("task"), "ipfs://t", terms)).wait();
    await t2.refuses(verifier.connect(stranger).configure(tokenAddress, tokenId, set.root, now + 100n, now + 200n), "NotTheOwner");
    await t2.refuses(verifier.connect(demander).configure(tokenAddress, tokenId, set.root, now + 200n, now + 100n), "BadDeadlines");
    await t2.refuses(verifier.connect(demander).configure(tokenAddress, tokenId, set.root, now - 1n, now + 100n), "BadDeadlines");
    await t2.refuses(verifier.connect(demander).configure(tokenAddress, tokenId, NONE, now + 100n, now + 200n), "EmptyRoot");
    await t2.refuses(verifier.connect(demander).configure(tokenAddress, tokenId, set.root, now + 100n, now + 5000n), "ShortJudgmentWindow");
    // a tender whose judge is a person is not of the path
    const judged = await token.nextId();
    await (await token.connect(demander).mintTask(demander.address, demander.address, demander.address, ethers.id("td2"), ethers.id("task2"), "ipfs://t2", terms)).wait();
    await t2.refuses(verifier.connect(demander).configure(tokenAddress, judged, set.root, now + 100n, now + 200n), "NotTheAuthority");
    // settleBy inside the reveal window: no settlement would be possible
    const early = await token.nextId();
    await (await token.connect(demander).mintTask(demander.address, demander.address, va, ethers.id("td3"), ethers.id("task3"), "ipfs://t3", { ...terms, settleBy: now + 150n })).wait();
    await t2.refuses(verifier.connect(demander).configure(tokenAddress, early, set.root, now + 100n, now + 200n), "SettleByTooEarly");
    // configured once; a delivery made first blocks it
    await (await verifier.connect(demander).configure(tokenAddress, tokenId, set.root, now + 100n, now + 200n)).wait();
    await t2.refuses(verifier.connect(demander).configure(tokenAddress, tokenId, set.root, now + 100n, now + 200n), "AlreadyConfigured");
    const cfg = await verifier.configOf(tokenAddress, tokenId);
    expect(cfg.unitSetRoot).to.equal(set.root);
    expect(cfg.configuredBy).to.equal(demander.address);
    const late = await token.nextId();
    await (await token.connect(demander).mintTask(demander.address, demander.address, va, ethers.id("td4"), ethers.id("task4"), "ipfs://t4", terms)).wait();
    await (await token.connect(demander).fundTask(late, reward, { value: reward })).wait();
    await (await token.connect(worker).submitFulfillment(late, ethers.id("c"), "ipfs://c")).wait();
    await t2.refuses(verifier.connect(demander).configure(tokenAddress, late, set.root, now + 100n, now + 200n), "DeliveriesExist");
  });

  it("settles a delivery committed before the deadline, revealed after it and equal to the reference revealed after the reveals, and records it as a whole unit (L89)", async () => {
    const tender = await profileTender(demander);
    const f = set.fixtures[0];
    const s = await commitAnswer(tender, worker, f);
    const sub = await token.submissionOf(tender.tokenId, s.submissionId);
    expect(sub.machineSettled).to.equal(true);
    expect(sub.resultHash).to.equal(s.commitment);
    // too early to reveal
    await t2.refuses(verifier.connect(worker).reveal(revealInput(tender, s)), "RevealBeforeDeadline");
    await h.setTime(tender.commitDeadline + 1n);
    const rc = await (await verifier.connect(worker).reveal(revealInput(tender, s))).wait();
    const revealed = h.eventsOf(rc, verifier, "Revealed")[0];
    expect(revealed.args.contentKey).to.equal(f.contentKey);
    expect(revealed.args.answerHash).to.equal(s.answerHash);
    expect(ethers.hexlify(revealed.args.answer)).to.equal(s.bytes);
    await t2.refuses(verifier.connect(worker).reveal(revealInput(tender, s)), "AlreadyRevealed");
    // the reference before the reveals are closed is refused, so a settlement cannot happen yet
    await t2.refuses(settle(tender, s), "RevealWindowOpen");
    await h.setTime(tender.revealDeadline + 1n);
    const src = await (await settle(tender, s)).wait();
    expect(h.eventsOf(src, verifier, "ReferenceRevealed")[0].args.referenceHash).to.equal(s.answerHash);
    expect(h.eventsOf(src, verifier, "Settled").length).to.equal(1);
    expect((await token.submissionOf(tender.tokenId, s.submissionId)).status).to.equal(1n);
    const o = await verifier.outcomeOf(tokenAddress, tender.tokenId, s.submissionId);
    expect(o.kind).to.equal(1n);
    // the demander confirms with the worker's envelope hash and the two proofs
    const crc = await (await module.connect(demander).confirm(confirmation(tender, s))).wait();
    const ev = h.eventsOf(crc, module, "InferenceConfirmed")[0];
    expect(ev.args.unit).to.equal(BigInt(v2.UNIT.WHOLE));
    expect(ev.args.ineligible).to.equal(0n);
    const r = v2.plainReceipt(await d.ledger.receipt(ev.args.receiptId));
    const st = v2.plainStatus(await d.ledger.status(ev.args.receiptId));
    expect(r.contentKey).to.equal(f.contentKey);
    expect(r.envelopeHash).to.equal(s.envelopeHash);
    expect(r.outputHash).to.equal(s.answerHash);
    expect(r.worker).to.equal(worker.address);
    expect(r.counterparty).to.equal(demander.address);
    expect(r.role).to.equal(v2.ROLE.INTELLIGENCE_PRODUCTION);
    expect(st.ineligible).to.equal(0);
    expect(st.gmuMeasured).to.equal(50n);
    expect(await d.ledger.contentKeyOwner(f.contentKey)).to.equal(ev.args.receiptId);
    // a second confirmation returns the receipt that exists
    const again = await module.connect(demander).confirm.staticCall(confirmation(tender, s));
    expect(again[0]).to.equal(ev.args.receiptId);
  });

  it("refuses a commitment made after the deadline, a copied commitment opened under another account, a key outside the set, and an empty envelope (L90)", async () => {
    const tender = await profileTender(demander, { fundTimes: 4n });
    const f = set.fixtures[1];
    const a = await commitAnswer(tender, worker, f);
    // the copier submits worker's commitment as its own
    await (await token.connect(worker2).submitFulfillment(tender.tokenId, a.commitment, "ipfs://copied")).wait();
    const copied = { ...a, submissionId: await token.submissionCountOf(tender.tokenId) };
    await h.setTime(tender.commitDeadline + 1n);
    // a delivery made after the deadline
    const late = await commitAnswer(tender, stranger, f);
    await t2.refuses(verifier.reveal(revealInput(tender, late)), "CommittedAfterDeadline");
    // the copy: the commitment binds the worker of record, which is not the copier
    await t2.refuses(verifier.reveal(revealInput(tender, copied)), "CommitmentNotOpened");
    // the wrong salt, the wrong answer
    await t2.refuses(verifier.reveal(revealInput(tender, a, { salt: commit.newSalt() })), "CommitmentNotOpened");
    await t2.refuses(verifier.reveal(revealInput(tender, a, { answer: commit.canonicalBytes({ title: "X" }).bytes })), "CommitmentNotOpened");
    // a key that is not in the tender's set: the proof of another set does not verify
    const other = acceptanceSet(spec, ["dev-004"]);
    const b = await commitAnswer({ ...tender }, worker2, other.fixtures[0]);
    await t2.refuses(verifier.reveal(revealInput(tender, b, { proofSet: other })), "CommittedAfterDeadline"); // made after the deadline too
    // an empty envelope hash
    await t2.refuses(verifier.reveal(revealInput(tender, a, { envelopeHash: NONE })), "EnvelopeRequired");
    // the rightful reveal goes through
    await (await verifier.reveal(revealInput(tender, a))).wait();
    expect((await verifier.revealOf(tokenAddress, tender.tokenId, a.submissionId)).fulfiller).to.equal(worker.address);
  });

  it("refuses a key outside the tender's set with a proof of the right shape, and refuses reveals once the window is closed (L90)", async () => {
    const other = acceptanceSet(spec, ["dev-004", "dev-005"]);
    const tender = await profileTender(demander, { root: other.root, fundTimes: 2n });
    const inSet = await commitAnswer(tender, worker, other.fixtures[0]);
    const outside = await commitAnswer(tender, worker2, set.fixtures[2]);
    await h.setTime(tender.commitDeadline + 1n);
    await t2.refuses(verifier.reveal(revealInput(tender, outside, { proofSet: set })), "NotAMember");
    await (await verifier.reveal(revealInput(tender, inSet, { proofSet: other }))).wait();
    await h.setTime(tender.revealDeadline + 1n);
    await t2.refuses(verifier.reveal(revealInput(tender, outside, { proofSet: set })), "RevealWindowClosed");
  });

  it("does not settle an answer that differs from the reference, refuses it on the record with the reference revealed, and refuses a delivery that was never revealed (L91)", async () => {
    const tender = await profileTender(demander, { fundTimes: 3n });
    const f = set.fixtures[2];
    const wrong = await commitAnswer(tender, worker, f, { ...f.reference, amount: 1 });
    const silent = await commitAnswer(tender, worker2, f);
    await h.setTime(tender.commitDeadline + 1n);
    await (await verifier.reveal(revealInput(tender, wrong))).wait();
    await t2.refuses(verifier.refuse(tokenAddress, tender.tokenId, wrong.submissionId, commit.canonicalBytes(f.reference).bytes, f.salt), "RevealWindowOpen");
    await t2.refuses(verifier.refuseUnrevealed(tokenAddress, tender.tokenId, silent.submissionId), "RevealWindowOpen"); // a silent delivery may still reveal
    await h.setTime(tender.revealDeadline + 1n);
    // the reference opens the commitment and differs: the tender does not settle
    await t2.refuses(settle(tender, wrong), "TaskToken: verification failed");
    // a reference that does not open the commitment establishes nothing either way
    await t2.refuses(settle(tender, wrong, f.reference, commit.newSalt()), "ReferenceNotOpened");
    await t2.refuses(verifier.refuse(tokenAddress, tender.tokenId, wrong.submissionId, commit.canonicalBytes(f.reference).bytes, commit.newSalt()), "ReferenceNotOpened");
    // the refusal on the record
    const rc = await (await verifier.connect(stranger).refuse(tokenAddress, tender.tokenId, wrong.submissionId, commit.canonicalBytes(f.reference).bytes, f.salt)).wait();
    expect(h.eventsOf(rc, verifier, "Refused")[0].args.reason).to.equal(1n);
    expect(h.eventsOf(rc, verifier, "ReferenceRevealed")[0].args.referenceHash).to.equal(commit.canonicalBytes(f.reference).hash);
    expect((await token.submissionOf(tender.tokenId, wrong.submissionId)).status).to.equal(2n);
    expect((await verifier.outcomeOf(tokenAddress, tender.tokenId, wrong.submissionId)).kind).to.equal(2n);
    await t2.refuses(verifier.refuse(tokenAddress, tender.tokenId, wrong.submissionId, commit.canonicalBytes(f.reference).bytes, f.salt), "AlreadyDecided");
    // nothing of it reaches the ledger
    await t2.refuses(module.connect(demander).confirm(confirmation(tender, wrong)), "NotSettled");
    // the silent delivery: no reveal came; the slot it reserved is released
    await t2.refuses(verifier.refuseUnrevealed(tokenAddress, tender.tokenId, wrong.submissionId), "AlreadyRevealed");
    const rc2 = await (await verifier.refuseUnrevealed(tokenAddress, tender.tokenId, silent.submissionId)).wait();
    expect(h.eventsOf(rc2, verifier, "Refused")[0].args.reason).to.equal(2n);
    expect((await token.submissionOf(tender.tokenId, silent.submissionId)).status).to.equal(2n);
    await t2.refuses(verifier.refuseUnrevealed(tokenAddress, tender.tokenId, silent.submissionId), "AlreadyDecided");
  });

  it("gives no receipt to a settlement by any other path: a judge's acceptance, a mismatched envelope, and the fact stays a fact (L92)", async () => {
    // a default tender: the owner judges, accepts by hand
    const tender = await profileTender(demander, { judge: demander.address });
    const f = set.fixtures[0];
    await (await token.connect(worker).submitFulfillment(tender.tokenId, ethers.id("an answer in the open"), "ipfs://open")).wait();
    const submissionId = await token.submissionCountOf(tender.tokenId);
    await (await token.connect(demander).acceptFulfillment(tender.tokenId, submissionId)).wait();
    expect((await token.submissionOf(tender.tokenId, submissionId)).status).to.equal(1n);
    const u = commit.unitProofOf(set, f.contentKey);
    const i = issuers.proofOf(demander.address);
    const c = { tokenId: tender.tokenId, submissionId, envelopeHash: ethers.id("env"), unitProof: { siblings: u.siblings, positions: u.positions }, issuerProof: { siblings: i.siblings, positions: i.positions } };
    const args = await t2.refuses(module.connect(demander).confirm(c), "NotSettledByTheProfilePath");
    expect(args[2]).to.equal(0n);
    // the fact of the settlement can still be recorded, and counts nothing
    const frc = await (await module.connect(stranger).recordFact(tender.tokenId, submissionId)).wait();
    const factId = h.eventsOf(frc, module, "InferenceFact")[0].args.factId;
    expect(await d.ledger.factRecorded(factId)).to.equal(true);
    expect(await d.ledger.contentKeyOwner(f.contentKey)).to.not.equal(0n); // taken by L89, not by this
    // a settlement by the path, confirmed with another envelope hash than the worker stated
    const t2nd = await profileTender(demander2);
    const s = await commitAnswer(t2nd, worker2, set.fixtures[1]);
    await h.setTime(t2nd.commitDeadline + 1n);
    await (await verifier.reveal(revealInput(t2nd, s))).wait();
    await h.setTime(t2nd.revealDeadline + 1n);
    await (await settle(t2nd, s)).wait();
    await t2.refuses(module.connect(demander2).confirm(confirmation(t2nd, s, { envelopeHash: ethers.id("another envelope") })), "EnvelopeNotTheWorkers");
    await t2.refuses(module.connect(stranger).confirm(confirmation(t2nd, s)), "NotDemander");
    const rc = await (await module.connect(demander2).confirm(confirmation(t2nd, s))).wait();
    expect(h.eventsOf(rc, module, "InferenceConfirmed")[0].args.ineligible).to.equal(0n);
  });

  it("counts a task unit once: a later delivery of a taken key is recorded with the receipt that took it, and earns nothing (L93)", async () => {
    const f = set.fixtures[0]; // taken in L89
    const first = await d.ledger.contentKeyOwner(f.contentKey);
    const tender = await profileTender(demander2);
    const s = await commitAnswer(tender, worker2, f);
    await h.setTime(tender.commitDeadline + 1n);
    await (await verifier.reveal(revealInput(tender, s))).wait();
    await h.setTime(tender.revealDeadline + 1n);
    await (await settle(tender, s)).wait();
    const rc = await (await module.connect(demander2).confirm(confirmation(tender, s))).wait();
    const ev = h.eventsOf(rc, module, "InferenceConfirmed")[0];
    expect(ev.args.unit).to.equal(BigInt(v2.UNIT.WHOLE));
    expect(ev.args.ineligible).to.equal(BigInt(v2.INELIGIBLE.DUPLICATE_CONTRIBUTION));
    const st = v2.plainStatus(await d.ledger.status(ev.args.receiptId));
    expect(st.duplicateOf).to.equal(first);
    expect(st.gmuMeasured).to.equal(0n);
    expect(await d.ledger.contentKeyOwner(f.contentKey)).to.equal(first);
  });

  it("states what is not a task unit: a key outside the profile's set, and a demander the version does not name (L94)", async () => {
    // a tender whose own set is not the profile's: the verifier settles it, the module finds no member
    const other = acceptanceSet(spec, ["dev-004"]);
    const tender = await profileTender(demander, { root: other.root });
    const s = await commitAnswer(tender, worker, other.fixtures[0]);
    await h.setTime(tender.commitDeadline + 1n);
    await (await verifier.reveal(revealInput(tender, s, { proofSet: other }))).wait();
    await h.setTime(tender.revealDeadline + 1n);
    await (await settle(tender, s)).wait();
    const rc = await (await module.connect(demander).confirm(confirmation(tender, s, { proofSet: other }))).wait();
    const ev = h.eventsOf(rc, module, "InferenceConfirmed")[0];
    expect(ev.args.unit).to.equal(BigInt(v2.UNIT.NOT_MEMBER));
    expect(ev.args.ineligible).to.equal(BigInt(v2.INELIGIBLE.NOT_A_TASK_UNIT));
    expect(await d.ledger.contentKeyOwner(other.fixtures[0].contentKey)).to.equal(0n);
    // a demander the version does not name, with a key of the set
    const tender2 = await profileTender(stranger);
    const s2 = await commitAnswer(tender2, worker2, set.fixtures[2]);
    await h.setTime(tender2.commitDeadline + 1n);
    await (await verifier.reveal(revealInput(tender2, s2))).wait();
    await h.setTime(tender2.revealDeadline + 1n);
    await (await settle(tender2, s2)).wait();
    const rc2 = await (await module.connect(stranger).confirm(confirmation(tender2, s2))).wait();
    const ev2 = h.eventsOf(rc2, module, "InferenceConfirmed")[0];
    expect(ev2.args.unit).to.equal(BigInt(v2.UNIT.WRONG_ISSUER));
    expect(ev2.args.ineligible).to.equal(BigInt(v2.INELIGIBLE.NOT_A_TASK_UNIT));
    expect(await d.ledger.contentKeyOwner(set.fixtures[2].contentKey)).to.equal(0n);
  });

  it("accepts a confirmation by the demander's delegate under a permit, with the same outcome and the permit's digest in the receipt (L95)", async () => {
    const [, , , , , , delegate] = await ethers.getSigners();
    const f = set.fixtures[2]; // still free after L94
    const tender = await profileTender(demander);
    const s = await commitAnswer(tender, worker, f);
    await h.setTime(tender.commitDeadline + 1n);
    await (await verifier.reveal(revealInput(tender, s))).wait();
    await h.setTime(tender.revealDeadline + 1n);
    await (await settle(tender, s)).wait();
    const p = await t2.signed(d, demander, demander.address, { delegate: delegate.address, scope: 2, nonce: 7 });
    await t2.refuses(module.connect(stranger).confirmFor(p.tuple, p.signature, confirmation(tender, s)), "NotDelegate");
    const other = await t2.signed(d, demander2, demander2.address, { delegate: delegate.address, scope: 2, nonce: 7 });
    await t2.refuses(module.connect(delegate).confirmFor(other.tuple, other.signature, confirmation(tender, s)), "NotOwnersPermit");
    const rc = await (await module.connect(delegate).confirmFor(p.tuple, p.signature, confirmation(tender, s))).wait();
    const ev = h.eventsOf(rc, module, "InferenceConfirmed")[0];
    expect(ev.args.ineligible).to.equal(0n);
    expect(ev.args.sender).to.equal(delegate.address);
    expect(ev.args.authorization).to.equal(p.digest);
    const r = v2.plainReceipt(await d.ledger.receipt(ev.args.receiptId));
    expect(r.counterparty).to.equal(demander.address);
    expect(r.sender).to.equal(delegate.address);
    expect(await d.ledger.contentKeyOwner(f.contentKey)).to.equal(ev.args.receiptId);
  });

  it("names the demander's request id in the worker's envelope: the task document taken only as the tender binds it (L102)", async () => {
    const ctx = { provider: ethers.provider };
    const a = await chain.demand(ctx, demander, { verifier, tender: token, set, fixtureId: "acc-1", bounty: reward, commitAfter: 100, revealAfter: 200 });
    const b = await chain.demand(ctx, demander, { verifier, tender: token, set, fixtureId: "acc-2", bounty: reward, commitAfter: 100, revealAfter: 200 });
    // the demander's record as a file holds it: through JSON
    const record = JSON.parse(JSON.stringify(g.jsonable({ tokenId: a.tokenId, taskDocument: a.taskDocument })));
    const doc = await chain.boundTaskDocument(token, a.tokenId, record, { contentKey: set.fixtures[0].contentKey });
    expect(doc.requestId).to.equal(a.requestId);
    expect(doc.requestId).to.not.equal(NONE);
    expect(await chain.boundTaskDocument(token, a.tokenId, record.taskDocument)).to.deep.equal(doc);
    const refused = (p) => p.then(() => "accepted", (e) => e.message);
    expect(await refused(chain.boundTaskDocument(token, a.tokenId, g.jsonable(b.taskDocument)))).to.include("is not the task hash");
    expect(await refused(chain.boundTaskDocument(token, a.tokenId, { ...record.taskDocument, requestId: ethers.id("another request") }))).to.include("is not the task hash");
    expect(await refused(chain.boundTaskDocument(token, b.tokenId, g.jsonable(b.taskDocument), { contentKey: set.fixtures[0].contentKey }))).to.include("content key");
    const { requestId, ...withoutId } = record.taskDocument;
    expect(await refused(chain.boundTaskDocument(token, a.tokenId, withoutId))).to.include("no request id");
    expect(await refused(chain.boundTaskDocument(token, a.tokenId, { schema: "something else" }))).to.include("task document");
  });

  it("audits the epoch of these receipts from the chain alone: the path re-decided for each, the unit from the proofs, and every figure the ledger's (L96)", async () => {
    const epoch = await d.policy.currentEpoch();
    await h.setTime((await d.policy.epochEnd(epoch)) + 1n);
    await (await d.ledger.openEpoch()).wait(); // a block past the end, so that the epoch can be audited
    const ctx = await a2.connect({ ledger: d.ledgerAddress, chainId: d.chainId }, ethers.provider, { tag: "latest" });
    const report = await a2.auditEpoch(ctx, epoch);
    const show = (rep) => JSON.stringify({ findings: rep.findings, undecided: rep.undecided }, (k, v) => (typeof v === "bigint" ? v.toString() : v)).slice(0, 2000);
    expect(report.ok, show(report)).to.equal(true);
    expect([report.agrees, report.complete, report.undecided], show(report)).to.deep.equal([true, true, []]);
    const inference = report.receipts.filter((it) => it.inference);
    expect(inference.length).to.be.at.least(5);
    for (const it of inference) {
      expect(it.facts).to.equal(a2.FACTS_EVIDENCE.DERIVED);
      expect(it.inference.outcome).to.equal(1);
      expect(it.inference.commitment).to.equal(a2.COMMITMENT_EVIDENCE.RECOMPUTED);
      expect(it.inference.submittedAt <= it.inference.commitDeadline).to.equal(true);
      expect(it.inference.revealedAt > it.inference.commitDeadline && it.inference.revealedAt <= it.inference.revealDeadline).to.equal(true);
      expect(it.inference.settledAt > it.inference.revealDeadline).to.equal(true);
      expect(it.inference.referenceHash).to.equal(it.inference.answerHash);
      expect(it.inference.unit.expected).to.equal(it.inference.unit.stated);
      expect(it.tender.settlement).to.equal("verified");
    }
    const units = inference.map((it) => it.receipt.unit).sort();
    expect(units).to.include(v2.UNIT.WHOLE).and.include(v2.UNIT.NOT_MEMBER).and.include(v2.UNIT.WRONG_ISSUER);
    // the unit is derived from the proofs against the version's roots, not read back: each state has its cause
    for (const it of inference) {
      const u = it.inference.unit;
      if (it.receipt.unit === v2.UNIT.WHOLE) expect([u.member, u.named]).to.deep.equal([true, true]);
      if (it.receipt.unit === v2.UNIT.NOT_MEMBER) expect(u.member).to.equal(false);
      if (it.receipt.unit === v2.UNIT.WRONG_ISSUER) expect([u.member, u.named]).to.deep.equal([true, false]);
    }
    const reasons = inference.map((it) => it.status.ineligible);
    expect(reasons).to.include(v2.INELIGIBLE.NONE).and.include(v2.INELIGIBLE.DUPLICATE_CONTRIBUTION).and.include(v2.INELIGIBLE.NOT_A_TASK_UNIT);
    // the delegated confirmation is read as one
    const delegated = inference.find((it) => it.entry.kind === a2.ENTRY.DELEGATED);
    expect(delegated.entry.permit.evidence).to.equal(a2.PERMIT_EVIDENCE.IN_TRANSACTION);
  });
});
