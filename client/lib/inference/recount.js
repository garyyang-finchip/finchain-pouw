// The recount of a delivery from its envelope and the content (docs/production-service.md 6): the
// hashes up to the commitment, the counts that can be counted again, the published checks, the
// membership of the fixture and whether its content key was counted before. It re-decides a
// delivery; the audit re-decides the ledger; neither is execution evidence. Where the content
// cannot be obtained the delivery is unauditable under the profile and its qualification is
// withheld (genesis-mining-mvp.md 14.8).
"use strict";

const task = require("./task");
const { evaluate } = require("./evaluate");
const measure = require("./measure");
const { checkEnvelope } = require("./envelope");

const SCHEMA = "finchain-pouw.recount/1";

/// Recount one delivery. `content` holds what the recount needs and can obtain: the document, the
/// reference where it is revealed; `set` the fixture set the profile version committed (or null:
/// then membership is not decided); `counters` the counters by `name@revision` that can count
/// again; `countedBefore` the content keys the ledger counted before this delivery, as the audit
/// read them. Returns the findings and the recount's own figures.
function recount({ envelope, content = {}, spec, rule, set = null, counters = {}, countedBefore = new Set(), retired = new Set() }) {
  const findings = [];
  const note = (what, stated, recomputed) => findings.push({ what, stated: String(stated), recomputed: String(recomputed) });
  const missing = [];
  const out = { schema: SCHEMA, envelopeHash: envelope.envelopeHash, contentKey: envelope.work?.contentKey ?? null, findings, missing, integrity: null, membership: null, evaluation: null, counts: null, units: null, counting: null, qualification: null };

  // 1. the envelope's own consistency
  out.integrity = checkEnvelope(envelope);
  for (const f of out.integrity) findings.push({ what: `envelope: ${f.what}`, stated: f.found, recomputed: f.expected });

  // 2. the task from the content: the same key the envelope names
  if (typeof content.document !== "string") missing.push("document");
  else {
    const { description, contentKey } = task.taskDescription(spec, content.document);
    if (contentKey !== envelope.work.contentKey) note("contentKey from the document", envelope.work.contentKey, contentKey);
    for (const k of ["instruction", "schema", "document"]) if (description[k] !== envelope.specification?.taskDescription?.[k]) note(`taskDescription.${k}`, envelope.specification?.taskDescription?.[k], description[k]);
  }

  // 3. membership of the committed set, and the reference's commitment
  if (set !== null) {
    const fixture = task.memberOf(set, envelope.work.contentKey);
    out.membership = { set: set.name, root: set.root, member: fixture !== null, fixture: fixture ? fixture.id : null, commitmentMatches: null, retired: fixture ? fixture.retired || retired.has(fixture.contentKey.toLowerCase()) : null };
    if (fixture === null) findings.push({ what: "membership", stated: "a task unit of the profile", recomputed: `not a member of ${set.name} (reason not-a-task-unit)` });
    else if (content.reference !== undefined && content.reference !== null) {
      const c = task.referenceCommitment(content.reference, fixture.salt ?? content.salt);
      out.membership.commitmentMatches = c === fixture.commitment;
      if (!out.membership.commitmentMatches) note(`reference commitment of ${fixture.id}`, fixture.commitment, c);
    }
    if (out.membership.retired) findings.push({ what: "retired", stated: "new work", recomputed: `${fixture.id} is retired: its answer was published before` });
  }

  // 4. the checks again, on the content
  if (typeof content.document === "string") {
    const reference = content.reference === undefined ? null : content.reference;
    out.evaluation = evaluate(spec, { delivered: envelope.delivery.deliveredText, document: content.document, reference, outcome: envelope.delivery.outcome });
    const stated = envelope.verification?.verdict;
    const same = out.evaluation.verdict === stated || (out.evaluation.verdict === "accepted-pending-reference" && stated === "accepted" && reference === null);
    if (!same) note("verdict", `${stated} (${envelope.verification?.reason})`, `${out.evaluation.verdict} (${out.evaluation.reason})`);
    if (out.evaluation.canonicalHash !== null && out.evaluation.canonicalHash !== envelope.delivery.canonicalHash) note("canonicalHash", envelope.delivery.canonicalHash, out.evaluation.canonicalHash);
    if (reference === null && stated === "accepted") missing.push("reference");
  }

  // 5. the counts that can be counted again, with the counter the envelope names
  const u = envelope.usage ?? {};
  const named = u.input_tokens?.counter;
  const counter = named ? counters[`${named.name}@${named.revision}`] ?? null : null;
  if (named && counter === null) missing.push(`counter ${named.name}@${named.revision}`);
  if (counter && typeof content.document === "string") {
    const inputText = content.inputText ?? `${spec.instruction}\n${JSON.stringify(spec.schema)}\n${content.document}`;
    const input = counter.count(inputText).count;
    const delivery = envelope.delivery.canonicalText === null ? null : counter.count(envelope.delivery.canonicalText).count;
    out.counts = { input_tokens: input, canonical_delivery_tokens: delivery, counter: { name: counter.name, revision: counter.revision, standIn: counter.standIn } };
    if (input !== u.input_tokens.count) note("input_tokens", u.input_tokens.count, input);
    if (delivery !== (u.canonical_delivery_tokens?.count ?? null)) note("canonical_delivery_tokens", u.canonical_delivery_tokens?.count ?? null, delivery);
  }

  // 6. counting once: the key free before this delivery, the set's member, not retired
  const key = String(envelope.work.contentKey).toLowerCase();
  const takenBefore = countedBefore.has(key);
  const member = set === null ? null : out.membership.member && !out.membership.retired;
  out.counting = { countedBefore: takenBefore, counts: !takenBefore && member !== false, reason: takenBefore ? "duplicate-contribution" : member === false ? (out.membership.retired ? "retired-fixture" : "not-a-task-unit") : null };

  // 7. the units, and the qualification
  const accepted = out.evaluation ? out.evaluation.verdict === "accepted" : null;
  if (out.counts && accepted !== null) {
    out.units = measure.units(rule, { inputTokens: out.counts.input_tokens, canonicalDeliveryTokens: out.counts.canonical_delivery_tokens ?? 0, accepted, counts: out.counting.counts });
  }
  out.qualification = missing.length > 0 ? "unauditable: withheld" : findings.length > 0 ? "differs" : accepted && out.counting.counts ? "qualified" : "not qualified";
  out.reading = [
    "The recount re-decides one delivery from the chain's commitments and the content: it is not the audit of the ledger, and it is not execution evidence.",
    "A count made again is made with the counter the envelope names; a count the public counter cannot make - the provider's report - is not recounted and is held as declared.",
    "unauditable means content the recount needed could not be obtained (missing says which): the delivery's qualification under the profile is withheld, and nothing is concluded about it.",
    ...(out.counts?.counter.standIn ? [measure.standInCounter.statement] : []),
  ];
  return out;
}

module.exports = { SCHEMA, recount };
