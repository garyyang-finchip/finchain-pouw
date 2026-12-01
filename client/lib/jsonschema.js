// The validator of the published schemas of this repository (specs/g1.inference/1/output.schema.json,
// specs/economics/1/*.schema.json) and of the ERC-8506 schemas pinned under specs/erc-8506: the
// subset of JSON Schema 2020-12 those schemas use, each keyword enforced, and a keyword outside the
// subset refused when the schema is compiled, so that no condition a schema states is passed over
// in silence (V026-06). Members are judged as an object's own: a member named like an inherited
// property ("constructor") is the object's member and nothing else, and a property the schema does
// not name is not found on the prototype. A $ref is local to the document it is in (#/$defs/name,
// or # for the document itself); any other reference is refused at compile time (release 0.2.9).
"use strict";

// the keywords enforced, the annotations passed over, and nothing else
const ENFORCED = new Set(["type", "enum", "const", "required", "properties", "additionalProperties", "items", "minItems", "maxItems", "uniqueItems",
  "minLength", "maxLength", "pattern", "minimum", "maximum", "anyOf", "allOf", "oneOf", "not", "if", "then", "else", "$ref", "$defs"]);
const ANNOTATIONS = new Set(["$schema", "$id", "title", "description", "examples", "default", "$comment"]);
const TYPES = new Set(["object", "array", "string", "number", "integer", "boolean", "null"]);

const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

// the document a subschema belongs to, for its local references: set by compile on each subschema
const ROOT = new WeakMap();

/// Resolve a local reference against the document: "#" or "#/$defs/<name>" (JSON pointer with
/// ~0 and ~1 unescaped). Anything else is refused.
function resolveRef(ref, root, where) {
  if (typeof ref !== "string" || !ref.startsWith("#")) throw new Error(`${where}: $ref ${JSON.stringify(ref)} is not a reference local to the document (#/...); the schema is refused`);
  if (ref === "#") return root;
  if (!ref.startsWith("#/")) throw new Error(`${where}: $ref ${ref} is not a JSON pointer`);
  let node = root;
  for (const raw of ref.slice(2).split("/")) {
    const key = raw.replace(/~1/g, "/").replace(/~0/g, "~");
    if (node === null || typeof node !== "object" || !own(node, key)) throw new Error(`${where}: $ref ${ref} names nothing in the document`);
    node = node[key];
  }
  return node;
}

/// Compile a schema: every keyword in it is one this validator enforces or an annotation (members
/// named x-... are annotations of this repository's own). Returns the schema; throws on any other.
/// `root` is the document the schema's local references resolve against (the schema itself when
/// it is the document).
function compile(schema, where = "the schema", root = schema) {
  if (typeof schema === "boolean") return schema;
  if (schema === null || typeof schema !== "object" || Array.isArray(schema)) throw new Error(`${where}: a schema is an object or a boolean`);
  if (ROOT.get(schema) === root) return schema; // seen through another path (a $defs entry referred to twice)
  ROOT.set(schema, root);
  for (const k of Object.keys(schema)) {
    if (ENFORCED.has(k) || ANNOTATIONS.has(k) || k.startsWith("x-")) continue;
    throw new Error(`${where}: the keyword ${k} is not one this validator enforces; the schema is refused rather than read in part`);
  }
  if (own(schema, "type")) for (const t of [].concat(schema.type)) if (!TYPES.has(t)) throw new Error(`${where}: type ${t} is not a JSON Schema type`);
  if (own(schema, "$ref")) compile(resolveRef(schema.$ref, root, where), `${where}.$ref(${schema.$ref})`, root);
  if (own(schema, "$defs")) {
    if (schema.$defs === null || typeof schema.$defs !== "object" || Array.isArray(schema.$defs)) throw new Error(`${where}: $defs is an object of schemas`);
    for (const [k, v] of Object.entries(schema.$defs)) compile(v, `${where}.$defs.${k}`, root);
  }
  if (own(schema, "properties")) for (const [k, v] of Object.entries(schema.properties)) compile(v, `${where}.properties.${k}`, root);
  if (own(schema, "items")) compile(schema.items, `${where}.items`, root);
  if (own(schema, "additionalProperties") && typeof schema.additionalProperties !== "boolean") compile(schema.additionalProperties, `${where}.additionalProperties`, root);
  for (const list of ["anyOf", "allOf", "oneOf"]) {
    if (!own(schema, list)) continue;
    if (!Array.isArray(schema[list]) || schema[list].length === 0) throw new Error(`${where}: ${list} is a non-empty array`);
    schema[list].forEach((s, i) => compile(s, `${where}.${list}[${i}]`, root));
  }
  for (const one of ["not", "if", "then", "else"]) if (own(schema, one)) compile(schema[one], `${where}.${one}`, root);
  if ((own(schema, "then") || own(schema, "else")) && !own(schema, "if")) throw new Error(`${where}: then or else without if`);
  if (own(schema, "pattern")) new RegExp(schema.pattern, "u"); // eslint-disable-line no-new
  return schema;
}

const typeOf = (v) => (v === null ? "null" : Array.isArray(v) ? "array" : typeof v === "number" ? (Number.isInteger(v) ? "integer" : "number") : typeof v);
const allows = (type, v) => {
  if (type === undefined) return true;
  const types = [].concat(type);
  const t = typeOf(v);
  return types.includes(t) || (t === "integer" && types.includes("number"));
};

/// Deep equality of two JSON values, for enum and const.
function same(a, b) {
  if (a === b) return true;
  if (typeof a !== typeof b || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) return a.length === b.length && a.every((x, i) => same(x, b[i]));
  if (typeof a === "object") {
    const ka = Object.keys(a).sort(); const kb = Object.keys(b).sort();
    return ka.length === kb.length && ka.every((k, i) => k === kb[i] && same(a[k], b[k]));
  }
  return false;
}

/// The violations of `value` against `schema`, each in words with the place; empty when valid.
function violations(schema, value, where = "") {
  const found = [];
  const at = where || "the object";
  if (schema === true) return found;
  if (schema === false) { found.push(`${at}: no value is allowed here`); return found; }
  if (own(schema, "$ref")) {
    const root = ROOT.get(schema);
    if (root === undefined) throw new Error(`${at}: the schema was not compiled; compile it before validating`);
    found.push(...violations(resolveRef(schema.$ref, root, at), value, where));
  }
  if (own(schema, "type") && !allows(schema.type, value)) { found.push(`${at}: type ${typeOf(value)}, expected ${[].concat(schema.type).join(" or ")}`); return found; }
  if (own(schema, "const") && !same(schema.const, value)) found.push(`${at}: ${JSON.stringify(value)} is not the constant ${JSON.stringify(schema.const)}`);
  if (own(schema, "enum") && !schema.enum.some((e) => same(e, value))) found.push(`${at}: ${JSON.stringify(value)} is not one of ${JSON.stringify(schema.enum)}`);
  if (own(schema, "anyOf")) {
    const each = schema.anyOf.map((s) => violations(s, value, where));
    if (!each.some((v) => v.length === 0)) found.push(`${at}: matches none of the ${schema.anyOf.length} alternatives (${each.map((v, i) => `${i}: ${v.join(", ")}`).join(" | ")})`);
  }
  if (own(schema, "oneOf")) {
    const each = schema.oneOf.map((s) => violations(s, value, where));
    const holding = each.filter((v) => v.length === 0).length;
    if (holding !== 1) found.push(`${at}: matches ${holding} of the ${schema.oneOf.length} alternatives of oneOf, not exactly one${holding === 0 ? ` (${each.map((v, i) => `${i}: ${v.join(", ")}`).join(" | ")})` : ""}`);
  }
  if (own(schema, "allOf")) for (let i = 0; i < schema.allOf.length; i++) found.push(...violations(schema.allOf[i], value, where).map((f) => `${f} (allOf[${i}])`));
  if (own(schema, "not") && violations(schema.not, value, where).length === 0) found.push(`${at}: matches the schema it must not`);
  if (own(schema, "if")) {
    const branch = violations(schema.if, value, where).length === 0 ? "then" : "else";
    if (own(schema, branch)) found.push(...violations(schema[branch], value, where).map((f) => `${f} (${branch})`));
  }
  if (typeof value === "string") {
    const length = [...value].length;
    if (own(schema, "minLength") && length < schema.minLength) found.push(`${at}: shorter than ${schema.minLength}`);
    if (own(schema, "maxLength") && length > schema.maxLength) found.push(`${at}: longer than ${schema.maxLength}`);
    if (own(schema, "pattern") && !new RegExp(schema.pattern, "u").test(value)) found.push(`${at}: ${JSON.stringify(value)} does not match ${schema.pattern}`);
  }
  if (typeof value === "number") {
    if (own(schema, "minimum") && value < schema.minimum) found.push(`${at}: ${value} is below ${schema.minimum}`);
    if (own(schema, "maximum") && value > schema.maximum) found.push(`${at}: ${value} is above ${schema.maximum}`);
  }
  if (Array.isArray(value)) {
    if (own(schema, "minItems") && value.length < schema.minItems) found.push(`${at}: fewer than ${schema.minItems} items`);
    if (own(schema, "maxItems") && value.length > schema.maxItems) found.push(`${at}: more than ${schema.maxItems} items`);
    if (schema.uniqueItems && value.some((v, i) => value.findIndex((u) => same(u, v)) !== i)) found.push(`${at}: repeated items`);
    for (let i = 0; i < value.length; i++) {
      if (!(i in value)) { found.push(`${at}[${i}]: an empty slot`); continue; }
      if (own(schema, "items")) found.push(...violations(schema.items, value[i], `${at}[${i}]`));
    }
  }
  if (value !== null && typeof value === "object" && !Array.isArray(value)) {
    const properties = own(schema, "properties") ? schema.properties : {};
    for (const r of schema.required ?? []) if (!own(value, r)) found.push(`${at}: ${r} is missing`);
    for (const k of Object.keys(value)) {
      const v = value[k];
      if (v === undefined) continue;
      if (own(properties, k)) { found.push(...violations(properties[k], v, where ? `${where}.${k}` : k)); continue; }
      if (schema.additionalProperties === false) found.push(`${at}: ${k} is not a field of the schema`);
      else if (own(schema, "additionalProperties") && typeof schema.additionalProperties === "object") found.push(...violations(schema.additionalProperties, v, where ? `${where}.${k}` : k));
    }
  }
  return found;
}

module.exports = { ENFORCED, ANNOTATIONS, compile, violations, same, typeOf, own, resolveRef };
