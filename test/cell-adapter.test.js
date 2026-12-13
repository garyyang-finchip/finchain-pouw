// The cell adapter specification (specs/cell-adapter/1; M6-1, docs/m6-ai-node.md 5.2): its
// vectors regenerate from the client's code, its fragments are the client's ABIs, a task payload
// round-trips through a tender's URI and is checked against the chain, a commitment made by a
// contract account under the specification's encoding opens on the verifier, the readiness check
// reads what the specification lists, and an envelope served elsewhere is taken by its hash
// alone. Rows L120 to L123 of docs/acceptance-matrix.md.
"use strict";
const { expect } = require("chai");
const { ethers } = require("hardhat");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const h = require("./helpers");
const t2 = require("./v2.helpers");
const v2 = require("../client/lib/ledger2");
const a2 = require("../client/lib/audit2");
const { canonicalize, sha256 } = require("../client/lib/canonical");
const jsonschema = require("../client/lib/jsonschema");
const task = require("../client/lib/inference/task");
const commit = require("../client/lib/inference/commit");
const chain = require("../client/lib/inference/chain");
const taskUri = require("../client/lib/inference/task-uri");
const envelope = require("../client/lib/inference/envelope");
const cellCheck = require("../client/lib/inference/cell-check");

const ROOT = path.join(__dirname, "..");
const SPEC = path.join(ROOT, "specs", "cell-adapter", "1");
const PROFILE = "g1.inference";
const ZERO = ethers.ZeroAddress;
const reward = ethers.parseEther("0.002");
const readJson = (f) => JSON.parse(fs.readFileSync(f, "utf8"));

/// An acceptance set from the development documents with fresh salts, as v2.inference.test.js makes one.
function acceptanceSet(spec, ids) {
  const dev = readJson(path.join(task.SPEC_DIR, "fixtures-dev.json"));
  const fixtures = dev.fixtures.filter((f) => ids.includes(f.id)).map((f, i) => ({ id: `acc-${i + 1}`, document: f.document, reference: f.reference, salt: ethers.hexlify(ethers.randomBytes(32)) }));
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "pouw-set-")), "set.json");
  fs.writeFileSync(file, JSON.stringify({ schema: "finchain-pouw.fixture-set/1", name: "cell adapter test set", profile: PROFILE, profileVersion: 1, taskClass: task.TASK_CLASS, kind: "acceptance", fixtures }));
  return task.loadFixtureSet(file, spec);
}

/// Expects the promise to be rejected with a message that includes `text`.
async function rejects(promise, text) {
  let error = null;
  try { await promise; } catch (e) { error = e; }
  if (!error) throw new Error(`expected a rejection mentioning ${JSON.stringify(text)}, but the call went through`);
  if (!String(error.message).includes(text)) throw new Error(`expected a rejection mentioning ${JSON.stringify(text)}, got ${error.message}`);
}

/// A fetch stand-in: the documents a server would hold, by URL; a URL not held answers 404.
const fakeFetch = (docs) => async (url, opts) => {
  expect(opts.redirect).to.equal("error");
  const body = docs[url];
  return body === undefined ? { ok: false, status: 404, text: async () => "" } : { ok: true, status: 200, text: async () => body };
};

describe("The cell adapter specification (specs/cell-adapter/1)", function () {
  this.timeout(180000);

  it("regenerates its vectors from the client's code, validates the vectors' payload against its schema, and carries fragments of the client's own ABIs (L120)", () => {
    // the committed vectors are what the generator writes now
    const out = execFileSync(process.execPath, [path.join(ROOT, "scripts", "cell-adapter-vectors.js"), "--check"], { encoding: "utf8" });
    expect(out).to.include("as generated");
    const v = readJson(path.join(SPEC, "vectors.json"));
    expect(v.schema).to.equal("finchain-pouw.cell-adapter-vectors/1");
    expect(v.inputs.fixtureSet.sha256).to.equal(sha256(fs.readFileSync(path.join(task.SPEC_DIR, "fixtures-dev.json"))));
    // the payload validates; the schema enforces every keyword it uses
    const schema = jsonschema.compile(readJson(path.join(SPEC, "task-uri.schema.json")), "task-uri");
    expect(jsonschema.violations(schema, v.taskUri.payload)).to.deep.equal([]);
    const bad = JSON.parse(JSON.stringify(v.taskUri.payload)); bad.fixture.proof.positions = 0; bad.extra = 1;
    expect(jsonschema.violations(schema, bad).length).to.equal(2);
    // the vectors' own identities recompute: the commitment, the leaf, the proof, the envelope hash
    const vc = commit.commitment({ chainId: BigInt(v.inputs.chainId), taskContract: v.inputs.tenderContract, tokenId: BigInt(v.inputs.tokenId), contentKey: v.fixture.contentKey, worker: v.inputs.worker, answerHash: v.answer.hash, salt: v.inputs.commitSalt });
    expect(vc).to.equal(v.commitment.value);
    expect(commit.verify(v.set.root, task.leafOf(v.fixture.contentKey, v.fixture.referenceCommitment), v.fixture.proof.siblings, BigInt(v.fixture.proof.positions))).to.equal(true);
    expect(task.keccak(canonicalize(v.taskDocument.document))).to.equal(v.taskDocument.taskHash);
    expect(envelope.envelopeHash(v.envelope.document)).to.equal(v.envelope.hash);
    expect(envelope.checkEnvelope(v.envelope.document)).to.deep.equal([]);
    expect(taskUri.fromDataUri(v.taskUri.dataUri)).to.deep.equal(v.taskUri.payload);
    expect(taskUri.verify(v.taskUri.payload, { spec: task.loadSpec(), taskHash: v.taskDocument.taskHash, unitSetRoot: v.set.root })).to.deep.equal([]);
    // the selectors are the ones the account must allow
    expect(v.selectors.submitFulfillment).to.equal(ethers.id("submitFulfillment(uint256,bytes32,string)").slice(0, 10));
    expect(v.selectors.reveal).to.equal(new ethers.Interface(readJson(path.join(ROOT, "client", "abi", "InferenceVerifierV1.json")).abi ?? readJson(path.join(ROOT, "client", "abi", "InferenceVerifierV1.json"))).getFunction("reveal").selector);
    // every fragment entry is an entry of the client's ABI it names, unchanged
    const full = (name) => { const a = readJson(path.join(ROOT, "client", "abi", `${name}.json`)); return Array.isArray(a) ? a : a.abi; };
    const key = (f) => JSON.stringify({ type: f.type, name: f.name, inputs: (f.inputs ?? []).map((i) => [i.type, i.components ? i.components.map((c) => c.type) : null]), outputs: (f.outputs ?? []).map((o) => o.type) });
    for (const [file, source] of [["InferenceVerifierV1.json", "InferenceVerifierV1"], ["InferenceModuleV1.json", "InferenceModuleV1"], ["GenesisPolicyV2.json", "GenesisPolicyV2"], ["GenesisLedgerV2.json", "GenesisLedgerV2"]]) {
      const frag = readJson(path.join(SPEC, "abi", file));
      expect(frag.schema).to.equal("finchain-pouw.abi-fragment/1");
      const keys = new Set(full(source).map(key));
      for (const f of frag.abi) expect(keys.has(key(f)), `${file}: ${f.name}`).to.equal(true);
    }
    const tenderKeys = new Set(JSON.parse(new ethers.Interface(require("../client/lib/tender2").ABI).formatJson()).map(key));
    for (const f of readJson(path.join(SPEC, "abi", "TaskToken8414.json")).abi) expect(tenderKeys.has(key(f)), `tender: ${f.name}`).to.equal(true);
    expect(readJson(path.join(SPEC, "abi", "FogaCellAccount.views.json")).abi.map((f) => f.name).sort()).to.deep.equal(["ACCOUNT_VERSION", "guardian", "operator", "operatorAllowed", "operatorDailyValueCap", "operatorValidUntil", "owner"]);
  });

  describe("on a development network", () => {
    let d, verifier, module, guard, spec, set, demander, operatorKey, ownerKey, stranger, chainId, token, tokenAddress, ctx, cell;
    const revealed = {};
    before(async () => {
      [, demander, ownerKey, operatorKey, stranger] = await ethers.getSigners();
      d = await t2.deploy({ admit: [demander], params: { maxSubsidizedPerDemander: 10, maxSubsidizedPerPair: 10 }, start: false });
      token = d.taskToken; tokenAddress = await token.getAddress(); chainId = d.chainId;
      verifier = await (await ethers.getContractFactory("InferenceVerifierV1")).deploy();
      module = await (await ethers.getContractFactory("InferenceModuleV1")).deploy(d.ledgerAddress, await d.policy.getAddress(), tokenAddress, await verifier.getAddress(), PROFILE);
      guard = await (await ethers.getContractFactory("FogaCellGuard")).deploy();
      spec = task.loadSpec();
      set = acceptanceSet(spec, ["dev-001", "dev-002", "dev-003"]);
      const issuers = commit.issuerSet([demander.address]);
      await d.policy.registerProfile(d.spec(PROFILE, 1, await module.getAddress(), 50, 500, 0, { role: v2.ROLE.INTELLIGENCE_PRODUCTION, countsUnits: true, unitSetRoot: set.root, issuerSetRoot: issuers.root }));
      // the cell: a stand-in account with the revision-3 views, its operator key, funded
      cell = await (await ethers.getContractFactory("MockFogaCellAccount")).deploy(ownerKey.address, operatorKey.address, stranger.address);
      await (await ownerKey.sendTransaction({ to: cell.target, value: ethers.parseEther("0.01") })).wait();
      await h.setTime(d.genesisTime);
      const manifest = { name: "cell-adapter-test", environment: "test", labels: ["local"], chainId: Number(chainId), ledger: d.ledgerAddress, contracts: { GenesisPolicyV2: await d.policy.getAddress(), GenesisLedgerV2: d.ledgerAddress, TenderAdapter8414V2: await d.adapter.getAddress(), FogaCellGuard: guard.target, InferenceVerifierV1: verifier.target, InferenceModuleV1: module.target }, external: { taskToken8414: { address: tokenAddress } }, profiles: { [PROFILE]: { version: 1, issuers: [demander.address] } } };
      ctx = await a2.connect({ ledger: d.ledgerAddress, chainId: d.chainId }, ethers.provider, { tag: "latest" });
      ctx.manifest = manifest; ctx.v2 = true; ctx.deployment = manifest;
    });
    const inf = () => chain.contractsOf(ctx);
    const tenderWith = (signer) => ({ ...inf(), tender: inf().tender.connect(signer) });

    it("carries the task payload in the tender's URI, reads it back checked against the chain, and finds every tampering (L121)", async () => {
      const r = await chain.demand({ ...ctx, provider: ethers.provider }, demander, { ...tenderWith(demander), set, fixtureId: "acc-2", bounty: reward, commitAfter: 100, revealAfter: 200, publish: { mode: "data", setSha256: sha256(canonicalize(chain.publishedSet(set))), setUrl: "https://example.invalid/sets/test.json" } });
      expect(r.taskURIKind).to.equal("data");
      expect(r.taskURI.startsWith(taskUri.DATA_PREFIX)).to.equal(true);
      expect(r.payload.fixture.id).to.equal("acc-2");
      // read as a worker elsewhere reads it: the chain's URI, decoded and checked
      const t = await chain.readTask(ctx, { ...inf(), tokenId: r.tokenId });
      expect(t.findings).to.deep.equal([]);
      expect(t.verifierIsAuthority).to.equal(true);
      expect(t.payload).to.deep.equal(r.payload);
      expect(t.taskHash).to.equal(r.taskHash);
      // the payload validates against the published schema
      const schema = jsonschema.compile(readJson(path.join(SPEC, "task-uri.schema.json")), "task-uri");
      expect(jsonschema.violations(schema, t.payload)).to.deep.equal([]);
      // every tampering is a finding: the document, the proof, the task document, the root
      const spoil = (f) => { const p = JSON.parse(JSON.stringify(r.payload)); f(p); return taskUri.verify(p, { spec, taskHash: r.taskHash, unitSetRoot: set.root }).map((x) => x.what); };
      expect(spoil((p) => { p.fixture.document += " and more"; })).to.include("fixture.document content key");
      expect(spoil((p) => { p.fixture.proof.siblings[0] = ethers.ZeroHash; })).to.include("fixture.proof");
      expect(spoil((p) => { p.fixture.proof.positions = String(BigInt(p.fixture.proof.positions) ^ 1n); })).to.include("fixture.proof");
      expect(spoil((p) => { p.taskDocument.requestId = ethers.ZeroHash; })).to.include("taskDocument hash");
      expect(spoil((p) => { p.publishedSet.root = ethers.id("other"); })).to.include("publishedSet.root");
      const withProof = taskUri.build({ taskDocument: r.taskDocument, set, fixtureId: "acc-2" });
      expect(taskUri.verify(withProof, { spec, taskHash: r.taskHash, unitSetRoot: ethers.id("another root") }).map((x) => x.what)).to.include("fixture.proof");
      // a data URI whose base64 is not canonical is refused; a label carries nothing
      expect(() => taskUri.fromDataUri(r.taskURI + "=")).to.throw("not canonical");
      expect(await taskUri.payloadOf("finchain-pouw:g1.inference/1/acc-2")).to.deep.equal({ kind: "other", payload: null });
      // a payload over the cap is served, not stored; served, it is fetched from HTTPS only
      expect(() => taskUri.toDataUri(r.payload, { cap: 100 })).to.throw("over the cap");
      const served = await chain.demand({ ...ctx, provider: ethers.provider }, demander, { ...tenderWith(demander), set, fixtureId: "acc-3", bounty: reward, commitAfter: 100, revealAfter: 200, publish: { mode: "https", base: "https://demander.invalid/pouw/" } });
      expect(served.taskURI).to.equal(`https://demander.invalid/pouw/${served.tokenId}.json`);
      const docs = { [served.taskURI]: taskUri.canonical(served.payload).text };
      const got = await chain.readTask(ctx, { ...inf(), tokenId: served.tokenId, fetchImpl: fakeFetch(docs) });
      expect(got.findings).to.deep.equal([]);
      expect(got.payload).to.deep.equal(served.payload);
      const missing = await chain.readTask(ctx, { ...inf(), tokenId: served.tokenId, fetchImpl: fakeFetch({}) });
      expect(missing.findings.map((f) => f.what)).to.deep.equal(["payload"]);
      await rejects(taskUri.fetchPayload("http://demander.invalid/x.json", { fetchImpl: fakeFetch(docs) }), "HTTPS");
      // a served payload of another tender is found by the task hash
      const swapped = await chain.readTask(ctx, { ...inf(), tokenId: served.tokenId, fetchImpl: fakeFetch({ [served.taskURI]: taskUri.canonical(r.payload).text }) });
      expect(swapped.findings.map((f) => f.what)).to.include("taskDocument hash");
      // --publish and --task-uri together are refused; an https base without the trailing slash is refused
      await rejects(chain.demand({ ...ctx, provider: ethers.provider }, demander, { ...tenderWith(demander), set, fixtureId: "acc-1", bounty: reward, commitAfter: 100, revealAfter: 200, taskURI: "x", publish: { mode: "data" } }), "one or the other");
      await rejects(chain.demand({ ...ctx, provider: ethers.provider }, demander, { ...tenderWith(demander), set, fixtureId: "acc-1", bounty: reward, commitAfter: 100, revealAfter: 200, publish: { mode: "https", base: "https://demander.invalid/pouw" } }), "ending in /");
    });

    it("reads a cell account's readiness as the specification lists it, and a commitment the account makes under the specification's encoding opens on the verifier (L122)", async () => {
      const check = () => cellCheck.cellCheck(ctx, { account: cell.target });
      // nothing set yet: every read the policy and the account must answer is a finding
      let r = await check();
      expect(r.ready).to.equal(false);
      expect(r.findings.map((f) => f.what)).to.deep.equal(["policy admission", "policy operator", "guard binding", "account.operatorAllowed(submitFulfillment on the tender contract)", "account.operatorAllowed(reveal on the verifier)"]);
      expect(r.accountViews.ACCOUNT_VERSION).to.equal(3n);
      expect(r.accountViews.operator).to.equal(operatorKey.address);
      // the steward admits and declares; the owner binds the pairs; the guard is bound. A change of
      // the policy is scheduled for the next epoch: the check reads nothing of it until then
      await (await d.policy.setAdmission(cell.target, true)).wait();
      await (await d.policy.declareOperator(cell.target, 1)).wait();
      await (await d.policy.bindGuard(cell.target, guard.target)).wait();
      await (await cell.setOperatorAllowed(tokenAddress, cellCheck.SUBMIT_SELECTOR, true)).wait();
      expect((await check()).findings.map((f) => f.what)).to.deep.equal(["policy admission", "policy operator", "guard binding", "account.operatorAllowed(reveal on the verifier)"]);
      await h.setTime(d.genesisTime + d.duration);
      r = await check();
      expect(r.findings.map((f) => f.what)).to.deep.equal(["account.operatorAllowed(reveal on the verifier)"]);
      await (await cell.setOperatorAllowed(verifier.target, cellCheck.REVEAL_SELECTOR, true)).wait();
      r = await check();
      expect(r.ready, JSON.stringify(r.findings)).to.equal(true);
      expect(r.operator).to.equal(1);
      expect(r.guard).to.equal(guard.target);
      expect(r.profile.module).to.equal(module.target);
      expect(r.operatorAllowed["reveal on the verifier"].allowed).to.equal(true);
      // an expired operator, another revision, an unfunded account, no code: each one finding
      await (await cell.setOperatorValidUntil(1n)).wait();
      expect((await check()).findings.map((f) => f.what)).to.deep.equal(["account.operatorValidUntil"]);
      await (await cell.setOperatorValidUntil(0n)).wait();
      await (await cell.setRevision(2n)).wait();
      expect((await check()).findings.map((f) => f.what)).to.deep.equal(["account.ACCOUNT_VERSION"]);
      await (await cell.setRevision(3n)).wait();
      expect((await cellCheck.cellCheck(ctx, { account: cell.target, minBalanceWei: ethers.parseEther("1") })).findings.map((f) => f.what)).to.deep.equal(["account balance"]);
      const nobody = await cellCheck.cellCheck(ctx, { account: stranger.address });
      expect(nobody.hasCode).to.equal(false);
      expect(nobody.findings[0].what).to.equal("account code");
      expect(nobody.findings.some((f) => f.what === "account.ACCOUNT_VERSION")).to.equal(true);
      // the flow through the account: the operator key sends, the account is the fulfiller
      const dm = await chain.demand({ ...ctx, provider: ethers.provider }, demander, { ...tenderWith(demander), set, fixtureId: "acc-1", bounty: reward, commitAfter: 100, revealAfter: 300, publish: { mode: "data" } });
      const read = await chain.readTask(ctx, { ...inf(), tokenId: dm.tokenId });
      expect(read.findings).to.deep.equal([]);
      const fixture = set.fixtures.find((f) => f.id === "acc-1");
      const { hash: answerHash, text: answerText } = commit.canonicalBytes(fixture.reference);
      const salt = commit.newSalt();
      const c = commit.commitment({ chainId, taskContract: tokenAddress, tokenId: dm.tokenId, contentKey: fixture.contentKey, worker: cell.target, answerHash, salt });
      const tenderIface = new ethers.Interface(require("../client/lib/tender2").ABI);
      const data = tenderIface.encodeFunctionData("submitFulfillment", [dm.tokenId, c, "finchain-pouw:commitment"]);
      // a stranger's key cannot make the account send; the operator's can, under the allowed pair only
      await t2.refuses(cell.connect(stranger).execute(tokenAddress, 0, data), "not the owner or the operator");
      await t2.refuses(cell.connect(operatorKey).execute(verifier.target, 0, data), "operator not allowed");
      await (await cell.connect(operatorKey).execute(tokenAddress, 0, data)).wait();
      const submissionId = await token.submissionCountOf(dm.tokenId);
      expect((await token.submissionOf(dm.tokenId, submissionId)).fulfiller).to.equal(cell.target);
      // the envelope of the delivery, built as the vectors build it, served by hash
      const v = readJson(path.join(SPEC, "vectors.json"));
      const env = { ...v.envelope.document }; delete env.envelopeHash;
      env.work = { ...env.work, worker: cell.target, tender: { contract: tokenAddress, tokenId: String(dm.tokenId), submissionId: String(submissionId) } };
      const envelopeHash = envelope.envelopeHash(env);
      const p = commit.unitProofOf(set, fixture.contentKey);
      const revealData = verifier.interface.encodeFunctionData("reveal", [{ taskContract: tokenAddress, tokenId: dm.tokenId, submissionId, contentKey: fixture.contentKey, referenceCommitment: fixture.commitment, siblings: p.siblings, positions: p.positions, answer: ethers.toUtf8Bytes(answerText), salt, envelopeHash }]);
      // before the commit deadline the verifier refuses; after it the account's reveal opens the commitment
      await t2.refuses(cell.connect(operatorKey).execute(verifier.target, 0, revealData), "RevealBeforeDeadline");
      await h.setTime(dm.commitDeadline + 1n);
      await (await cell.connect(operatorKey).execute(verifier.target, 0, revealData)).wait();
      const rev = await verifier.revealOf(tokenAddress, dm.tokenId, submissionId);
      Object.assign(revealed, { tokenId: dm.tokenId, submissionId });
      expect(rev.fulfiller).to.equal(cell.target);
      expect(rev.envelopeHash).to.equal(envelopeHash);
      expect(rev.answerHash).to.equal(answerHash);
      // the same commitment under the operator's own address would not have opened: the worker is the account
      expect(commit.commitment({ chainId, taskContract: tokenAddress, tokenId: dm.tokenId, contentKey: fixture.contentKey, worker: operatorKey.address, answerHash, salt })).to.not.equal(c);
      // after the reveal deadline anyone with the set decides, and the bounty is paid to the account
      const before = await ethers.provider.getBalance(cell.target);
      await h.setTime(dm.revealDeadline + 1n);
      const decided = await chain.decide({ ...ctx, provider: ethers.provider }, stranger, { ...tenderWith(stranger), tokenId: dm.tokenId, submissionId, reference: fixture.reference, salt: fixture.salt });
      expect(decided.outcome).to.equal("settled");
      expect((await ethers.provider.getBalance(cell.target)) - before).to.equal(reward);
      expect(await token.creditOf(dm.tokenId, cell.target)).to.equal(0n);
    });

    it("takes a served envelope by its hash alone: fetched from HTTPS, checked against itself, and refused unless its hash is the one revealed (L123)", async () => {
      const v = readJson(path.join(SPEC, "vectors.json"));
      const env = v.envelope.document;
      const url = `https://cell.invalid/documents/pouw/${v.inputs.chainId}/${v.inputs.tokenId}-${v.inputs.submissionId}.json`;
      const docs = { [url]: canonicalize(env), "https://cell.invalid/other.json": JSON.stringify({ schema: "something-else" }), "https://cell.invalid/broken.json": "{" };
      const got = await envelope.fetchEnvelope(url, { fetchImpl: fakeFetch(docs) });
      expect(got.envelopeHash).to.equal(v.envelope.hash);
      expect(envelope.checkEnvelope(got)).to.deep.equal([]);
      await rejects(envelope.fetchEnvelope("https://cell.invalid/other.json", { fetchImpl: fakeFetch(docs) }), "not a finchain-pouw.envelope/2");
      await rejects(envelope.fetchEnvelope("https://cell.invalid/broken.json", { fetchImpl: fakeFetch(docs) }), "not JSON");
      await rejects(envelope.fetchEnvelope("https://cell.invalid/missing.json", { fetchImpl: fakeFetch(docs) }), "HTTP 404");
      await rejects(envelope.fetchEnvelope("http://cell.invalid/x.json", { fetchImpl: fakeFetch(docs) }), "HTTPS");
      await rejects(envelope.fetchEnvelope(url, { fetchImpl: fakeFetch(docs), maxBytes: 100 }), "over 100 bytes");
      // a served envelope whose stated hash is not its own is found by checkEnvelope; one whose
      // hash is its own but not the revealed one is the confirm step's refusal (cli.js): the
      // reveal of L122 holds another hash than the vectors' envelope
      const forged = { ...env, envelopeHash: ethers.id("forged") };
      expect(envelope.checkEnvelope(forged).map((f) => f.what)).to.include("envelopeHash");
      const rev = await verifier.revealOf(tokenAddress, revealed.tokenId, revealed.submissionId);
      expect(rev.revealedAt).to.not.equal(0n);
      expect(rev.envelopeHash).to.not.equal(env.envelopeHash);
    });
  });
});
