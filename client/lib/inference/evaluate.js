// The evaluator of the g1.inference profile, version 1 (docs/production-service.md 2): C1 format,
// C2 grounding, C3 reference. Deterministic programs on the content alone; anyone who has the
// output repeats C1, anyone who has the input and the output repeats C2, anyone repeats C3 once
// the reference is revealed. Version 1 has no partial acceptance: a delivery passes every check or
// is rejected with one published reason.
"use strict";

const { normalizeText, canonicalResult } = require("./task");
const jsonschema = require("../jsonschema");
const { parseStrict, JsonFault } = require("../json");

const EVALUATOR = { name: "g1.inference-evaluator", version: "1" };
const REASONS = ["invalid-json", "schema-violation", "over-limit", "ungrounded-value", "reference-mismatch", "late", "refused"];

/// The fields of the output schema with their kinds: a property's own kind, or its items' for a list.
function fieldsOf(schema) {
  const out = [];
  for (const [name, p] of Object.entries(schema.properties ?? {})) {
    const list = p.type === "array";
    const item = list ? p.items ?? {} : p;
    out.push({ name, list, kind: item["x-kind"] ?? null, nullable: Array.isArray(p.type) ? p.type.includes("null") : p.type === "null", property: p, item });
  }
  return out;
}

const { typeOf } = jsonschema;

/// C1 on a parsed value: the schema's every keyword, enforced by the validator of jsonschema.js
/// (the schema is compiled first: a keyword the validator does not enforce refuses the schema, so
/// that nothing a schema states is passed over). Members are the value's own.
function schemaViolations(schema, value, where = "") {
  return jsonschema.violations(jsonschema.compile(schema), value, where);
}

/// Two numbers of a result are the same when they are the same double: result/1 writes a number
/// as the shortest text that reads back to it (RFC 8785), so two numbers that differ as doubles
/// have two canonical texts, and version 1 declares no tolerance (0 and 1e-13 are two values).
/// Minus zero is zero, as the canonical form writes it.
const sameNumber = (a, b) => typeof a === "number" && typeof b === "number" && (a === b);
const isDate = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`)) && new Date(`${s}T00:00:00Z`).toISOString().slice(0, 10) === s;

/// C2 on one value of a kind: a span occurs in the normalized document; a number, a date and an
/// enum parse to their types (the enum's membership is C1's). Returns the failure, or null.
function grounding(kind, value, documentNormal) {
  if (value === null) return null;
  switch (kind) {
    case "span": {
      const v = normalizeText(value);
      return v !== "" && documentNormal.includes(v) ? null : `${JSON.stringify(value)} does not occur in the document`;
    }
    case "number": return typeof value === "number" && Number.isFinite(value) ? null : `${JSON.stringify(value)} is not a number`;
    case "date": return isDate(value) ? null : `${JSON.stringify(value)} is not a date of the form YYYY-MM-DD`;
    case "enum": return typeof value === "string" ? null : `${JSON.stringify(value)} is not an enumeration value`;
    default: return null;
  }
}

/// Two values of a kind compared after normalization (canonicalization.md 4).
function sameValue(kind, a, b) {
  if (a === null || b === null) return a === b;
  switch (kind) {
    case "span": return normalizeText(a) === normalizeText(b);
    case "number": return sameNumber(a, b);
    default: return a === b;
  }
}

/// Evaluate one delivery. `delivered` is the text the worker returned; `document` the input;
/// `reference` the fixture's answer where it is revealed (null: C3 is not decided); `outcome` the
/// worker's outcome where it was not a completion ("refused", "late"), which rejects before C1.
function evaluate(spec, { delivered, document, reference = null, outcome = "completed" }) {
  const checks = { C1: null, C2: null, C3: null };
  const result = { evaluator: EVALUATOR, verdict: "rejected", reason: null, checks, canonical: null, canonicalHash: null, canonicalBytes: null, value: null };
  const reject = (reason, check, detail) => { result.reason = reason; if (check) checks[check] = { ok: false, detail }; return result; };
  if (outcome !== "completed") return reject(outcome === "late" ? "late" : "refused", null, null);
  // C1 format: one JSON text read strictly - a member twice in one object, a number no double
  // holds, a lone surrogate are not JSON here (json.js) - then one object valid against the schema
  let value;
  try { value = parseStrict(delivered); } catch (e) { return reject("invalid-json", "C1", `not JSON: ${e instanceof JsonFault ? e.message : e.message}`); }
  if (value === null || typeof value !== "object" || Array.isArray(value)) return reject("schema-violation", "C1", `the delivery is ${typeOf(value)}, not one object`);
  const violations = schemaViolations(spec.schema, value);
  if (violations.length > 0) return reject("schema-violation", "C1", violations.join("; "));
  const canonical = canonicalResult(value);
  result.canonical = canonical.text; result.canonicalHash = canonical.hash; result.canonicalBytes = canonical.bytes; result.value = value;
  if (canonical.bytes > spec.outputLimitBytes) return reject("over-limit", "C1", `${canonical.bytes} bytes, limit ${spec.outputLimitBytes}`);
  checks.C1 = { ok: true, detail: `one object, valid against the schema, ${canonical.bytes} bytes canonical` };
  // C2 grounding
  const documentNormal = normalizeText(document);
  const fields = fieldsOf(spec.schema);
  const failures = [];
  for (const f of fields) {
    const v = value[f.name];
    if (v === undefined) continue;
    for (const [i, x] of (f.list ? v : [v]).entries()) {
      const why = grounding(f.kind, x, documentNormal);
      if (why) failures.push(`${f.name}${f.list ? `[${i}]` : ""}: ${why}`);
    }
  }
  if (failures.length > 0) return reject("ungrounded-value", "C2", failures.join("; "));
  checks.C2 = { ok: true, detail: "every span occurs in the document after normalization; numbers, dates and enumerations parse" };
  // C3 reference, where revealed
  if (reference === null) { checks.C3 = null; result.verdict = "accepted-pending-reference"; return result; }
  const differences = [];
  for (const f of fields) {
    const a = value[f.name]; const b = reference[f.name];
    if (f.list) {
      const la = Array.isArray(a) ? a : []; const lb = Array.isArray(b) ? b : [];
      if (la.length !== lb.length || la.some((x, i) => !sameValue(f.kind, x, lb[i]))) differences.push(f.name);
    } else if (!sameValue(f.kind, a ?? null, b ?? null)) differences.push(f.name);
  }
  if (differences.length > 0) return reject("reference-mismatch", "C3", `differs from the reference in ${differences.join(", ")}`);
  checks.C3 = { ok: true, detail: "equals the reference field by field after normalization" };
  result.verdict = "accepted";
  return result;
}

module.exports = { EVALUATOR, REASONS, fieldsOf, schemaViolations, grounding, sameValue, sameNumber, isDate, evaluate };
