// Economic records beside the ledger (specs/economics/1/consolidation.md): the work record of one
// piece of work, validated against the published schema; amounts as decimal strings with the nature
// of their source; a missing figure that is missing, never zero. Nothing here reads or changes the
// ledger. Payment credentials, keys and API secrets never enter a record.
"use strict";

const fs = require("fs");
const path = require("path");
const { schemaViolations } = require("../inference/evaluate");

const SPEC_DIR = path.join(__dirname, "..", "..", "..", "specs", "economics", "1");
const WORK_SCHEMA = "finchain-pouw.economics.work-record/1";
const SOURCES = ["estimate", "declared", "billed", "onchain", "missing"];
const WORK_TYPES = ["inference-and-model-supply", "agent-execution-and-orchestration", "verification", "chain-and-public-infrastructure", "capability-building"];

const loadSchema = (name) => JSON.parse(fs.readFileSync(path.join(SPEC_DIR, `${name}.schema.json`), "utf8"));
const workSchema = loadSchema("work-record");

// ---------------------------------------------------------------- amounts

/// An amount: a decimal string in a currency, with the nature of its source. `missing(currency)`
/// is the amount that could not be obtained; it is not zero and nothing is derived from it.
function amount(value, currency, source, ref = null) {
  if (!SOURCES.includes(source) || source === "missing") throw new Error(`an amount's source is estimate, declared, billed or onchain, not ${source}`);
  const text = typeof value === "bigint" ? value.toString() : String(value);
  if (!/^-?\d+(\.\d+)?$/.test(text)) throw new Error(`an amount is a decimal string, not ${JSON.stringify(value)}`);
  return { amount: text, currency, source, ref };
}
const missing = (currency) => ({ amount: null, currency, source: "missing", ref: null });
const isMissing = (a) => a === null || a === undefined || a.amount === null || a.source === "missing";

/// Exact decimal arithmetic on amount strings, in the smallest unit of the longest scale.
function scaleOf(texts) { return Math.max(0, ...texts.map((t) => (t.split(".")[1] ?? "").length)); }
function toUnits(text, scale) {
  const [i, f = ""] = text.split(".");
  const neg = i.startsWith("-");
  const whole = BigInt((neg ? i.slice(1) : i) || "0") * 10n ** BigInt(scale) + BigInt((f + "0".repeat(scale)).slice(0, scale) || "0");
  return neg ? -whole : whole;
}
function fromUnits(units, scale) {
  const neg = units < 0n; const u = neg ? -units : units;
  const s = u.toString().padStart(scale + 1, "0");
  let text = scale === 0 ? s : `${s.slice(0, -scale)}.${s.slice(-scale)}`;
  if (text.includes(".")) text = text.replace(/0+$/, "").replace(/\.$/, ""); // a canonical decimal: no trailing zeros
  return `${neg ? "-" : ""}${text}`;
}

/// The sum of amounts of one currency: missing if any is missing; the source is the weakest of
/// the sources summed (estimate < declared < billed < onchain).
function sum(amounts, currency) {
  const list = amounts.filter((a) => a !== null && a !== undefined);
  if (list.length === 0) return amount("0", currency, "onchain");
  if (list.some(isMissing)) return missing(currency);
  const other = list.find((a) => a.currency !== currency);
  if (other) throw new Error(`cannot add ${other.currency} to ${currency}: convert first, and say at what rate`);
  const scale = scaleOf(list.map((a) => a.amount));
  const total = list.reduce((acc, a) => acc + toUnits(a.amount, scale), 0n);
  const rank = { estimate: 0, declared: 1, billed: 2, onchain: 3 };
  const weakest = list.reduce((w, a) => (rank[a.source] < rank[w] ? a.source : w), "onchain");
  return amount(fromUnits(total, scale), currency, weakest);
}
const negate = (a) => (isMissing(a) ? a : { ...a, amount: a.amount.startsWith("-") ? a.amount.slice(1) : `-${a.amount}` });
const sub = (a, b) => (isMissing(a) || isMissing(b) ? missing(a?.currency ?? b.currency) : sum([a, negate(b)], a.currency));

/// A ratio of two amounts, or of an amount and a count, as a decimal string with `scale` places;
/// `undefined` (the string) when the divisor is zero, missing when either is missing.
function ratio(numerator, divisor, places = 6) {
  if (isMissing(numerator) || (typeof divisor === "object" && isMissing(divisor))) return "missing";
  if (typeof divisor === "object") {
    const scale = scaleOf([numerator.amount, divisor.amount]);
    const d = toUnits(divisor.amount, scale);
    if (d === 0n) return "undefined";
    return fromUnits(toUnits(numerator.amount, scale + places) / d, places);
  }
  const d = BigInt(divisor);
  if (d === 0n) return "undefined";
  return fromUnits(toUnits(numerator.amount, places) / d, places);
}

// ---------------------------------------------------------------- the work record

/// Build a work record from its parts and validate it against the published schema. Related-party
/// is computed from the declared operators as the ledger would say it, unless given.
function workRecord(input) {
  const { parties } = input;
  const related = input.relatedParty ?? (parties.worker.operator !== null && (
    parties.worker.operator === parties.demander.operator || (parties.judge && parties.worker.operator === parties.judge.operator)));
  const record = {
    schema: WORK_SCHEMA,
    versions: { specification: null, model: null, tokenizer: null, template: null, ...input.versions },
    identity: { tender: null, ledger: null, receiptId: null, envelopeHash: null, gmuMeasured: null, taskUnitsCounted: null, ...input.identity },
    parties: { judge: null, funder: null, payer: null, recorder: null, ...parties },
    workType: input.workType,
    relatedParty: Boolean(related),
    attempts: (input.attempts ?? []).map((a, i) => ({ index: i, retry: i > 0, workId: null, usage: null, quality: null, cost: null, at: null, ...a })),
    quote: { terms: null, ...input.quote },
    payment: { refunds: [], ...input.payment },
    costs: (input.costs ?? []).map((c) => ({ purchaseRef: null, note: null, ...c })),
    ...(input.notes ? { notes: input.notes } : {}),
  };
  const problems = validateWorkRecord(record);
  if (problems.length > 0) throw new Error(`not a work record: ${problems.join("; ")}`);
  return record;
}

/// The record against the schema, and the rules the schema cannot say: no secret, the attempts
/// numbered in order, a retry never the first attempt, the test payment flagged on a test network.
function validateWorkRecord(record) {
  const problems = schemaViolations(workSchema, record);
  const text = JSON.stringify(record);
  for (const secret of [/sk-[A-Za-z0-9]{10,}/, /"privateKey"/, /"apiKey"/, /0x[0-9a-fA-F]{64}"?\s*,\s*"(privateKey|secret)/]) if (secret.test(text)) problems.push(`the record matches ${secret}: no credential enters a record`);
  (record.attempts ?? []).forEach((a, i) => {
    if (a.index !== i) problems.push(`attempts[${i}].index is ${a.index}`);
    if (i === 0 && a.retry) problems.push("the first attempt is not a retry");
  });
  if (record.payment && record.payment.testPayment !== true && record.payment.bounty && /^(85422|11155111|31337)$/.test(String(record.identity?.tender?.chainId ?? ""))) problems.push("a payment on a test network is a test payment");
  return problems;
}

/// The full cost of a record: every cost, failed and retried attempts' costs included, in one currency.
function fullCost(record, currency) {
  const attempts = record.attempts.map((a) => a.cost).filter((c) => c !== null && c !== undefined && c.currency === currency);
  const listed = record.costs.map((c) => c.amount).filter((c) => c.currency === currency);
  return sum([...attempts, ...listed], currency);
}

module.exports = { SPEC_DIR, WORK_SCHEMA, SOURCES, WORK_TYPES, loadSchema, amount, missing, isMissing, sum, sub, negate, ratio, toUnits, fromUnits, workRecord, validateWorkRecord, fullCost };
