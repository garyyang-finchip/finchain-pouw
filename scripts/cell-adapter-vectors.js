// Generate the test vectors of the cell adapter specification (specs/cell-adapter/1/vectors.json):
// every value an adapter on another machine must reproduce from the inputs given, computed by this
// client's own code from the development fixtures and fixed stand-in values. Deterministic: the
// same inputs give the same file, and test/cell-adapter.test.js fails when the committed file is
// not what this script writes.
//   node scripts/cell-adapter-vectors.js            writes specs/cell-adapter/1/vectors.json
//   node scripts/cell-adapter-vectors.js --check    exits 1 when the committed file differs
"use strict";
const fs = require("fs");
const path = require("path");
const { ethers } = require("ethers");
const { canonicalize, sha256 } = require("../client/lib/canonical");
const task = require("../client/lib/inference/task");
const commit = require("../client/lib/inference/commit");
const chain = require("../client/lib/inference/chain");
const taskUri = require("../client/lib/inference/task-uri");
const envelope = require("../client/lib/inference/envelope");
const measure = require("../client/lib/inference/measure");
const { evaluate } = require("../client/lib/inference/evaluate");
const cellCheck = require("../client/lib/inference/cell-check");

const root = path.join(__dirname, "..");
const OUT = path.join(root, "specs", "cell-adapter", "1", "vectors.json");
const SPEC_VERSION = 1;

// the fixed stand-in values of the vectors: a test chain, addresses that are nobody's, salts that
// are not random. None of them is a key; nothing here signs or sends.
const CHAIN_ID = 31337n;
const LEDGER = "0x1000000000000000000000000000000000000001";
const TENDER = "0x1000000000000000000000000000000000000002";
const VERIFIER = "0x1000000000000000000000000000000000000003";
const DEMANDER = "0x2000000000000000000000000000000000000001";
const WORKER = "0x3000000000000000000000000000000000000001";
const TOKEN_ID = 7n;
const SUBMISSION_ID = 1n;
const REQUEST_SALT = "0x" + "11".repeat(32);
const COMMIT_SALT = "0x" + "22".repeat(32);

function main() {
  const spec = task.loadSpec();
  // the development set, loaded as the demander loads it (every identity computed), then committed
  const devFile = path.join(task.SPEC_DIR, "fixtures-dev.json");
  const set = task.loadFixtureSet(devFile, spec);
  const published = chain.publishedSet(set);
  const publishedText = canonicalize(published);
  const fixture = set.fixtures.find((f) => f.id === "dev-001");
  const requestId = chain.requestIdOf(DEMANDER, spec, fixture.contentKey, REQUEST_SALT);
  const td = chain.taskDocument(spec, fixture.document, requestId, { set, fixtureId: fixture.id });
  const payload = taskUri.build({ taskDocument: td.document, set, fixtureId: fixture.id, setUrl: "https://example.invalid/pouw/sets/dev.json", setSha256: sha256(publishedText) });
  const payloadCanonical = taskUri.canonical(payload);
  const dataUri = taskUri.toDataUri(payload, { cap: 1 << 20 });
  // the worker's side: the canonical answer, its hash, the commitment
  const answer = fixture.reference;
  const canonical = commit.canonicalBytes(answer);
  const c = commit.commitment({ chainId: CHAIN_ID, taskContract: TENDER, tokenId: TOKEN_ID, contentKey: fixture.contentKey, worker: WORKER, answerHash: canonical.hash, salt: COMMIT_SALT });
  const proof = commit.unitProofOf(set, fixture.contentKey);
  // the reveal's input, as the verifier takes it
  const reveal = { taskContract: TENDER, tokenId: TOKEN_ID.toString(), submissionId: SUBMISSION_ID.toString(), contentKey: fixture.contentKey, referenceCommitment: fixture.commitment, siblings: proof.siblings, positions: proof.positions.toString(), answer: ethers.hexlify(ethers.toUtf8Bytes(canonical.text)), salt: COMMIT_SALT };
  // the envelope of a stand-in delivery with fixed times
  const rule = measure.loadRule();
  const evaluation = evaluate(spec, { delivered: canonical.text, document: fixture.document, reference: null });
  const input = measure.inputSerialization(spec, fixture.document);
  const usage = measure.usage(rule, measure.standInCounter, { inputText: input.text, canonicalText: evaluation.canonical });
  const env = envelope.build({
    chainId: CHAIN_ID, ledger: LEDGER, rule, spec, requestId, input,
    tender: { contract: TENDER, tokenId: TOKEN_ID, submissionId: SUBMISSION_ID }, worker: WORKER, demander: DEMANDER, operators: { worker: 1, demander: 3 },
    document: fixture.document, supply: { form: "stand-in", provider: { class: "none" }, facts: [{ what: "a deterministic stand-in produced the output; no model ran", status: "declared" }] },
    usage, delivered: canonical.text, evaluation, requestedAt: "2026-12-14T00:00:00.000Z", deliveredAt: "2026-12-14T00:00:01.000Z",
    settlementPath: chain.SETTLEMENT_PATH, funding: { modelServiceFundedBy: "nobody: a stand-in", route: "none" },
    payment: { bounty: { asset: "native", amount: ethers.parseEther("0.002").toString(), payer: DEMANDER, recipient: WORKER, state: "unpaid" }, modelCost: null, gas: null },
    availability: { access: "public", kept: { where: "the worker's record", until: "unspecified" } },
  });
  reveal.envelopeHash = env.envelopeHash;
  const vectors = {
    schema: "finchain-pouw.cell-adapter-vectors/1",
    specification: `cell-adapter/${SPEC_VERSION}`,
    profile: { name: chain.PROFILE, version: 1, instructionHash: spec.instructionHash, schemaHash: spec.schemaHash, outputLimitBytes: spec.outputLimitBytes, commitDomain: commit.COMMIT_DOMAIN, taskClass: task.TASK_CLASS },
    inputs: {
      chainId: CHAIN_ID.toString(), ledger: LEDGER, tenderContract: TENDER, verifier: VERIFIER, demander: DEMANDER, worker: WORKER,
      tokenId: TOKEN_ID.toString(), submissionId: SUBMISSION_ID.toString(), requestSalt: REQUEST_SALT, commitSalt: COMMIT_SALT,
      fixtureSet: { file: "specs/g1.inference/1/fixtures-dev.json", sha256: sha256(fs.readFileSync(devFile)) }, fixtureId: fixture.id,
    },
    set: { root: set.root, leaves: set.fixtures.map((f) => ({ id: f.id, contentKey: f.contentKey, referenceCommitment: f.commitment, leaf: task.leafOf(f.contentKey, f.commitment) })), publishedSha256: sha256(publishedText) },
    fixture: { id: fixture.id, document: fixture.document, normalizedDocumentHash: task.keccak(task.normalizeText(fixture.document)), contentKey: fixture.contentKey, referenceCommitment: fixture.commitment, proof: { siblings: proof.siblings, positions: proof.positions.toString() } },
    taskDocument: { document: td.document, canonical: canonicalize(td.document), taskHash: td.taskHash, tdHash: td.tdHash, requestId },
    taskUri: { payload, canonical: payloadCanonical.text, hash: payloadCanonical.hash, bytes: payloadCanonical.bytes, dataUri, dataUriBytes: dataUri.length },
    answer: { value: answer, canonical: canonical.text, hash: canonical.hash, bytes: canonical.bytes },
    commitment: { value: c, encoding: "keccak256(abi.encode(COMMIT_DOMAIN, chainId, taskContract, tokenId, contentKey, worker, answerHash, salt))" },
    reveal,
    envelope: { document: env, hash: env.envelopeHash },
    selectors: { submitFulfillment: cellCheck.SUBMIT_SELECTOR, reveal: cellCheck.REVEAL_SELECTOR, accountVersionRequired: cellCheck.ACCOUNT_VERSION_REQUIRED.toString() },
  };
  const text = JSON.stringify(vectors, (k, v) => (typeof v === "bigint" ? v.toString() : v), 2) + "\n";
  if (process.argv.includes("--check")) {
    const committed = fs.existsSync(OUT) ? fs.readFileSync(OUT, "utf8") : null;
    if (committed !== text) { console.error(`${path.relative(root, OUT)} is not what this script writes`); process.exitCode = 1; return; }
    console.log(`${path.relative(root, OUT)}: as generated`);
    return;
  }
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, text);
  console.log(`wrote ${path.relative(root, OUT)} (${text.length} bytes): root ${set.root}, task hash ${td.taskHash}, commitment ${c}, envelope hash ${env.envelopeHash}`);
}

main();
