// ECO-3, profile version 2: the acceptance of an infrastructure service under one order, off chain
// (docs/infrastructure-services.md). An order says what is bought - RPC, state verification at fixed blocks, a
// standby, an audit - for a window, with a budget fixed before anyone delivers, the providers it admitted and how
// their units are counted. A provider's evidence counts only as far as signatures bind it: what the purchaser's
// probers observed counts when every prober of the order signed its attestation for that provider; an answer counts
// when the provider committed to it, the purchaser's key received the commitment before the order's commitBy, and
// the answer agrees with the reference the purchaser revealed after it; a takeover is authorized only by a signature
// of one of the order's authorizers, for that provider, target and action, at that time. The accepted units are
// counted on operators or on verified instances, never on addresses, and the budget is split by them under a cap per
// operator, the rest kept. Nothing here sends, holds or issues anything; it is not yet the acceptance of a real
// payment (decisions.md 44).
"use strict";

const fs = require("fs");
const path = require("path");
const jsonschema = require("../jsonschema");
const { parseStrict } = require("../json");
const { toUnits, fromUnits } = require("../economics/records");
const rec = require("./records");

const SPEC_DIR = path.join(__dirname, "..", "..", "..", "specs", "infra", "2");
const load = (name) => jsonschema.compile(parseStrict(fs.readFileSync(path.join(SPEC_DIR, `${name}.schema.json`), "utf8")), name);
const ORDER = load("service-order");
const EVIDENCE = load("evidence");
const REVEAL = load("reveal");
const SHARE_SCALE = 6; // shares and thresholds are compared at six decimal places
const SUBMITTED = new Set(["state-verification", "audit"]);
const PROBED = new Set(["rpc", "standby"]);

function validate(schema, value, what) {
  const issues = jsonschema.violations(schema, value);
  if (issues.length > 0) throw new Error(`${what} is not valid: ${issues.slice(0, 5).join("; ")}`);
}

const inWindow = (order, at) => at >= order.window.from && at <= order.window.to;
// a ratio of two counts against a share written as a decimal string, exactly
const atLeast = (n, d, share) => d > 0 && BigInt(n) * 10n ** BigInt(SHARE_SCALE) >= BigInt(d) * toUnits(share, SHARE_SCALE);
const lower = (a) => a.toLowerCase();

function p95(values) {
  if (values.length === 0) return null;
  const s = [...values].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.ceil(0.95 * s.length) - 1)];
}

/// What the schema cannot say about an order: unique admissions, probers and authorizers, a window in order, and a
/// reference for every key the terms ask about. Throws on the first fault.
function checkOrder(order) {
  const fail = (why) => { throw new Error(`order ${order.orderId} is not valid: ${why}`); };
  const seen = new Set();
  const instances = new Map();
  for (const a of order.admissions) {
    if (seen.has(lower(a.address))) fail(`the address ${a.address} is admitted twice`);
    seen.add(lower(a.address));
    const k = `${a.operator}|${a.instance}`;
    const prev = instances.get(k);
    if (prev && (prev.failureDomain !== a.failureDomain || prev.domainVerified !== a.domainVerified)) fail(`instance ${a.instance} of operator ${a.operator} is admitted with two failure domains`);
    instances.set(k, a);
  }
  const unique = (list, what) => {
    const ids = new Set(list.map((s) => s.id));
    const addresses = new Set(list.map((s) => lower(s.address)));
    if (ids.size !== list.length || addresses.size !== list.length) fail(`two ${what} share an id or a key`);
  };
  unique(order.probers, "probers");
  if (order.terms.authorizers) unique(order.terms.authorizers, "authorizers");
  const w = order.window;
  if (w.from > w.to) fail("the window ends before it begins");
  if (w.commitBy !== undefined && (w.commitBy < w.from || w.commitBy > w.to)) fail("commitBy is outside the window");
  if (order.service === "state-verification") {
    for (const b of order.terms.blocks) {
      if (order.reference.claims[String(b)] === undefined) fail(`block ${b} has no claim`);
      if (order.reference.commitments[String(b)] === undefined) fail(`block ${b} has no reference commitment`);
    }
  }
  if (order.service === "audit" && order.reference.commitments[order.terms.subject] === undefined) fail("the audit's subject has no reference commitment");
}

/// The reveal of the reference: signed by the purchaser's key for this order, at or after commitBy, each value opening
/// the commitment the order published. Returns key -> value; throws when it is missing or does not hold.
function openReveal(order, oh, reveal) {
  if (!reveal) throw new Error(`order ${order.orderId} needs the purchaser's reveal of its reference: nothing can be judged before it`);
  validate(REVEAL, reveal, `the reveal of order ${order.orderId}`);
  const fail = (why) => { throw new Error(`the reveal of order ${order.orderId} does not hold: ${why}`); };
  if (reveal.orderId !== order.orderId || reveal.orderHash !== oh) fail("it names another order");
  const signer = rec.signerOf(order.chainId, "Reveal", { orderHash: oh, valuesHash: rec.valuesHash(reveal.values), revealedAt: reveal.revealedAt }, reveal.signature);
  if (!rec.sameAddress(signer, order.purchaser.signer)) fail("it is not signed by the purchaser's key");
  if (reveal.revealedAt < order.window.commitBy) fail(`it was made at ${reveal.revealedAt}, before commitBy ${order.window.commitBy}`);
  const values = {};
  for (const [key, commitment] of Object.entries(order.reference.commitments)) {
    const v = reveal.values[key];
    if (!v) fail(`no value for ${key}`);
    if (rec.referenceCommitment({ chainId: order.chainId, orderId: order.orderId, key, value: v.value, salt: v.salt }) !== commitment) fail(`the value for ${key} does not open the order's commitment`);
    values[key] = v.value;
  }
  return { values, revealedAt: reveal.revealedAt };
}

/// The observations of a probed service: those of the attestations the order's probers signed for this provider and
/// this order. Every prober must have attested, once: a provider cannot leave out a prober that saw it fail.
function attested(order, oh, ev, reasons) {
  const probers = new Map(order.probers.map((p) => [p.id, p]));
  const valid = new Map();
  let bad = false;
  for (const a of ev.attestations ?? []) {
    const p = probers.get(a.prober);
    if (!p) { reasons.push(`an attestation by ${a.prober}, who is not a prober of the order, not counted`); continue; }
    if (valid.has(a.prober)) { reasons.push(`two attestations by prober ${a.prober}: refused`); bad = true; continue; }
    const message = { orderHash: oh, provider: ev.provider, prober: a.prober, observationsHash: rec.observationsHash(a.observations) };
    if (!rec.sameAddress(rec.signerOf(order.chainId, "Attestation", message, a.signature), p.address)) {
      reasons.push(`the attestation by ${a.prober} is not signed by its key for this order, this provider and these observations: refused`);
      bad = true;
      continue;
    }
    valid.set(a.prober, a);
  }
  const missing = order.probers.filter((p) => !valid.has(p.id)).map((p) => p.id);
  if (missing.length > 0) reasons.push(`no valid attestation by ${missing.join(", ")}`);
  if (bad || missing.length > 0) {
    reasons.push("the probers' record of this provider is incomplete: nothing accepted");
    return null;
  }
  const all = [...valid.values()].flatMap((a) => a.observations.map((o) => ({ ...o, prober: a.prober })));
  const inside = all.filter((o) => inWindow(order, o.at));
  if (inside.length < all.length) reasons.push(`${all.length - inside.length} observation(s) outside the window, not counted`);
  return inside;
}

/// Why an authorization does not authorize a takeover at `at`, or null when it does.
function authorizationFault(order, oh, ev, a, at) {
  const t = order.terms;
  const who = t.authorizers.find((x) => x.id === a.authorizer);
  if (!who) return `${a.authorizer} is not an authorizer of the order`;
  const message = { orderHash: oh, provider: ev.provider, target: a.target, action: a.action, notBefore: a.notBefore, notAfter: a.notAfter };
  if (!rec.sameAddress(rec.signerOf(order.chainId, "Takeover", message, a.signature), who.address)) return `not signed by ${a.authorizer}'s key for this order and this provider`;
  if (a.action !== "takeover") return `it authorizes "${a.action}", not a takeover`;
  if (a.target !== t.target) return `it authorizes ${a.target}, not ${t.target}`;
  if (at < a.notBefore || at > a.notAfter) return `valid from ${a.notBefore} to ${a.notAfter}, not at ${at}`;
  return null;
}

/// The answer a provider submitted for one key, if it holds: signed by the provider, received by the purchaser's key
/// in time, opened to its answer. Returns the opening, or null with the reason pushed.
function submitted(order, oh, ev, key, revealed, reasons) {
  const subs = (ev.submissions ?? []).filter((s) => s.key === key);
  if (subs.length === 0) { reasons.push(`${key}: no submission`); return null; }
  if (subs.length > 1) { reasons.push(`${key}: ${subs.length} submissions: refused`); return null; }
  const s = subs[0];
  const signer = rec.signerOf(order.chainId, "Commitment", { orderHash: oh, provider: ev.provider, key, commitment: s.commitment }, s.signature);
  if (!rec.sameAddress(signer, ev.provider)) { reasons.push(`${key}: the commitment is not signed by the provider for this order: refused`); return null; }
  const r = s.receipt;
  const by = rec.signerOf(order.chainId, "Receipt", { orderHash: oh, provider: ev.provider, key, commitment: s.commitment, receivedAt: r.receivedAt }, r.signature);
  if (!rec.sameAddress(by, order.purchaser.signer)) { reasons.push(`${key}: the receipt is not signed by the purchaser's key: refused`); return null; }
  if (r.receivedAt < order.window.from || r.receivedAt > order.window.commitBy || r.receivedAt >= revealed.revealedAt) {
    reasons.push(`${key}: received at ${r.receivedAt}, not between ${order.window.from} and commitBy ${order.window.commitBy} before the reveal: refused`);
    return null;
  }
  let answer;
  try { answer = rec.answerOf(order.service, s.opening); } catch { answer = null; }
  if (!answer || rec.submissionCommitment({ orderHash: oh, provider: ev.provider, key, answer, salt: s.opening.salt }) !== s.commitment) {
    reasons.push(`${key}: the opening does not open the commitment: refused`);
    return null;
  }
  return s.opening;
}

/// One provider's evidence judged against the order: the units it earned, as a set of unit keys, and every reason;
/// never a score it reported itself.
function judge(order, ctx, ev) {
  const { orderHash: oh } = ctx;
  const reasons = [];
  const units = new Set();
  let violation = null;
  const t = order.terms;
  const ref = order.reference;

  if (PROBED.has(order.service)) {
    const obs = attested(order, oh, ev, reasons);
    if (obs !== null && order.service === "rpc") {
      const probes = obs.filter((o) => o.kind === "probe");
      const ok = probes.filter((p) => p.ok === true);
      // a sample is checkable when it answered at a height the reference holds; an answer at another height is no
      // failure of availability and no evidence of correctness
      const checkable = ok.filter((p) => p.height !== undefined && p.answerHash !== undefined && ref.blockHashes[String(p.height)] !== undefined);
      const correct = checkable.filter((p) => p.answerHash === ref.blockHashes[String(p.height)]);
      const latency = p95(ok.filter((p) => typeof p.latencyMs === "number").map((p) => p.latencyMs));
      const availability = atLeast(ok.length, probes.length, t.minAvailability);
      const enough = checkable.length >= t.minCheckableSamples && atLeast(checkable.length, ok.length, t.minSampleCoverage);
      const correctness = atLeast(correct.length, checkable.length, t.minCorrectness);
      const fast = latency !== null && latency <= t.maxP95LatencyMs;
      reasons.push(`availability ${ok.length}/${probes.length}, checkable samples ${checkable.length}/${ok.length} (at least ${t.minCheckableSamples} and a share of ${t.minSampleCoverage} asked), correct ${correct.length}/${checkable.length}, p95 latency ${latency ?? "none"} ms`);
      if (probes.length === 0) reasons.push("no probe in the probers' record: nothing to accept");
      if (availability && enough && correctness && fast) units.add("service");
      else reasons.push(`not accepted: ${[availability ? null : "availability", enough ? null : "too few checkable samples", correctness ? null : "correctness", fast ? null : "latency"].filter(Boolean).join(", ")}`);
    } else if (obs !== null && order.service === "standby") {
      const cps = obs.filter((o) => o.kind === "checkpoint");
      const ready = cps.filter((c) => c.lagBlocks !== undefined && c.lagBlocks <= t.maxLagBlocks);
      const drills = obs.filter((o) => o.kind === "drill" && o.ok === true && o.recoverySeconds !== undefined && o.recoverySeconds <= t.maxRecoverySeconds);
      const takeovers = obs.filter((o) => o.kind === "takeover");
      const unauthorized = [];
      for (const tk of takeovers) {
        const faults = (ev.authorizations ?? []).map((a) => authorizationFault(order, oh, ev, a, tk.at));
        if (!faults.includes(null)) unauthorized.push(`the takeover at ${tk.at} (${faults.length === 0 ? "no authorization" : faults.join("; ")})`);
      }
      if (unauthorized.length > 0) violation = `${unauthorized.length} takeover(s) without a valid authorization - ${unauthorized.join(", ")}: a standby never takes over by its own act`;
      reasons.push(`ready at ${ready.length}/${cps.length} checkpoints, ${drills.length} drill(s) within ${t.maxRecoverySeconds} s, ${takeovers.length} takeover(s)`);
      if (!violation && atLeast(ready.length, cps.length, t.minCheckpointShare) && drills.length >= t.drillsRequired) units.add("service");
      else if (!violation) reasons.push("not accepted: readiness or drills below the terms");
    }
  } else if (order.service === "state-verification") {
    // a verifier is paid for each required block it checked correctly: its computed root equal to the revealed
    // reference and its verdict the true one about the claim - "disagree" included, when the claim was wrong
    for (const block of t.blocks) {
      const key = String(block);
      const o = submitted(order, oh, ev, key, ctx.revealed, reasons);
      if (!o) continue;
      const truth = ctx.revealed.values[key];
      const claim = ref.claims[key];
      const rightRoot = o.computedRoot === truth;
      const rightVerdict = o.verdict === (truth === claim ? "agree" : "disagree");
      if (rightRoot && rightVerdict) { units.add(`block:${key}`); reasons.push(`block ${key}: correct, verdict ${o.verdict}`); }
      else reasons.push(`block ${key}: ${rightRoot ? "root right" : "root wrong"}, verdict ${o.verdict} ${rightVerdict ? "right" : "wrong"}: not paid`);
    }
    const extra = (ev.submissions ?? []).filter((s) => !t.blocks.map(String).includes(s.key)).length;
    if (extra > 0) reasons.push(`${extra} submission(s) on blocks the order did not ask for, not counted`);
  } else if (order.service === "audit") {
    const o = submitted(order, oh, ev, t.subject, ctx.revealed, reasons);
    if (o && o.figuresSha256 === ctx.revealed.values[t.subject]) { units.add("service"); reasons.push(`audit of ${t.subject} agrees with the revealed reference`); }
    else if (o) reasons.push(`audit of ${t.subject} disagrees with the revealed reference: not paid`);
  }
  if (violation) { units.clear(); reasons.push(violation); }
  return { units, reasons, violation };
}

/// The order's acceptance: every provider judged, eligibility applied, a failure domain counted for one operator,
/// units counted on the order's basis, and the budget split by accepted units under the cap per operator. Returns
/// the allocation and what was kept. `reveal` is the purchaser's reveal, needed by state verification and audit.
function accept(order, evidences, { reveal = null } = {}) {
  validate(ORDER, order, `order ${order?.orderId ?? "(unnamed)"}`);
  checkOrder(order);
  const oh = rec.orderHash(order);
  const revealed = SUBMITTED.has(order.service) ? openReveal(order, oh, reveal) : null;
  const ctx = { orderHash: oh, revealed };
  const admission = new Map(order.admissions.map((a) => [lower(a.address), a]));
  const scale = Math.max(SHARE_SCALE, (order.budget.amount.split(".")[1] ?? "").length);
  const budget = toUnits(order.budget.amount, scale);

  const providers = [];
  for (const ev of evidences) {
    validate(EVIDENCE, ev, `evidence of ${ev?.provider ?? "(unnamed)"}`);
    const a = admission.get(lower(ev.provider)) ?? null;
    const p = {
      address: lower(ev.provider), operator: a?.operator ?? null, instance: a?.instance ?? null, failureDomain: a?.failureDomain ?? null,
      domainVerified: a?.domainVerified ?? false, eligible: true, why: [],
    };
    if (ev.orderId !== order.orderId || ev.orderHash !== oh) { p.eligible = false; p.why.push(`evidence for order ${ev.orderId} ${ev.orderHash}, not this one`); }
    if (!a) { p.eligible = false; p.why.push("not admitted by the order"); }
    if (a && order.eligibility.excludePurchaserOperator && order.purchaser.operator !== null && a.operator === order.purchaser.operator) {
      p.eligible = false; p.why.push(`related party: the purchaser's own operator ${order.purchaser.operator}`);
    }
    const j = judge(order, ctx, ev);
    Object.assign(p, { unitKeys: j.units, units: j.units.size, reasons: j.reasons, violation: j.violation });
    providers.push(p);
  }

  const byMost = (x, y) => y.units - x.units || (x.address < y.address ? -1 : 1);
  let live = providers.filter((p) => p.eligible && p.units > 0).sort(byMost);
  for (const p of providers) p.counted = false;

  // one failure domain, as the purchaser recorded it, counts for one operator: the one whose provider there has most
  // units, then the lowest operator; services sharing a host, a region and a network fail together
  if (order.eligibility.oneProviderPerFailureDomain) {
    const owner = new Map();
    for (const p of live) {
      const o = owner.get(p.failureDomain);
      if (o === undefined) owner.set(p.failureDomain, { operator: p.operator, units: p.units });
      else if (o.operator !== p.operator && p.units === o.units && p.operator < o.operator) owner.set(p.failureDomain, { operator: p.operator, units: p.units });
    }
    live = live.filter((p) => {
      const o = owner.get(p.failureDomain);
      if (o.operator === p.operator) return true;
      p.why.push(`failure domain ${p.failureDomain} counted for operator ${o.operator}`);
      return false;
    });
  }

  // what a unit is counted on: an operator, or an instance whose failure domain the purchaser verified - an operator's
  // instances not verified count together as one; never an address. The same work counts once within one of them.
  const entityOf = (p) => (order.metering.unitBasis === "operator" ? `${p.operator}` : p.domainVerified ? `${p.operator}|${p.instance}` : `${p.operator}|unverified`);
  const entities = new Map();
  for (const p of live) {
    const k = entityOf(p);
    if (!entities.has(k)) entities.set(k, { key: k, operator: p.operator, instance: order.metering.unitBasis === "operator" ? null : (p.domainVerified ? p.instance : null), keys: new Set(), providers: [] });
    const e = entities.get(k);
    const fresh = [...p.unitKeys].filter((u) => !e.keys.has(u));
    if (fresh.length === 0) { p.why.push(`the same work already counted for ${order.metering.unitBasis === "operator" ? `operator ${p.operator}` : `operator ${p.operator}'s instance ${e.instance ?? "(domains not verified)"}`}`); continue; }
    for (const u of fresh) e.keys.add(u);
    e.providers.push(p);
  }
  // an operator's instances beyond the order's number: the ones with most units, then the lowest instance id, count
  const perOperator = new Map();
  const byInstance = (x, y) => (String(x.instance) < String(y.instance) ? -1 : String(x.instance) > String(y.instance) ? 1 : 0);
  for (const e of [...entities.values()].sort((x, y) => (y.keys.size - x.keys.size) || byInstance(x, y))) {
    const list = perOperator.get(e.operator) ?? [];
    if (list.length >= order.metering.maxInstancesPerOperator) {
      for (const p of e.providers) p.why.push(`beyond the order's ${order.metering.maxInstancesPerOperator} instance(s) per operator`);
      continue;
    }
    list.push(e);
    perOperator.set(e.operator, list);
    for (const p of e.providers) p.counted = true;
  }

  const byOperator = new Map([...perOperator.entries()].map(([op, list]) => [op, list.reduce((n, e) => n + e.keys.size, 0)]));
  const total = [...byOperator.values()].reduce((a, b) => a + b, 0);
  const cap = (budget * toUnits(order.caps.perOperatorShare, SHARE_SCALE)) / 10n ** BigInt(SHARE_SCALE);
  const operators = [];
  let paid = 0n;
  for (const [operator, units] of [...byOperator.entries()].sort((a, b) => a[0] - b[0])) {
    const share = total === 0 ? 0n : (budget * BigInt(units)) / BigInt(total);
    const amount = share > cap ? cap : share;
    paid += amount;
    operators.push({ operator, units, instances: perOperator.get(operator).map((e) => e.instance).filter((x) => x !== null), amount: fromUnits(amount, scale), capped: share > cap });
  }
  return {
    schema: "finchain-pouw.infra.acceptance/2",
    orderId: order.orderId, orderHash: oh, service: order.service, purchaser: order.purchaser, window: order.window,
    budget: order.budget, metering: order.metering, perOperatorCap: fromUnits(cap, scale), unitsAccepted: total,
    ...(revealed ? { revealedAt: revealed.revealedAt } : {}),
    operators, paid: fromUnits(paid, scale), kept: fromUnits(budget - paid, scale),
    providers: providers.map((p) => ({
      address: p.address, operator: p.operator, instance: p.instance, failureDomain: p.failureDomain, eligible: p.eligible,
      units: p.units, counted: p.counted, violation: p.violation ?? null, notes: [...p.why, ...p.reasons],
    })),
    rules: [
      "the budget is fixed by the order before any evidence; more providers never enlarge it",
      "units are accepted capability or correctly performed work, judged against the purchaser's reference; being online is never a unit",
      "an observation counts only inside an attestation signed by the order's prober for this order and this provider, and only when every prober of the order attested",
      "an answer counts only when the provider committed to it, the purchaser's key received the commitment before commitBy, and it agrees with the reference revealed after; the order publishes commitments, not answers",
      "a verifier is paid for a correct check, a 'disagree' verdict included when the claim was wrong",
      "a provider's operator, instance and failure domain are the order's admissions, never its own declaration; units are counted on operators or verified instances, never on addresses",
      "one failure domain counts for one operator; an operator's share is capped",
      "a takeover is authorized only by a signature of an authorizer of the order for this provider, target and action, inside its validity",
      "what caps and rounding withhold is kept, never redistributed",
    ],
  };
}

module.exports = { SPEC_DIR, ORDER, EVIDENCE, REVEAL, checkOrder, judge, accept };
