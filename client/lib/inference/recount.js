// The recount of a delivery from its envelope and the content (docs/production-service.md 6): the
// hashes up to the commitment, the counts that can be counted again, the published checks, the
// membership of the fixture and whether its content key was counted before. It re-decides a
// delivery; the audit re-decides the ledger; neither is execution evidence. Version 2 (0.2.7,
// V026-05; corrected 0.2.8, V027-05 to 07) answers each question on its own and lets none stand
// for another: the envelope's consistency, the identity of the task - the content given is the
// task the envelope names - its binding to the rule, the evaluator, the limits, the counter and
// the input serialization the profile allows, the membership of the committed set, the quality
// under the published checks, the metering counted again, the counting once. Its local
// qualification is yes only when every one of them is decided and holds; a question that could
// not be decided withholds it and is named, and never becomes a yes. What the ledger did with the
// delivery - the receipt on chain - is a status of its own, reported apart and never implied by
// the local qualification, nor the other way round.
"use strict";

const task = require("./task");
const { evaluate, EVALUATOR } = require("./evaluate");
const measure = require("./measure");
const { checkEnvelope } = require("./envelope");

const SCHEMA = "finchain-pouw.recount/2";

/// Recount one delivery.
///   envelope      - the envelope (finchain-pouw.envelope/2)
///   content       - what the recount needs and can obtain: the document; the reference where it
///                   is revealed; the input text where the serialization is not the default one
///                   (a text whose hash is not the one the envelope committed to is refused)
///   spec, rule    - the specification and the measurement rule the recount uses; the envelope's
///                   binding is checked against them by content, not by name
///   set           - the fixture set the profile version committed, or null: membership not decided
///   counters      - the counters by `name@revision` that can count again
///   countedBefore - the content keys the ledger counted before this delivery, as the audit read
///                   them, or null: the counting once is not decided
///   receipt       - what the audit read of the ledger's acceptance of this work, or null: not
///                   verified here (the on-chain production module is not delivered)
/// Returns the record: every dimension with its verdict, the findings, the local qualification,
/// and the chain receipt status apart.
function recount({ envelope, content = {}, spec, rule, set = null, counters = {}, countedBefore = null, retired = new Set(), receipt = null }) {
  const findings = [];
  const note = (what, stated, recomputed) => findings.push({ what, stated: String(stated), recomputed: String(recomputed) });
  const undecided = [];
  const dim = {};

  // 1. the envelope's own consistency
  const integrity = checkEnvelope(envelope);
  for (const f of integrity) findings.push({ what: `envelope: ${f.what}`, stated: f.found, recomputed: f.expected });
  dim.integrity = { verdict: integrity.length === 0 ? "consistent" : "inconsistent", findings: integrity.length };

  // 2. the binding: what the envelope was made under against what this recount uses, by content
  const bind = [];
  const bound = (what, stated, local, ok) => bind.push({ what, stated: String(stated), recount: String(local), ok });
  const er = envelope.domain?.measurementRule ?? {};
  const localRule = measure.ruleIdentity(rule);
  bound("measurement rule (schema, version, content hash)", `${er.schema}@${er.version} ${er.sha256}`, `${localRule.schema}@${localRule.version} ${localRule.sha256}`, er.schema === localRule.schema && er.version === localRule.version && er.sha256 === localRule.sha256);
  const ee = envelope.domain?.evaluator ?? {};
  const ev2 = envelope.verification?.evaluator ?? {};
  bound("evaluator", `${ee.name}@${ee.version} (verification: ${ev2.name}@${ev2.version})`, `${EVALUATOR.name}@${EVALUATOR.version}`, ee.name === EVALUATOR.name && ee.version === EVALUATOR.version && ev2.name === EVALUATOR.name && ev2.version === EVALUATOR.version);
  const el = envelope.specification?.limits ?? {};
  bound("limits", JSON.stringify(el), JSON.stringify({ inputLimit: rule.inputLimit, outputLimit: rule.outputLimit, outputLimitBytes: spec.outputLimitBytes }), el.inputLimit === rule.inputLimit && el.outputLimit === rule.outputLimit && el.outputLimitBytes === spec.outputLimitBytes);
  bound("specification (instruction hash, schema hash)", `${envelope.specification?.instruction} ${envelope.specification?.schema}`, `${spec.instructionHash} ${spec.schemaHash}`, envelope.specification?.instruction === spec.instructionHash && envelope.specification?.schema === spec.schemaHash);
  const ec = envelope.domain?.canonicalization ?? {};
  bound("canonicalization rules", JSON.stringify(ec), JSON.stringify(task.RULES), ["text", "result", "task"].every((k) => ec[k] === task.RULES[k]));
  const u = envelope.usage ?? {};
  const named = u.input_tokens?.counter ?? null;
  const counter = named ? counters[`${named.name}@${named.revision}`] ?? null : null;
  // a counter the recount does not have is a count it cannot make again (undecided), not a mismatch
  bound("counter", named ? `${named.name}@${named.revision}` : "none named", counter ? `${counter.name}@${counter.revision}` : "not available to this recount", named === null ? false : counter !== null ? true : null);
  // the input serialization: one the profile allows, rebuilt by the recount from the
  // specification and the document, and its hash the one the envelope commits to. A text handed to
  // the recount is never what is counted (V027-06): the recount makes the text itself, and a
  // serialization the profile does not allow is not an input of the profile, whatever text and
  // hash are offered for it
  const ser = envelope.specification?.inputSerialization ?? {};
  let inputText = null;
  let ignoredInput = null;
  if (content.inputText !== undefined && content.inputText !== null) ignoredInput = { hash: task.keccak(content.inputText), bytes: Buffer.byteLength(content.inputText, "utf8"), reason: "a text given to the recount is not counted: the committed serialization is rebuilt from the specification and the document" };
  if (!measure.ALLOWED_SERIALIZATIONS.includes(ser.template)) bound("input serialization", `${ser.template} ${ser.hash}`, `not one profile version 1 allows (${measure.ALLOWED_SERIALIZATIONS.join(", ")})`, false);
  else if (typeof content.document === "string") {
    const local = measure.inputSerialization(spec, content.document, ser.template);
    inputText = local.hash === ser.hash ? local.text : null;
    bound("input serialization", `${ser.template} ${ser.hash}`, `${local.template} ${local.hash} (rebuilt)`, local.hash === ser.hash);
  } else bound("input serialization", `${ser.template} ${ser.hash}`, "no document to rebuild it from", null);
  const bindingOk = bind.every((b) => b.ok === true);
  dim.binding = { verdict: bindingOk ? "bound" : bind.some((b) => b.ok === false) ? "mismatch" : "undecided", checks: bind };
  for (const b of bind) if (b.ok === false) note(`binding: ${b.what}`, b.stated, b.recount);
  if (!bindingOk) undecided.push(...bind.filter((b) => b.ok !== true).map((b) => `binding: ${b.what}`));

  // 3. the task: the content given is the task the envelope names - the same content key and the
  // same task description from the document - and a difference decides (V027-05): a recount of
  // another document is a recount of another task, whatever it finds
  if (typeof content.document !== "string") { undecided.push("document"); dim.task = { verdict: "undecided", reason: "no document" }; } else {
    const { description, contentKey } = task.taskDescription(spec, content.document);
    const sameKey = contentKey === envelope.work.contentKey;
    if (!sameKey) note("contentKey from the document", envelope.work.contentKey, contentKey);
    let sameDescription = true;
    for (const k of ["instruction", "schema", "document"]) if (description[k] !== envelope.specification?.taskDescription?.[k]) { sameDescription = false; note(`taskDescription.${k}`, envelope.specification?.taskDescription?.[k], description[k]); }
    dim.task = { verdict: sameKey && sameDescription ? "same" : "differs", contentKey: envelope.work.contentKey, fromDocument: contentKey };
  }

  // 4. membership of the committed set, and the reference's commitment
  let membership = null;
  if (set === null) { dim.membership = { verdict: "undecided", reason: "no fixture set given: the profile version's commitment was not available to this recount" }; undecided.push("fixture set"); } else {
    const fixture = task.memberOf(set, envelope.work.contentKey);
    membership = { set: set.name, root: set.root, member: fixture !== null, fixture: fixture ? fixture.id : null, commitmentMatches: null, retired: fixture ? fixture.retired || retired.has(fixture.contentKey.toLowerCase()) : null };
    if (fixture === null) findings.push({ what: "membership", stated: "a task unit of the profile", recomputed: `not a member of ${set.name} (reason not-a-task-unit)` });
    else if (content.reference !== undefined && content.reference !== null) {
      const c = task.referenceCommitment(content.reference, fixture.salt ?? content.salt);
      membership.commitmentMatches = c === fixture.commitment;
      if (!membership.commitmentMatches) note(`reference commitment of ${fixture.id}`, fixture.commitment, c);
    }
    if (membership.retired) findings.push({ what: "retired", stated: "new work", recomputed: `${fixture.id} is retired: its answer was published before` });
    dim.membership = { verdict: fixture === null ? "not-a-member" : membership.retired ? "retired" : membership.commitmentMatches === false ? "commitment-differs" : "member", ...membership };
  }

  // 5. the checks again, on the content
  let evaluation = null;
  if (typeof content.document !== "string") dim.quality = { verdict: "undecided", reason: "no document" };
  else {
    const reference = content.reference === undefined ? null : content.reference;
    evaluation = evaluate(spec, { delivered: envelope.delivery.deliveredText, document: content.document, reference, outcome: envelope.delivery.outcome });
    const stated = envelope.verification?.verdict;
    const same = evaluation.verdict === stated || (evaluation.verdict === "accepted-pending-reference" && stated === "accepted" && reference === null);
    if (!same) note("verdict", `${stated} (${envelope.verification?.reason})`, `${evaluation.verdict} (${evaluation.reason})`);
    if (evaluation.canonicalHash !== null && evaluation.canonicalHash !== envelope.delivery.canonicalHash) note("canonicalHash", envelope.delivery.canonicalHash, evaluation.canonicalHash);
    if (reference === null && stated === "accepted") undecided.push("reference");
    dim.quality = { verdict: evaluation.verdict === "accepted" ? "accepted" : evaluation.verdict === "accepted-pending-reference" ? "pending-reference" : "rejected", under: `${EVALUATOR.name}@${EVALUATOR.version}`, evaluation };
  }

  // 6. the counts that can be counted again, with the counter the envelope names, on the text the
  // envelope committed to and no other
  let counts = null;
  if (!u.input_tokens || !Number.isInteger(u.input_tokens.count)) { dim.metering = { verdict: "undecided", reason: "the envelope has no input_tokens count" }; undecided.push("usage.input_tokens"); } else if (counter === null) { dim.metering = { verdict: "undecided", reason: `the counter ${named.name}@${named.revision} is not available to this recount` }; undecided.push(`counter ${named.name}@${named.revision}`); } else if (inputText === null) { dim.metering = { verdict: "undecided", reason: "the committed input serialization could not be reproduced" }; undecided.push("input serialization"); } else {
    const input = counter.count(inputText).count;
    const delivery = envelope.delivery.canonicalText === null || envelope.delivery.canonicalText === undefined ? null : counter.count(envelope.delivery.canonicalText).count;
    counts = { input_tokens: input, canonical_delivery_tokens: delivery, counter: { name: counter.name, revision: counter.revision, standIn: counter.standIn }, serialization: ser.template };
    let differs = false;
    if (input !== u.input_tokens.count) { note("input_tokens", u.input_tokens.count, input); differs = true; }
    if (delivery !== (u.canonical_delivery_tokens?.count ?? null)) { note("canonical_delivery_tokens", u.canonical_delivery_tokens?.count ?? null, delivery); differs = true; }
    dim.metering = { verdict: differs ? "differs" : "recounted", counts, ...(ignoredInput ? { ignoredInput } : {}) };
  }

  // 7. counting once: the key free before this delivery, the set's member, not retired - from the
  // history the audit read; without it, not decided
  const key = String(envelope.work.contentKey).toLowerCase();
  const member = set === null ? null : dim.membership.verdict === "member";
  if (countedBefore === null) { dim.counting = { verdict: "undecided", reason: "the content keys counted before were not given (the audit's reading of the ledger)" }; undecided.push("counted-before history"); } else if (countedBefore.has(key)) dim.counting = { verdict: "counted-before", reason: "duplicate-contribution" };
  else if (member === false) dim.counting = { verdict: "not-counted", reason: dim.membership.verdict === "retired" ? "retired-fixture" : "not-a-task-unit" };
  else if (member === null) { dim.counting = { verdict: "undecided", reason: "membership not decided" }; }
  else dim.counting = { verdict: "counts", reason: null };

  // 8. the units, and the local qualification: every dimension decided and holding, or no
  const accepted = dim.quality.verdict === "accepted";
  // the units are the rule's: computed only under the rule the envelope was made under (bound), of
  // the task the envelope names (same), and only when the delivery was accepted, its counts made
  // again and its counting once decided. A recount of other content keeps its diagnostic values
  // in the dimensions and yields no units of the task
  const complete = dim.binding.verdict === "bound" && dim.task.verdict === "same" && accepted && dim.metering.verdict === "recounted" && dim.counting.verdict === "counts";
  const units = complete ? measure.units(rule, { inputTokens: counts.input_tokens, canonicalDeliveryTokens: counts.canonical_delivery_tokens ?? 0, accepted: true, counts: true }) : null;
  const holds = { integrity: dim.integrity.verdict === "consistent", task: dim.task.verdict === "same", binding: dim.binding.verdict === "bound", membership: dim.membership.verdict === "member", quality: accepted, metering: dim.metering.verdict === "recounted", counting: dim.counting.verdict === "counts" };
  const decidedNo = Object.entries(holds).filter(([k, ok]) => !ok && !["undecided", "pending-reference"].includes(dim[k].verdict)).map(([k]) => k);
  const notDecided = Object.entries(dim).filter(([, d]) => ["undecided", "pending-reference"].includes(d.verdict)).map(([k]) => k);
  const localQualification = decidedNo.length > 0 ? "not qualified" : notDecided.length > 0 ? "withheld" : "qualified";
  // 9. the receipt on chain: a status of its own, what the audit read or not verified here; it is
  // not a dimension of the local qualification and the local qualification says nothing about it
  const chainReceiptStatus = receipt === null
    ? { verdict: "not-verified", statement: "this recount did not read the ledger: whether the delivery was accepted and recorded on chain is not decided here, and nothing in this record says it was" }
    : { verdict: receipt.verdict ?? "read", ...receipt };
  return {
    schema: SCHEMA, envelopeHash: envelope.envelopeHash, contentKey: envelope.work?.contentKey ?? null,
    dimensions: dim, findings, undecided, units, localQualification, chainReceiptStatus,
    because: localQualification === "qualified" ? "every dimension decided and holding" : localQualification === "not qualified" ? `decided against in ${decidedNo.join(", ")}` : `not decided: ${notDecided.join(", ")} (${undecided.join("; ")})`,
    reading: [
      "The recount re-decides one delivery from the chain's commitments and the content: it is not the audit of the ledger, and it is not execution evidence.",
      "Each dimension is decided on its own - the envelope's consistency, the identity of the task (the content given is the task the envelope names), its binding to the rule, the evaluator, the limits, the counter and the input serialization the profile allows (by content, not by name), the membership of the committed set, the quality under the published checks, the metering counted again on the rebuilt input text, and the counting once from the history the audit read - and none stands for another. localQualification qualified means every one of them was decided and holds; withheld means one was not decided, and names it; not qualified means one was decided against.",
      "chainReceiptStatus is what the ledger did with the delivery, as the audit read it, or not-verified where this recount did not read the ledger. It is not a dimension of the local qualification: a delivery qualified here may have no receipt, and a receipt on chain does not make a delivery qualified here.",
      "A count made again is made with the counter the envelope names on the serialization the profile allows, rebuilt from the specification and the document; a text given to the recount is never what is counted. A count the public counter cannot make - the provider's report - is not recounted and is held as declared.",
      "An envelope that agrees with itself shows that it was made under some rule; the binding shows whether that rule is the one this recount holds, and an envelope's own statement of its rule is bound by the rule's content hash, not its name.",
      ...(counts?.counter.standIn ? [measure.standInCounter.statement] : []),
    ],
  };
}

module.exports = { SCHEMA, recount };
