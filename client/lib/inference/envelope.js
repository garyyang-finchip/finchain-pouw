// The evidence envelope of one delivery (docs/production-service.md 4; genesis-mining-mvp.md 14.3):
// a JSON document in canonical form, identified by its hash, kept off chain, its hash committed on
// chain. The builder puts what each field group holds in the first profile; the check re-derives
// every hash the envelope states from the content it carries. Payment credentials, private keys
// and API secrets never enter an envelope.
"use strict";

// The statements an envelope makes about stand-ins (0.3.5). Envelopes of 0.3.4 and earlier made one
// statement for both, which is true only of a stand-in supply; `checkEnvelope` still takes it there.
const COUNTER_STATEMENT = "The public counter is a stand-in: no count it gives is a count of any model's tokens.";
const SUPPLY_STATEMENT = "The supply is a stand-in: no model produced the output.";
const LEGACY_STATEMENT_START = "The counter and the supply are stand-ins";
// Off a test network the bounty is real value (0.3.8, decisions A91): the envelope of a controlled
// fixture there says whose it is. The test networks are those the work records name as such.
const OWNER_PAYMENT_STATEMENT = "Off a test network the bounty is real value, and it moves between keys of the owner who runs the controlled fixture: an internal transfer, never income.";
const TEST_CHAINS = ["85422", "11155111", "31337"];
const onTestChain = (chainId) => TEST_CHAINS.includes(String(chainId));

const { ethers } = require("ethers");
const { canonicalize, without } = require("../canonical");
const task = require("./task");
const measure = require("./measure");
const { EVALUATOR } = require("./evaluate");

// version 2 (0.2.7): the measurement rule bound by its content hash, the input serialization
// committed by name and hash, the usage counts required of a completed delivery (V026-05). No
// envelope of version 1 was committed on chain or published as evidence.
const SCHEMA = "finchain-pouw.envelope/2";
const ROLE = "intelligence-producer";
const SUPPLY_FORMS = ["external-service", "operated-model", "stand-in"];
const FACT_STATUS = ["declared", "verified", "provider-attested"];
const AVAILABILITY = ["public", "controlled-access", "commitment-only"];
const PAYMENT_STATES = ["unpaid", "accepted", "paid", "credited", "withdrawn", "unknown"];

const keccak = task.keccak;

/// The hash of an envelope: keccak256 of the canonical text of everything but envelopeHash.
const envelopeHash = (env) => keccak(canonicalize(without(env, ["envelopeHash"])));

/// Build the envelope of one delivery. `evaluation` is the evaluator's result for the delivered
/// text; `usage` the measurement records; `input` the serialization the counter was given
/// (measure.inputSerialization: its name and the hash of the text); the rest names the order,
/// the supply, the funding and the payment as the parties state them. Nothing is verified here:
/// `checkEnvelope` does that.
function build({
  chainId, ledger, profileVersion = 1, rule, spec,
  requestId, tender, parentWork = null, worker, demander, operators = { worker: null, demander: null },
  document, model = null, tokenizer = null, template = null, serving = null, input,
  supply, usage, delivered, evaluation, requestedAt, deliveredAt, outcome = "completed",
  settlementPath, funding, payment, availability, signature = null,
}) {
  if (!SUPPLY_FORMS.includes(supply.form)) throw new Error(`supply.form is ${SUPPLY_FORMS.join(", ")}`);
  for (const f of supply.facts ?? []) if (!FACT_STATUS.includes(f.status)) throw new Error(`a supply fact's status is ${FACT_STATUS.join(", ")}`);
  if (!AVAILABILITY.includes(availability.access)) throw new Error(`availability.access is ${AVAILABILITY.join(", ")}`);
  if (!PAYMENT_STATES.includes(payment.bounty.state)) throw new Error(`payment.bounty.state is ${PAYMENT_STATES.join(", ")}`);
  for (const k of ["modelServiceFundedBy", "route"]) if (funding[k] === undefined) throw new Error(`funding.${k} is required`);
  if (!input || typeof input.template !== "string" || !/^0x[0-9a-f]{64}$/.test(input.hash ?? "")) throw new Error("input is the serialization the counter was given: its template name and the hash of its text (measure.inputSerialization)");
  if (!measure.ALLOWED_SERIALIZATIONS.includes(input.template)) throw new Error(`the serialization ${input.template} is not one profile version 1 allows (${measure.ALLOWED_SERIALIZATIONS.join(", ")}): the envelope is not built`);
  if (outcome === "completed" && (!usage?.input_tokens || !Number.isInteger(usage.input_tokens.count))) throw new Error("a completed delivery's usage has input_tokens with its count");
  const { description, contentKey } = task.taskDescription(spec, document);
  const env = {
    schema: SCHEMA,
    domain: {
      chainId: String(chainId), ledger, profile: "g1.inference", profileVersion, evaluator: evaluation.evaluator ?? EVALUATOR,
      measurementRule: measure.ruleIdentity(rule), canonicalization: task.RULES,
    },
    work: {
      requestId, workId: task.workId(chainId, tender.contract, tender.tokenId, tender.submissionId), contentKey,
      tender: { contract: tender.contract, tokenId: String(tender.tokenId), submissionId: String(tender.submissionId) },
      parentWork, role: ROLE, worker, demander, operators: { worker: operators.worker ?? null, demander: operators.demander ?? null },
    },
    specification: {
      instruction: spec.instructionHash, schema: spec.schemaHash, taskDescription: description,
      model, tokenizer, template, serving,
      inputSerialization: { template: input.template, hash: input.hash },
      limits: { inputLimit: rule.inputLimit, outputLimit: rule.outputLimit, outputLimitBytes: spec.outputLimitBytes },
    },
    supply: { form: supply.form, provider: supply.provider ?? null, facts: supply.facts ?? [] },
    usage,
    delivery: {
      deliveredText: delivered, deliveredHash: keccak(delivered), canonicalText: evaluation.canonical, canonicalHash: evaluation.canonicalHash,
      outcome, requestedAt, deliveredAt,
    },
    verification: {
      evaluator: evaluation.evaluator ?? EVALUATOR, checks: evaluation.checks, verdict: evaluation.verdict, reason: evaluation.reason,
      evidence: [
        { proposition: "metering", claim: "input_tokens and canonical_delivery_tokens", class: "independently-evaluated", mechanism: `the public counter ${usage.input_tokens.counter?.name ?? "none"}@${usage.input_tokens.counter?.revision ?? ""} on the public content`, doesNotShow: "anything about the tokens that were generated" },
        { proposition: "metering", claim: "generated_tokens and cached_input_tokens", class: usage.generated_tokens?.origin === "provider-report" ? "provider-attested-or-declared" : usage.generated_tokens === null ? "none" : "declared", mechanism: "the provider's or the operator's report", doesNotShow: "that the named model ran; that the worker operates hardware" },
        { proposition: "quality", claim: "the delivery passed the published checks", class: "independently-evaluated", mechanism: `${EVALUATOR.name}@${EVALUATOR.version} on the content`, doesNotShow: "correctness beyond the checks; for a fixture, that the reference is right" },
        { proposition: "execution", claim: "the named model produced the output", class: supply.form === "stand-in" ? "none" : "declared", mechanism: "the worker's statement", doesNotShow: "execution: the first increment has no execution evidence" },
        { proposition: "origin", claim: "demand", class: "none", mechanism: "the procurement is controlled and labelled", doesNotShow: "that anyone needed the result" },
      ],
      settlementPath, dispute: null,
    },
    funding: { modelServiceFundedBy: funding.modelServiceFundedBy, route: funding.route, purchaseRef: funding.purchaseRef ?? null },
    payment: {
      bounty: { asset: payment.bounty.asset, amount: String(payment.bounty.amount), payer: payment.bounty.payer, recipient: payment.bounty.recipient, state: payment.bounty.state },
      modelCost: payment.modelCost ?? null, gas: payment.gas ?? null,
    },
    availability: { encoding: "utf-8", access: availability.access, kept: availability.kept ?? null, workerSignature: signature, missing: availability.missing ?? [] },
    statements: [
      "A controlled fixture demonstrates the procedure; it is not evidence of external demand.",
      "A payment on a test network is a test payment and never income.",
      // the counter and the supply are stated each for itself (0.3.5): a model's delivery counted by
      // the stand-in counter says the first and never the second
      ...(usage.input_tokens.counter?.standIn ? [COUNTER_STATEMENT] : []),
      ...(supply.form === "stand-in" ? [SUPPLY_STATEMENT] : []),
      ...(onTestChain(chainId) ? [] : [OWNER_PAYMENT_STATEMENT]),
    ],
  };
  env.envelopeHash = envelopeHash(env);
  return env;
}

/// Re-derive what the envelope states from what it carries: the hashes of the delivered text, the
/// canonical result, the task description and the envelope; the work id; the labels of stand-ins;
/// and the form of each group. Returns the findings; an empty list is a consistent envelope.
function checkEnvelope(env) {
  const findings = [];
  const note = (what, expected, found) => findings.push({ what, expected: String(expected), found: String(found) });
  if (env.schema !== SCHEMA) note("schema", SCHEMA, env.schema);
  const hash = envelopeHash(env);
  if (hash !== env.envelopeHash) note("envelopeHash", hash, env.envelopeHash);
  const d = env.delivery ?? {};
  if (keccak(d.deliveredText ?? "") !== d.deliveredHash) note("delivery.deliveredHash", keccak(d.deliveredText ?? ""), d.deliveredHash);
  if (d.canonicalText !== null && d.canonicalText !== undefined) {
    let parsed = null;
    try { parsed = JSON.parse(d.deliveredText); } catch { parsed = undefined; }
    if (parsed === undefined) note("delivery.canonicalText", "none: the delivered text is not JSON", d.canonicalText);
    else {
      const c = task.canonicalResult(parsed);
      if (c.text !== d.canonicalText) note("delivery.canonicalText", c.text, d.canonicalText);
      if (c.hash !== d.canonicalHash) note("delivery.canonicalHash", c.hash, d.canonicalHash);
    }
  }
  const w = env.work ?? {};
  const key = keccak(canonicalize(env.specification?.taskDescription ?? {}));
  if (key !== w.contentKey) note("work.contentKey", key, w.contentKey);
  if (env.specification?.taskDescription?.instruction !== env.specification?.instruction) note("specification.taskDescription.instruction", env.specification?.instruction, env.specification?.taskDescription?.instruction);
  if (env.specification?.taskDescription?.schema !== env.specification?.schema) note("specification.taskDescription.schema", env.specification?.schema, env.specification?.taskDescription?.schema);
  try {
    const id = task.workId(BigInt(env.domain.chainId), w.tender.contract, BigInt(w.tender.tokenId), BigInt(w.tender.submissionId));
    if (id !== w.workId) note("work.workId", id, w.workId);
  } catch (e) { note("work.workId", "derivable from chainId, tender contract, tokenId, submissionId", e.message); }
  if (w.role !== ROLE) note("work.role", ROLE, w.role);
  const u = env.usage ?? {};
  for (const name of ["input_tokens", "canonical_delivery_tokens"]) {
    const c = u[name];
    if (c === null || c === undefined) {
      // a completed delivery was counted: a count absent is a count missing, not a count of nothing
      if (d.outcome === "completed" && (name === "input_tokens" || (d.canonicalText !== null && d.canonicalText !== undefined))) note(`usage.${name}`, "a count with its counter and origin", "absent");
      continue;
    }
    if (!c.counter || !c.origin || !Number.isInteger(c.count)) note(`usage.${name}`, "a count with its counter and origin", JSON.stringify(c));
    else if (c.counter.standIn && c.origin !== "stand-in") note(`usage.${name}.origin`, "stand-in", c.origin);
  }
  if (u.rule && env.domain?.measurementRule && (u.rule.schema !== env.domain.measurementRule.schema || u.rule.version !== env.domain.measurementRule.version)) note("usage.rule", JSON.stringify({ schema: env.domain.measurementRule.schema, version: env.domain.measurementRule.version }), JSON.stringify(u.rule));
  const r = env.domain?.measurementRule ?? {};
  if (!/^[0-9a-f]{64}$/.test(r.sha256 ?? "")) note("domain.measurementRule.sha256", "the rule's content hash", r.sha256);
  const ser = env.specification?.inputSerialization ?? {};
  if (typeof ser.template !== "string" || !/^0x[0-9a-f]{64}$/.test(ser.hash ?? "")) note("specification.inputSerialization", "the serialization's name and the hash of its text", JSON.stringify(ser));
  else if (!measure.ALLOWED_SERIALIZATIONS.includes(ser.template)) note("specification.inputSerialization.template", `one of ${measure.ALLOWED_SERIALIZATIONS.join(", ")}`, ser.template);
  const st = env.statements ?? [];
  const legacy = st.some((x) => typeof x === "string" && x.startsWith(LEGACY_STATEMENT_START));
  const standInSupply = env.supply?.form === "stand-in";
  if (u.input_tokens?.counter?.standIn && !st.includes(COUNTER_STATEMENT) && !(legacy && standInSupply)) note("statements", "the stand-in counter's statement", "absent");
  if (standInSupply && !st.includes(SUPPLY_STATEMENT) && !legacy) note("statements", "the stand-in supply's statement", "absent");
  if (!standInSupply && (legacy || st.includes(SUPPLY_STATEMENT))) note("statements", "no statement that no model produced the output, the supply being no stand-in", "such a statement");
  if (env.domain?.chainId !== undefined && !onTestChain(env.domain.chainId) && !st.includes(OWNER_PAYMENT_STATEMENT)) note("statements", "off a test network, the statement that the bounty is the owner's internal transfer", "absent");
  if (env.verification?.verdict === "accepted" && !(env.verification.checks?.C1?.ok && env.verification.checks?.C2?.ok && env.verification.checks?.C3?.ok)) note("verification.verdict", "accepted only with C1, C2 and C3 ok", JSON.stringify(env.verification.checks));
  if (env.verification?.verdict !== "accepted" && env.verification?.reason === null && env.verification?.verdict !== "accepted-pending-reference") note("verification.reason", "a published reason for a rejection", "null");
  for (const [group, member] of [["funding", "modelServiceFundedBy"], ["payment", "bounty"], ["availability", "access"]]) if (env[group]?.[member] === undefined) note(`${group}.${member}`, "present", "absent");
  const text = JSON.stringify(env);
  for (const secret of [/sk-[A-Za-z0-9]{10,}/, /"privateKey"/, /"apiKey"/]) if (secret.test(text)) note("secrets", "none", `the envelope matches ${secret}`);
  return findings;
}

/// An envelope the worker serves (M6, P168: a cell publishes it under its documents endpoint):
/// fetched from an HTTPS URL, parsed, and nothing else - `checkEnvelope` and the reveal's hash judge
/// it. `fetchImpl` is the platform's fetch unless given.
async function fetchEnvelope(url, { fetchImpl = globalThis.fetch, maxBytes = 1 << 20 } = {}) {
  if (!/^https:\/\//i.test(String(url))) throw new Error("an envelope is fetched from an HTTPS URL");
  if (typeof fetchImpl !== "function") throw new Error("no fetch available to read a served envelope");
  const res = await fetchImpl(url, { redirect: "error" });
  if (!res.ok) throw new Error(`fetching the envelope: HTTP ${res.status}`);
  const text = await res.text();
  if (Buffer.byteLength(text, "utf8") > maxBytes) throw new Error(`the served envelope is over ${maxBytes} bytes`);
  let env;
  try { env = JSON.parse(text); } catch (e) { throw new Error(`the served envelope is not JSON: ${e.message}`); }
  if (!env || env.schema !== SCHEMA) throw new Error(`the served document is not a ${SCHEMA}`);
  return env;
}

module.exports = { SCHEMA, ROLE, SUPPLY_FORMS, FACT_STATUS, AVAILABILITY, PAYMENT_STATES, COUNTER_STATEMENT, SUPPLY_STATEMENT, OWNER_PAYMENT_STATEMENT, TEST_CHAINS, envelopeHash, build, checkEnvelope, fetchEnvelope };
