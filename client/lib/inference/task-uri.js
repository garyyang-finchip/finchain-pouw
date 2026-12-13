// The task-URI payload of the g1.inference profile (specs/cell-adapter/1, M6; docs/m6-ai-node.md 4.4):
// what a worker on another machine needs to take a tender - the task document the tender binds,
// the fixture's input document, the fixture's reference commitment with its membership proof, and
// where the whole published set is - carried in the tender's `taskURI` as a data URI or served over
// HTTPS. Every part is checked against the chain, never against the carrier: the task document by
// the tender's task hash, the input by the content key, the proof by the root the verifier holds,
// the specification by the hashes the module supports. Nothing here sends.
"use strict";

const { ethers } = require("ethers");
const { canonicalize } = require("../canonical");
const task = require("./task");
const commit = require("./commit");

const SCHEMA = "finchain-pouw.task-uri/1";
const DATA_PREFIX = "data:application/json;base64,";
/// The data URI is stored on chain, so its size is a cost of every batch the sequencer posts: the
/// default cap keeps a payload to a few fixtures' worth of text; above it, serve the payload.
const DEFAULT_DATA_CAP = 8192;
const TASK_DOCUMENT_SCHEMA = "finchain-pouw.task-document/1";
const SET_SCHEMA = "finchain-pouw.fixture-set/1";

const isHash = (s) => typeof s === "string" && /^0x[0-9a-f]{64}$/.test(s);

/// The payload of one tender: the task document, the fixture with its document, its commitment and
/// its proof in the set, and the set's name, root and SHA-256 (with its URL when it is served).
function build({ taskDocument, set, fixtureId, setUrl = null, setSha256 = null }) {
  if (!taskDocument || taskDocument.schema !== TASK_DOCUMENT_SCHEMA) throw new Error(`the task document is a ${TASK_DOCUMENT_SCHEMA}`);
  const f = set.fixtures.find((x) => x.id === fixtureId);
  if (!f) throw new Error(`no fixture ${fixtureId} in the set`);
  if (taskDocument.contentKey.toLowerCase() !== f.contentKey.toLowerCase()) throw new Error(`the task document's content key ${taskDocument.contentKey} is not the fixture's ${f.contentKey}`);
  const p = commit.unitProofOf(set, f.contentKey);
  if (p.root.toLowerCase() !== set.root.toLowerCase()) throw new Error("the proof's root is not the set's");
  return {
    schema: SCHEMA,
    taskDocument,
    fixture: { id: f.id, document: f.document, contentKey: f.contentKey, referenceCommitment: f.commitment, proof: { siblings: p.siblings, positions: p.positions.toString() } },
    publishedSet: { name: set.name ?? null, root: set.root, sha256: setSha256, url: setUrl },
  };
}

/// The canonical text of a payload, and its hash.
function canonical(payload) {
  const text = canonicalize(payload);
  return { text, hash: task.keccak(text), bytes: Buffer.byteLength(text, "utf8") };
}

/// The payload as a data URI: base64 of its canonical text. Refused above the cap: a payload that
/// large is served, not stored on chain.
function toDataUri(payload, { cap = DEFAULT_DATA_CAP } = {}) {
  const c = canonical(payload);
  const uri = DATA_PREFIX + Buffer.from(c.text, "utf8").toString("base64");
  if (uri.length > cap) throw new Error(`the data URI is ${uri.length} bytes, over the cap of ${cap}: serve the payload over HTTPS (--publish <base URL>) instead`);
  return uri;
}

/// What a URI is: a data URI of this payload, an HTTPS URL, or something else (a label such as
/// `finchain-pouw:g1.inference/1/acc-1`, which carries nothing).
function kindOf(uri) {
  if (typeof uri !== "string") return "none";
  if (uri.startsWith(DATA_PREFIX)) return "data";
  if (/^https:\/\//i.test(uri)) return "https";
  return "other";
}

/// Decode a data URI into its payload. The base64 is strict: a text that re-encodes differently
/// is refused, so that one payload has one URI.
function fromDataUri(uri) {
  if (kindOf(uri) !== "data") throw new Error("not a data URI of a task payload");
  const b64 = uri.slice(DATA_PREFIX.length);
  const buf = Buffer.from(b64, "base64");
  if (buf.toString("base64") !== b64) throw new Error("the data URI's base64 is not canonical");
  return parse(buf.toString("utf8"));
}

/// Parse a payload's text and check its form; the chain checks come after (`verify`).
function parse(text) {
  let p;
  try { p = JSON.parse(text); } catch (e) { throw new Error(`the payload is not JSON: ${e.message}`); }
  if (!p || p.schema !== SCHEMA) throw new Error(`the payload is a ${SCHEMA}`);
  const td = p.taskDocument;
  if (!td || td.schema !== TASK_DOCUMENT_SCHEMA || !isHash(td.contentKey) || !isHash(td.requestId)) throw new Error("the payload's task document is not one of the profile");
  const f = p.fixture;
  if (!f || typeof f.id !== "string" || typeof f.document !== "string" || !isHash(f.contentKey) || !isHash(f.referenceCommitment)) throw new Error("the payload's fixture needs id, document, contentKey and referenceCommitment");
  if (!f.proof || !Array.isArray(f.proof.siblings) || !f.proof.siblings.every(isHash) || !/^\d+$/.test(String(f.proof.positions ?? ""))) throw new Error("the payload's fixture needs a proof: siblings and positions");
  const s = p.publishedSet;
  if (!s || !isHash(s.root)) throw new Error("the payload names the published set's root");
  return p;
}

/// Fetch a served payload (an HTTPS URI). `fetchImpl` is the platform's fetch unless given.
async function fetchPayload(uri, { fetchImpl = globalThis.fetch, maxBytes = 1 << 20 } = {}) {
  if (kindOf(uri) !== "https") throw new Error("a served payload is fetched from an HTTPS URL");
  if (typeof fetchImpl !== "function") throw new Error("no fetch available to read a served payload");
  const res = await fetchImpl(uri, { redirect: "error" });
  if (!res.ok) throw new Error(`fetching the payload: HTTP ${res.status}`);
  const text = await res.text();
  if (Buffer.byteLength(text, "utf8") > maxBytes) throw new Error(`the served payload is over ${maxBytes} bytes`);
  return parse(text);
}

/// The payload a tender's URI carries: decoded or fetched, by its kind; null for a URI that
/// carries nothing.
async function payloadOf(uri, opts = {}) {
  const kind = kindOf(uri);
  if (kind === "data") return { kind, payload: fromDataUri(uri) };
  if (kind === "https") return { kind, payload: await fetchPayload(uri, opts) };
  return { kind, payload: null };
}

/// Verify a payload against what the chain binds: the task document's canonical hash is the
/// tender's task hash; the fixture's content key is the document's under the specification and the
/// task document's; the proof opens the fixture's leaf to the verifier's root, which is the task
/// document's; the specification's hashes are the ones given. Returns the findings; an empty list
/// is a payload a worker may act on.
function verify(payload, { spec, taskHash, unitSetRoot, profileVersion = 1 }) {
  const findings = [];
  const note = (what, expected, found) => findings.push({ what, expected: String(expected), found: String(found) });
  const td = payload.taskDocument;
  const hash = task.keccak(canonicalize(td));
  if (taskHash !== undefined && hash !== taskHash) note("taskDocument hash", taskHash, hash);
  if (td.profile !== "g1.inference" || Number(td.profileVersion) !== profileVersion) note("taskDocument.profile", `g1.inference/${profileVersion}`, `${td.profile}/${td.profileVersion}`);
  if (spec) {
    if (td.specification?.instruction !== spec.instructionHash) note("taskDocument.specification.instruction", spec.instructionHash, td.specification?.instruction);
    if (td.specification?.schema !== spec.schemaHash) note("taskDocument.specification.schema", spec.schemaHash, td.specification?.schema);
    const { contentKey } = task.taskDescription(spec, payload.fixture.document);
    if (contentKey.toLowerCase() !== td.contentKey.toLowerCase()) note("fixture.document content key", td.contentKey, contentKey);
  }
  if (payload.fixture.contentKey.toLowerCase() !== td.contentKey.toLowerCase()) note("fixture.contentKey", td.contentKey, payload.fixture.contentKey);
  const leaf = task.leafOf(payload.fixture.contentKey, payload.fixture.referenceCommitment);
  const root = unitSetRoot ?? td.fixture?.root ?? payload.publishedSet.root;
  if (!commit.verify(root, leaf, payload.fixture.proof.siblings, BigInt(payload.fixture.proof.positions))) note("fixture.proof", `a proof of the leaf ${leaf} to the root ${root}`, "does not open");
  if (td.fixture?.root && unitSetRoot !== undefined && td.fixture.root.toLowerCase() !== unitSetRoot.toLowerCase()) note("taskDocument.fixture.root", unitSetRoot, td.fixture.root);
  if (payload.publishedSet.root.toLowerCase() !== root.toLowerCase()) note("publishedSet.root", root, payload.publishedSet.root);
  return findings;
}

module.exports = { SCHEMA, DATA_PREFIX, DEFAULT_DATA_CAP, build, canonical, toDataUri, kindOf, fromDataUri, parse, fetchPayload, payloadOf, verify };
