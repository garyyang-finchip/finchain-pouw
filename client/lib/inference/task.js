// The identities of a piece of work of the g1.inference profile (docs/production-service.md 4.1;
// specs/g1.inference/1/canonicalization.md): the text normalization, the task description and its
// content key, the fixture sets and their commitment, the work id. Nothing here depends on a model.
"use strict";

const fs = require("fs");
const path = require("path");
const { ethers } = require("ethers");
const { canonicalize } = require("../canonical");

const TASK_CLASS = "structured-extraction/1";
const RULES = { text: "text/1", result: "result/1", task: "task/1" };
const SPEC_DIR = path.join(__dirname, "..", "..", "..", "specs", "g1.inference", "1");

const keccak = (text) => ethers.keccak256(ethers.toUtf8Bytes(text));

/// text/1: NFC, every run of white space one space, trimmed. Case kept.
const normalizeText = (s) => String(s).normalize("NFC").replace(/\s+/g, " ").trim();

/// result/1: RFC 8785 for a delivered value. Unlike the records of this repository, a result may
/// hold a number that is not an integer - an amount of 14.5 - so numbers are written as RFC 8785
/// section 3.2.2.3 says, by ECMAScript's Number::toString (the shortest text that reads back to
/// the same double); a number that is not finite cannot occur in JSON and is refused. Everything
/// else is as the records' canonicalizer has it: an array with an empty slot, a string with a lone
/// surrogate and a value that is not JSON's are refused, never written around (V026-06).
function canonicalJson(value, path = "") {
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new Error(`not a canonical result at ${path || "the root"}: a number that is not finite`);
    return String(value === 0 ? 0 : value);
  }
  if (Array.isArray(value)) {
    const items = [];
    for (let i = 0; i < value.length; i++) {
      if (!(i in value)) throw new Error(`not a canonical result at ${path}[${i}]: an array with an empty slot`);
      items.push(canonicalJson(value[i], `${path}[${i}]`));
    }
    return `[${items.join(",")}]`;
  }
  if (value !== null && typeof value === "object") {
    if (Object.getPrototypeOf(value) !== Object.prototype && Object.getPrototypeOf(value) !== null) throw new Error(`not a canonical result at ${path || "the root"}: a value that is not a plain object`);
    const keys = Object.keys(value).filter((k) => value[k] !== undefined).sort();
    return `{${keys.map((k) => `${canonicalize(k, path)}:${canonicalJson(value[k], `${path}.${k}`)}`).join(",")}}`;
  }
  return canonicalize(value, path);
}

/// The canonical text of a result (result/1), its length in bytes and the keccak256 of those bytes.
function canonicalResult(value) {
  const text = canonicalJson(value);
  const bytes = Buffer.from(text, "utf8");
  return { text, bytes: bytes.length, hash: ethers.keccak256(bytes) };
}

/// The published specification of version 1: the instruction text, the output schema and its
/// canonical text, each with its hash.
function loadSpec(dir = SPEC_DIR) {
  const instruction = fs.readFileSync(path.join(dir, "instruction.md"), "utf8");
  const schemaText = fs.readFileSync(path.join(dir, "output.schema.json"), "utf8");
  const schema = JSON.parse(schemaText);
  return { dir, instruction, instructionHash: keccak(instruction), schema, schemaHash: keccak(canonicalize(schema)), outputLimitBytes: Number(schema["x-output-limit-bytes"] ?? 4096) };
}

/// task/1: the task description of a document under a specification, and its content key.
function taskDescription(spec, document) {
  const description = { taskClass: TASK_CLASS, instruction: spec.instructionHash, schema: spec.schemaHash, document: keccak(normalizeText(document)) };
  return { description, contentKey: keccak(canonicalize(description)) };
}

/// The work id of one order on chain: one submission to one tender.
const workId = (chainId, tenderContract, tokenId, submissionId) =>
  ethers.keccak256(ethers.AbiCoder.defaultAbiCoder().encode(["uint256", "address", "uint256", "uint256"], [chainId, tenderContract, tokenId, submissionId]));

/// The commitment to a fixture's reference answer: keccak256(canonical reference bytes, salt).
const referenceCommitment = (reference, salt) =>
  ethers.keccak256(ethers.concat([ethers.toUtf8Bytes(canonicalJson(reference)), ethers.getBytes(salt)]));

/// A fixture set's root: a Merkle root over its leaves, each keccak256(contentKey, referenceCommitment),
/// sorted; a leaf without a sibling is carried up. One fixture gives its leaf as the root.
function fixtureRoot(leaves) {
  let level = [...leaves].sort();
  if (level.length === 0) return ethers.ZeroHash;
  while (level.length > 1) {
    const next = [];
    for (let i = 0; i < level.length; i += 2) next.push(i + 1 < level.length ? ethers.keccak256(ethers.concat([level[i], level[i + 1]])) : level[i]);
    level = next;
  }
  return level[0];
}

const leafOf = (contentKey, commitment) => ethers.keccak256(ethers.concat([contentKey, commitment]));

/// A fixture set with every identity computed: per fixture the task description, the content key,
/// the reference commitment and the leaf; the set's root; and which keys are retired, when a list
/// of retired keys is given.
function loadFixtureSet(file, spec, { retired = [] } = {}) {
  const set = JSON.parse(fs.readFileSync(file, "utf8"));
  if (set.schema !== "finchain-pouw.fixture-set/1") throw new Error(`${file}: schema is ${set.schema}, expected finchain-pouw.fixture-set/1`);
  const retiredKeys = new Set(retired.map((k) => k.toLowerCase()));
  const fixtures = set.fixtures.map((f) => {
    if (!f.id || typeof f.document !== "string" || f.reference === undefined) throw new Error(`${file}: fixture ${f.id ?? "?"} needs id, document and reference`);
    const { description, contentKey } = taskDescription(spec, f.document);
    const hasReference = f.reference !== null && set.kind === "development" ? true : f.reference !== null && f.reference !== undefined;
    const commitment = f.referenceCommitment ?? (hasReference ? referenceCommitment(f.reference, f.salt) : null);
    if (commitment === null) throw new Error(`${file}: fixture ${f.id} has neither a reference nor a referenceCommitment`);
    return { ...f, description, contentKey, commitment, leaf: leafOf(contentKey, commitment), retired: retiredKeys.has(contentKey.toLowerCase()) };
  });
  const keys = fixtures.map((f) => f.contentKey.toLowerCase());
  const dup = keys.find((k, i) => keys.indexOf(k) !== i);
  if (dup) throw new Error(`${file}: two fixtures have the content key ${dup}: the same task twice in one set`);
  return { ...set, file, fixtures, root: fixtureRoot(fixtures.map((f) => f.leaf)), byKey: new Map(fixtures.map((f) => [f.contentKey.toLowerCase(), f])) };
}

/// Whether a content key is a member of a set, and the fixture it names.
const memberOf = (set, contentKey) => set.byKey.get(String(contentKey).toLowerCase()) ?? null;

module.exports = { TASK_CLASS, RULES, SPEC_DIR, keccak, normalizeText, canonicalJson, canonicalResult, loadSpec, taskDescription, workId, referenceCommitment, fixtureRoot, leafOf, loadFixtureSet, memberOf };
