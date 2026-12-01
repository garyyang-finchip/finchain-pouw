// Measurement of the g1.inference profile (docs/production-service.md 5): what a counter is given
// and returns, the origin of every count, and the qualified service units of measurement rule
// version 1. The counter of the rehearsal is a stand-in, labelled as one in every record it
// touches; no count it gives is a count of any model's tokens (P92).
"use strict";

const fs = require("fs");
const path = require("path");
const { canonicalize, sha256 } = require("../canonical");
const { keccak } = require("./task");

const RULE_FILE = path.join(__dirname, "..", "..", "..", "specs", "g1.inference", "1", "measurement.json");
const ORIGINS = ["public-counter", "provider-report", "operator-count", "stand-in"];

/// The interface of a counter: a name, a revision and count(text) -> a non-negative integer. What
/// counts in production is the model's tokenizer at a pinned revision; a counter is named in every
/// count it produces, so that a count can be made again with the same one.
function counter({ name, revision, count, standIn = false, statement = null }) {
  if (typeof name !== "string" || typeof revision !== "string" || typeof count !== "function") throw new Error("a counter has a name, a revision and count(text)");
  return {
    name, revision, standIn, statement,
    count(text) {
      const n = count(String(text));
      if (!Number.isInteger(n) || n < 0) throw new Error(`the counter ${name}@${revision} returned ${n}, not a non-negative integer`);
      return { count: n, counter: { name, revision, standIn }, origin: standIn ? "stand-in" : "public-counter" };
    },
  };
}

/// The stand-in: a deterministic count that is not any tokenizer's - the UTF-8 bytes of the text
/// in fours, rounded up. Labelled in every count.
const standInCounter = counter({
  name: "stand-in", revision: "0", standIn: true,
  statement: "a stand-in: not a model's tokenizer, and no count it gives is a count of any model's tokens",
  count: (text) => Math.ceil(Buffer.byteLength(text, "utf8") / 4),
});

/// A count that came from elsewhere - a provider's report, or the party that runs the model - is
/// recorded with its origin and is not one the public counter can make again.
function reported(count, origin, { by = null } = {}) {
  if (!["provider-report", "operator-count"].includes(origin)) throw new Error(`a reported count's origin is provider-report or operator-count, not ${origin}`);
  if (!Number.isInteger(count) || count < 0) throw new Error("a count is a non-negative integer");
  return { count, counter: null, origin, ...(by ? { by } : {}) };
}

const RULE_MEMBERS = ["weightScale", "inputWeight", "outputWeight", "inputLimit", "outputLimit"];

/// Measurement rule version 1, as published.
function loadRule(file = RULE_FILE) {
  const r = JSON.parse(fs.readFileSync(file, "utf8"));
  if (r.schema !== "finchain-pouw.measurement-rule/1") throw new Error(`${file}: schema is ${r.schema}`);
  for (const k of RULE_MEMBERS) if (!Number.isInteger(r[k]) || r[k] < 0) throw new Error(`${file}: ${k} is a non-negative integer`);
  if (r.weightScale === 0) throw new Error(`${file}: weightScale is zero`);
  if (!Array.isArray(r.inputSerializations) || r.inputSerializations.join() !== ALLOWED_SERIALIZATIONS.join()) throw new Error(`${file}: inputSerializations names the serializations this client implements (${ALLOWED_SERIALIZATIONS.join(", ")})`);
  return r;
}

/// The identity of a measurement rule by its content: the SHA-256 of its schema, version and five
/// values in canonical form. A rule of the same name and version with another weight has another
/// hash, and an envelope binds the hash (V026-05).
const ruleHash = (rule) => sha256(canonicalize({ schema: rule.schema, version: rule.version, ...Object.fromEntries(RULE_MEMBERS.map((k) => [k, rule[k]])) }));
const ruleIdentity = (rule) => ({ schema: rule.schema, version: rule.version, sha256: ruleHash(rule) });

/// The input as the counter is given it (production-service.md 5): the instruction, the schema's
/// text as published and the document, each on its own line, in that order - serialization
/// default/1, the one serialization profile version 1 allows (measurement.json
/// inputSerializations; V027-06). The envelope commits to the serialization's name and to the
/// hash of the text, so that a recount rebuilds that text from the specification and the document
/// and counts it and no other; a serialization the profile does not allow is not an input of the
/// profile, whatever text and hash are offered for it. Another serialization is another profile
/// version, never a parameter of a delivery.
const DEFAULT_SERIALIZATION = "default/1";
const ALLOWED_SERIALIZATIONS = Object.freeze([DEFAULT_SERIALIZATION]);
function inputSerialization(spec, document, serialization = DEFAULT_SERIALIZATION) {
  if (!ALLOWED_SERIALIZATIONS.includes(serialization)) throw new Error(`the serialization ${serialization} is not one profile version 1 allows (${ALLOWED_SERIALIZATIONS.join(", ")})`);
  if (typeof document !== "string") throw new Error("the document is a text");
  const text = `${spec.instruction}\n${JSON.stringify(spec.schema)}\n${document}`;
  return { template: DEFAULT_SERIALIZATION, text, hash: keccak(text) };
}

const min = (a, b) => (a < b ? a : b);

/// The qualified service units of one delivery: zero unless it was accepted and counts; otherwise
/// the rule's formula, in BigInt, with one division at the end rounded down.
function units(rule, { inputTokens, canonicalDeliveryTokens, accepted, counts }) {
  if (!accepted || !counts) return 0n;
  const i = BigInt(inputTokens); const o = BigInt(canonicalDeliveryTokens);
  if (i < 0n || o < 0n) throw new Error("counts are non-negative");
  return (min(i, BigInt(rule.inputLimit)) * BigInt(rule.inputWeight) + min(o, BigInt(rule.outputLimit)) * BigInt(rule.outputWeight)) / BigInt(rule.weightScale);
}

/// The usage records of one delivery, each with its counter and origin (production-service.md 5).
/// `inputText` is the request as the model receives it; without a template, the instruction, the
/// schema and the document in that order, which the stand-in counts.
function usage(rule, publicCounter, { inputText, canonicalText, cachedInputTokens = null, generatedTokens = null }) {
  const input = publicCounter.count(inputText);
  const delivery = canonicalText === null ? null : publicCounter.count(canonicalText);
  return {
    rule: { schema: rule.schema, version: rule.version },
    input_tokens: input,
    cached_input_tokens: cachedInputTokens,
    generated_tokens: generatedTokens,
    canonical_delivery_tokens: delivery,
    reading: [
      "input_tokens and canonical_delivery_tokens are counts of public content with the counter named, and can be counted again. cached_input_tokens is included in input_tokens, never added to it. generated_tokens is the provider's or the operator's report of raw generation, reasoning included.",
      "canonical_delivery_tokens is a standardized length of what was delivered, not a part of the tokens generated: no relation between the two is stated.",
      ...(input.counter.standIn ? [standInCounter.statement] : []),
    ],
  };
}

module.exports = { RULE_FILE, RULE_MEMBERS, DEFAULT_SERIALIZATION, ALLOWED_SERIALIZATIONS, ORIGINS, counter, standInCounter, reported, loadRule, ruleHash, ruleIdentity, inputSerialization, units, usage };
