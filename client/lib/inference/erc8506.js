// The mapping of docs/production-service.md 4.2 to the records of ERC-8506 at the pinned revision
// (P59; specs/erc-8506/2b62b617): two Unit records and a Grade record are written and validated
// against the pinned schemas; from the Source record a vocabulary is taken, and from the Receipt
// record the format of two members. Nothing here is a record of the standard's entitlement ledger,
// and no record is called valid before it has been validated here (release 0.2.9, P101).
"use strict";

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { ethers } = require("ethers");
const jsonschema = require("../jsonschema");
const { parseStrict } = require("../json");
const { canonicalize } = require("../canonical");
const task = require("./task");

const PIN = {
  repository: "garyyang-finchip/ai-inference-token",
  commit: "2b62b6171a504dc504cbb89a1b2b5d13520e1595",
  directory: path.join(__dirname, "..", "..", "..", "specs", "erc-8506", "2b62b617"),
  sha256: {
    "unit.schema.json": "0f789b3537f9d82d6177e0dcc27809095d47f669c10b894be900767fa850ebf5",
    "grade.schema.json": "3a4f6938adb13711d89a381fcde472509e25513e0bf6003d7f209c7ea73491a7",
    "source.schema.json": "7125ca8c9aea85e635cfe7c043d5707f9884688f4062f06e9cf0aff0240cd3d7",
    "receipt.schema.json": "687786ea7fc15413336da9164152c2a8313de75e30a688f0701a42cbbe50c79b",
  },
};

// the vocabularies taken from the Source record (section 3.4 at the pin), and nothing more
const SOURCE_ORIGINS = ["own-capacity", "reserved-upstream-capacity", "transferable-upstream-quota", "credit", "shared-redemption-pool", "protocol-budget"];
const SOURCE_AUTHORIZATIONS = ["not-obtained", "not-applicable"];
// the enumerations of the Receipt's two members (section 3.6)
const RECEIPT_OUTCOMES = ["completed", "partial", "refused", "timed-out", "cancelled-by-consumer", "provider-error"];
const PROPOSITIONS = ["origin", "metering", "execution", "quality", "delivery-settlement"];

const sha256 = (buf) => crypto.createHash("sha256").update(buf).digest("hex");
const keccak = (text) => ethers.keccak256(Buffer.from(text, "utf8"));

/// Load one pinned schema: the copy's SHA-256 is held to the pin before it is compiled, so that a
/// changed copy is refused and never read in part.
const loaded = new Map();
function schemaOf(kind) {
  const file = `${kind}.schema.json`;
  if (!(file in PIN.sha256)) throw new Error(`no pinned schema for ${kind}`);
  if (loaded.has(kind)) return loaded.get(kind);
  const bytes = fs.readFileSync(path.join(PIN.directory, file));
  const hash = sha256(bytes);
  if (hash !== PIN.sha256[file]) throw new Error(`${file}: SHA-256 ${hash} is not the pinned ${PIN.sha256[file]}; the copy is not read`);
  const schema = jsonschema.compile(parseStrict(bytes.toString("utf8")), `erc-8506 ${file}`);
  loaded.set(kind, schema);
  return schema;
}

/// The identifier of a record under the standard: keccak256 of its canonical form (section 3.1).
const recordId = (record) => keccak(canonicalize(record));

/// Validate a record against the pinned schema of its kind: `{ ok, violations, id }`.
function validate(kind, record) {
  const violations = jsonschema.violations(schemaOf(kind), record);
  return { ok: violations.length === 0, violations, id: violations.length === 0 ? recordId(record) : null };
}

const decimal = (n) => { const s = String(n); if (!/^(0|[1-9][0-9]*)(\.[0-9]+)?$/.test(s)) throw new Error(`${s} is not a decimal of the standard`); return s; };
const caip10 = (chainId, address) => `eip155:${chainId}:${ethers.getAddress(address)}`;

/// The counter reference of a Unit: the counter's name, revision and, where the counter publishes
/// one, the digest of its program or vocabulary. A stand-in has none, and says so in its name.
const counterRef = (counter) => ({ name: counter.standIn ? `stand-in:${counter.name}` : counter.name, version: String(counter.revision), ...(counter.digest ? { digest: counter.digest } : {}) });

/// The first Unit: the generation usage of profile version 1 (production-service.md 5), its three
/// components and their relations, counted by the counter named.
function usageUnit(rule, counter) {
  return {
    aito: "1", kind: "unit", name: `finchain-pouw g1.inference v${rule.profileVersion ?? 1} generation usage (rule ${rule.version})`,
    description: "Tokens of a text inference under the g1.inference profile: the input as serialized for the counter, the part of it served from a cache, and the raw generation the provider reports.",
    quantityKind: "inference-usage", modality: "text", basis: "the input text as serialized by the profile's rule and the provider's report of generation", denomination: "token",
    components: [
      { id: "input", description: "input_tokens: the serialized input (instruction, output schema, document), counted by the counter named" },
      { id: "cache_read", description: "cached_input_tokens: the part of the input served from a cache, as the provider reports it; included in input" },
      { id: "output", description: "generated_tokens: raw generation as the provider reports it, reasoning included" },
    ],
    relations: [
      { a: "input", b: "cache_read", relation: "includes" },
      { a: "input", b: "output", relation: "additive" },
      { a: "cache_read", b: "output", relation: "additive" },
    ],
    boundary: { scope: "one delivery under one tender submission", counted: ["the serialized input", "the provider's reported generation"], notCounted: ["retries", "the demander's own reading", "the canonical form of the result (a Unit of its own)"] },
    precision: decimal(1), rounding: "down",
    counterRef: counterRef(counter),
  };
}

/// The second Unit: the standardized length of the canonical result, a quantity kind of this
/// profile's own and no part of usage; no relation to the first Unit is declared.
function deliveryUnit(rule, counter) {
  return {
    aito: "1", kind: "unit", name: `finchain-pouw g1.inference v${rule.profileVersion ?? 1} canonical delivery length (rule ${rule.version})`,
    description: "The length, in the counter's tokens, of the canonical form of an accepted result: a standardized measure of what was delivered, not a count of what was generated.",
    quantityKind: "finchain-pouw:canonical-delivery-length", modality: "text", basis: `the canonical form of the result under ${task.RULES.result}`, denomination: "token",
    components: [{ id: "canonical_delivery", description: "canonical_delivery_tokens: the canonical result text, counted by the counter named" }],
    boundary: { scope: "one accepted result", counted: ["the canonical form of the delivered object"], notCounted: ["the delivered text as sent", "whitespace and member order the canonical form removes", "any generation that was not delivered"] },
    precision: decimal(1), rounding: "down",
    counterRef: counterRef(counter),
  };
}

/// The Grade: the execution object (a model at its revision and configuration, or a stand-in), the
/// requirements of the published checks, and which evidence each claim has under the path.
///   execution - `{ kind, identity, config }` as the standard's executionObject: for a model, kind
///               "fixed-model" with the weights or service digest in identity; for the stand-in,
///               kind "stand-in" with identity naming it and config "undeclared"
///   settlement - "commit-reveal-verifier" (the on-chain path of release 0.2.9) or
///                "demander-acceptance" (the manual path); decides the evidence stated
function grade({ unitId, spec, rule, execution, settlement }) {
  const onChain = settlement === "commit-reveal-verifier";
  return {
    aito: "1", kind: "grade", name: `finchain-pouw g1.inference v${rule.profileVersion ?? 1} (${execution.kind})`,
    description: "One delivery of the structured-extraction task class of profile version 1, judged by the published checks C1 to C3 against a committed reference, settled by the path named in verificationPolicy.",
    unit: unitId, ordering: "none",
    executionObject: { kind: execution.kind, identity: execution.identity, config: execution.config ?? "undeclared" },
    requirements: [
      { id: "C1", family: "format", statement: `one JSON object valid against the output schema ${spec.schemaHash}, canonical form within ${spec.outputLimitBytes} bytes`, scope: "per-request", compensable: false },
      { id: "C2", family: "grounding", statement: "every extracted value is found in the document under the normalization rule", scope: "per-request", compensable: false },
      { id: "C3", family: "reference", statement: "the canonical result equals the committed reference of the task unit", scope: "per-request", compensable: false },
    ],
    obligations: [
      { id: "O1", family: "disclosure", statement: "the worker states in the envelope what produced the output: an external service, an operated model, or a stand-in", obligor: "worker", compensable: false },
      { id: "O2", family: "availability", statement: "the envelope and the delivered text are kept for the period the envelope states", obligor: "worker", compensable: false },
    ],
    verificationPolicy: {
      origin: { evidence: "self-attested", acceptance: "the envelope's supply block, kept as declared; no execution evidence is claimed" },
      metering: { evidence: "counterparty-recountable", acceptance: "input_tokens and canonical_delivery_tokens recounted by anyone from the public content with the counter named; generated_tokens held as the provider's report" },
      execution: { evidence: "self-attested", acceptance: "the execution object as the envelope names it; nothing here shows which program ran" },
      quality: { evidence: onChain ? "onchain" : "counterparty-signed", acceptance: onChain ? "the answer revealed on chain equals the reference revealed on chain: InferenceVerifierV1 settles or refuses" : "the demander accepts after the published checks; the recount re-decides C1 to C3 from the content" },
      deliverySettlement: { evidence: "onchain", acceptance: onChain ? "ERC-8414 submission as the commitment, settleFulfillment by the verifier's proof, the ledger's receipt through InferenceModuleV1" : "ERC-8414 acceptance by the demander, the ledger's receipt through the tender adapter" },
    },
    attributes: { profile: "g1.inference", profileVersion: rule.profileVersion ?? 1, instruction: spec.instructionHash, schema: spec.schemaHash, measurementRule: rule.version, settlement },
  };
}

/// The two members of the Receipt record whose format is taken: the claim and the evidence
/// entries, from an envelope. They are members of this protocol's envelope reading, not a Receipt.
function receiptMembers(env, { chainId, unitComponents = ["input", "cache_read", "output"], executionObject = "undisclosed", verified = null }) {
  const u = env.usage ?? {};
  const count = (c) => (c === null || c === undefined ? "0" : String(typeof c === "object" ? c.count : c));
  const outcome = RECEIPT_OUTCOMES.includes(env.delivery?.outcome) ? env.delivery.outcome : "completed";
  const claim = {
    by: caip10(chainId, env.work.worker),
    usage: unitComponents.map((id) => count(id === "input" ? u.input_tokens : id === "cache_read" ? u.cached_input_tokens : u.generated_tokens)),
    outcome, executionObject,
  };
  const standIn = env.supply?.form === "stand-in";
  const evidence = [
    { proposition: "origin", mechanism: "envelope: supply block declared by the worker", reliesOn: "the worker's statement", doesNotShow: "that any model ran, or which", ref: env.envelopeHash },
    standIn
      ? { proposition: "metering", mechanism: "stand-in counter on public content", reliesOn: "the stand-in's definition; no model's tokenizer", doesNotShow: "any model's token count", ref: env.envelopeHash }
      : { proposition: "metering", mechanism: "named counter on public content; the provider's report for generation", reliesOn: "the counter's program and the provider's report", doesNotShow: "the provider's internal count", ref: env.envelopeHash },
    { proposition: "execution", mechanism: "none", reliesOn: "the envelope's statement of the execution object", doesNotShow: "which program produced the output", ref: env.envelopeHash },
    { proposition: "quality", mechanism: verified ? "on-chain commit-reveal against a committed reference (InferenceVerifierV1)" : "published checks C1-C3, recountable from the content", reliesOn: verified ? "the verifier's outcome in the transaction named" : "the content and the reference", doesNotShow: "anything beyond equality with the reference", ...(verified ? { ref: verified } : {}) },
    { proposition: "delivery-settlement", mechanism: "ERC-8414 submission and settlement; ledger receipt", reliesOn: "the chain", doesNotShow: "payment beyond what the tender's events show", ref: `${env.work.tender.contract}:${env.work.tender.tokenId}:${env.work.tender.submissionId}` },
  ];
  return { claim, evidence };
}

/// Write the records of a profile version for one counter and one execution object, validated;
/// returns the records with their ids, and throws if any is not conformant.
function recordsOf({ spec, rule, counter, execution, settlement }) {
  const unit1 = usageUnit(rule, counter); const v1 = validate("unit", unit1);
  const unit2 = deliveryUnit(rule, counter); const v2 = validate("unit", unit2);
  if (!v1.ok || !v2.ok) throw new Error(`a Unit record is not conformant: ${[...v1.violations, ...v2.violations].join("; ")}`);
  const g = grade({ unitId: v1.id, spec, rule, execution, settlement }); const vg = validate("grade", g);
  if (!vg.ok) throw new Error(`the Grade record is not conformant: ${vg.violations.join("; ")}`);
  return {
    pin: { repository: PIN.repository, commit: PIN.commit, schemas: PIN.sha256 },
    units: [{ id: v1.id, record: unit1 }, { id: v2.id, record: unit2 }],
    grade: { id: vg.id, record: g },
    claims: [
      "The two Units and the Grade are conformant records of ERC-8506 at the pinned revision: each validated against the pinned schema by this client, and identified by keccak256 of its canonical form (section 3.1).",
      "No Source and no Receipt record is written: the first increment issues no units and has no home ledger; from those records a vocabulary and the format of two members are taken (production-service.md 4.2).",
      ...(execution.kind === "stand-in" ? ["The execution object is a stand-in: the records describe the path with no model, and no count or statement in them is a model's."] : []),
    ],
  };
}

/// The checks of the pin itself: every copy present with its hash, each compiled.
function checkPin() {
  return Object.entries(PIN.sha256).map(([file, want]) => {
    try {
      const bytes = fs.readFileSync(path.join(PIN.directory, file));
      const have = sha256(bytes);
      if (have !== want) return { file, ok: false, detail: `SHA-256 ${have}, pinned ${want}` };
      jsonschema.compile(parseStrict(bytes.toString("utf8")), file);
      return { file, ok: true, detail: `SHA-256 ${have}, compiled` };
    } catch (e) { return { file, ok: false, detail: e.message }; }
  });
}

module.exports = { PIN, SOURCE_ORIGINS, SOURCE_AUTHORIZATIONS, RECEIPT_OUTCOMES, PROPOSITIONS, schemaOf, recordId, validate, usageUnit, deliveryUnit, grade, receiptMembers, recordsOf, checkPin, caip10 };
