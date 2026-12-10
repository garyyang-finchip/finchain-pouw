// ECO-3: the acceptance of an infrastructure service under one order, off chain (docs/infrastructure-services.md).
// An order says what is bought - RPC, state verification at fixed blocks, a standby, an audit - for a window, with a
// budget fixed before anyone delivers; each provider's evidence is judged against the order's terms and the
// purchaser's reference; what is accepted is consolidated by operator and failure domain and the budget is split by
// accepted units under a cap per operator, the rest kept. Being online is never a unit: only an accepted capability
// or a correctly performed piece of work is. Nothing here sends, holds or issues anything.
"use strict";

const fs = require("fs");
const path = require("path");
const jsonschema = require("../jsonschema");
const { parseStrict } = require("../json");
const { toUnits, fromUnits } = require("../economics/records");

const SPEC_DIR = path.join(__dirname, "..", "..", "..", "specs", "infra", "1");
const load = (name) => jsonschema.compile(parseStrict(fs.readFileSync(path.join(SPEC_DIR, `${name}.schema.json`), "utf8")), name);
const ORDER = load("service-order");
const EVIDENCE = load("evidence");
const SHARE_SCALE = 6; // shares and thresholds are compared at six decimal places

function validate(schema, value, what) {
  const issues = jsonschema.violations(schema, value);
  if (issues.length > 0) throw new Error(`${what} is not valid: ${issues.slice(0, 5).join("; ")}`);
}

const inWindow = (order, at) => at >= order.window.from && at <= order.window.to;
// a ratio of two counts against a share written as a decimal string, exactly
const atLeast = (n, d, share) => d > 0 && BigInt(n) * 10n ** BigInt(SHARE_SCALE) >= BigInt(d) * toUnits(share, SHARE_SCALE);

function p95(values) {
  if (values.length === 0) return null;
  const s = [...values].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.ceil(0.95 * s.length) - 1)];
}

/// One provider's evidence judged against the order: the units it earned and every reason, never a score it reported
/// itself. Observations outside the window, and probes, checkpoints and drills not made by one of the order's probers,
/// do not count; they are listed.
function judge(order, ev) {
  const reasons = [];
  const probers = new Set(order.probers);
  const inside = ev.observations.filter((o) => inWindow(order, o.at));
  const outside = ev.observations.length - inside.length;
  if (outside > 0) reasons.push(`${outside} observation(s) outside the window, not counted`);
  const byProber = (kind) => {
    const all = inside.filter((o) => o.kind === kind);
    const counted = all.filter((o) => probers.has(o.observer));
    if (counted.length < all.length) reasons.push(`${all.length - counted.length} ${kind}(s) not made by one of the order's probers, not counted`);
    return counted;
  };
  const t = order.terms;
  const ref = order.reference;
  let units = 0;
  let violation = null;

  if (order.service === "rpc") {
    const probes = byProber("probe");
    const ok = probes.filter((p) => p.ok === true);
    const sampled = ok.filter((p) => p.height !== undefined && ref.blockHashes[String(p.height)] !== undefined);
    const correct = sampled.filter((p) => p.answerHash === ref.blockHashes[String(p.height)]);
    const latency = p95(ok.filter((p) => typeof p.latencyMs === "number").map((p) => p.latencyMs));
    const availability = atLeast(ok.length, probes.length, t.minAvailability);
    const correctness = atLeast(correct.length, sampled.length, t.minCorrectness);
    const fast = latency !== null && latency <= t.maxP95LatencyMs;
    reasons.push(`availability ${ok.length}/${probes.length}, correct samples ${correct.length}/${sampled.length}, p95 latency ${latency ?? "none"} ms`);
    if (probes.length === 0) reasons.push("no probe by the order's probers: nothing to accept");
    if (availability && correctness && fast) units = 1;
    else reasons.push(`not accepted: ${[availability ? null : "availability", correctness ? null : "correctness", fast ? null : "latency"].filter(Boolean).join(", ")} below the terms`);
  } else if (order.service === "state-verification") {
    // a verifier is paid for each required block it checked correctly: its computed root equal to the reference
    // recomputation, and its verdict the true one about the claim - "disagree" included, when the claim was wrong
    const reports = inside.filter((o) => o.kind === "report" && o.observer === ev.provider.address.toLowerCase());
    const seen = new Set();
    for (const block of t.blocks) {
      const r = reports.find((x) => x.block === block);
      if (!r) { reasons.push(`block ${block}: no report`); continue; }
      if (seen.has(block)) continue;
      seen.add(block);
      const truth = ref.roots[String(block)];
      const claim = ref.claims[String(block)];
      const rightRoot = r.computedRoot === truth;
      const rightVerdict = r.verdict === (truth === claim ? "agree" : "disagree");
      if (rightRoot && rightVerdict) { units += 1; reasons.push(`block ${block}: correct, verdict ${r.verdict}`); }
      else reasons.push(`block ${block}: ${rightRoot ? "root right" : "root wrong"}, verdict ${r.verdict} ${rightVerdict ? "right" : "wrong"}: not paid`);
    }
    const extra = reports.filter((x) => !t.blocks.includes(x.block)).length;
    if (extra > 0) reasons.push(`${extra} report(s) on blocks the order did not ask for, not counted`);
  } else if (order.service === "standby") {
    const cps = byProber("checkpoint");
    const ready = cps.filter((c) => c.lagBlocks !== undefined && c.lagBlocks <= t.maxLagBlocks);
    const drills = byProber("drill").filter((d) => d.ok === true && d.recoverySeconds !== undefined && d.recoverySeconds <= t.maxRecoverySeconds);
    const takeovers = inside.filter((o) => o.kind === "takeover");
    const unauthorized = takeovers.filter((o) => !o.authorization);
    if (unauthorized.length > 0) violation = `${unauthorized.length} takeover(s) without an authorization: a standby never takes over by its own act`;
    reasons.push(`ready at ${ready.length}/${cps.length} checkpoints, ${drills.length} drill(s) within ${t.maxRecoverySeconds} s, ${takeovers.length} takeover(s)`);
    if (!violation && atLeast(ready.length, cps.length, t.minCheckpointShare) && drills.length >= t.drillsRequired) units = 1;
    else if (!violation) reasons.push("not accepted: readiness or drills below the terms");
  } else if (order.service === "audit") {
    const audits = inside.filter((o) => o.kind === "audit" && o.observer === ev.provider.address.toLowerCase());
    const agree = audits.find((a) => a.figuresSha256 === ref.figuresSha256);
    if (agree) { units = 1; reasons.push(`audit of ${t.subject} agrees with the reference recomputation${agree.environment ? ` (${agree.environment})` : ""}`); }
    else reasons.push(audits.length === 0 ? "no audit report" : `audit of ${t.subject} disagrees with the reference recomputation: not paid`);
  }
  if (violation) { units = 0; reasons.push(violation); }
  return { units, reasons, violation };
}

/// The order's acceptance: every provider judged, eligibility applied, units consolidated by operator and failure
/// domain, and the budget split by accepted units under the cap per operator. Returns the allocation and what was kept.
function accept(order, evidences) {
  validate(ORDER, order, `order ${order?.orderId ?? "(unnamed)"}`);
  const scale = Math.max(SHARE_SCALE, (order.budget.amount.split(".")[1] ?? "").length);
  const budget = toUnits(order.budget.amount, scale);
  const providers = [];
  for (const ev of evidences) {
    validate(EVIDENCE, ev, `evidence of ${ev?.provider?.address ?? "(unnamed)"}`);
    const p = { address: ev.provider.address.toLowerCase(), operator: ev.provider.operator, failureDomain: ev.provider.failureDomain, eligible: true, why: [] };
    if (ev.orderId !== order.orderId) { p.eligible = false; p.why.push(`evidence for order ${ev.orderId}, not ${order.orderId}`); }
    if (order.eligibility.requireAdmission && !ev.provider.admitted) { p.eligible = false; p.why.push("not admitted"); }
    if (order.eligibility.excludePurchaserOperator && order.purchaser.operator !== null && ev.provider.operator === order.purchaser.operator) {
      p.eligible = false; p.why.push(`related party: the purchaser's own operator ${order.purchaser.operator}`);
    }
    const j = judge(order, ev);
    Object.assign(p, { units: j.units, reasons: j.reasons, violation: j.violation });
    providers.push(p);
  }
  // one address per operator and failure domain, and - when the order says so - one provider per failure domain:
  // the one with most units, then the lowest address; the others are listed, not counted
  const counted = providers.filter((p) => p.eligible && p.units > 0).sort((a, b) => b.units - a.units || (a.address < b.address ? -1 : 1));
  const taken = new Set();
  for (const p of counted) {
    const key = order.eligibility.oneProviderPerFailureDomain ? p.failureDomain : `${p.operator}|${p.failureDomain}`;
    if (taken.has(key)) { p.counted = false; p.why.push(`failure domain ${p.failureDomain} already counted for another provider`); continue; }
    taken.add(key);
    p.counted = true;
  }
  const byOperator = new Map();
  for (const p of providers.filter((x) => x.counted)) byOperator.set(p.operator, (byOperator.get(p.operator) ?? 0) + p.units);
  const total = [...byOperator.values()].reduce((a, b) => a + b, 0);
  const cap = (budget * toUnits(order.caps.perOperatorShare, SHARE_SCALE)) / 10n ** BigInt(SHARE_SCALE);
  const operators = [];
  let paid = 0n;
  for (const [operator, units] of [...byOperator.entries()].sort((a, b) => a[0] - b[0])) {
    const share = total === 0 ? 0n : (budget * BigInt(units)) / BigInt(total);
    const amount = share > cap ? cap : share;
    paid += amount;
    operators.push({ operator, units, amount: fromUnits(amount, scale), capped: share > cap });
  }
  return {
    schema: "finchain-pouw.infra.acceptance/1",
    orderId: order.orderId, service: order.service, purchaser: order.purchaser, window: order.window,
    budget: order.budget, perOperatorCap: fromUnits(cap, scale), unitsAccepted: total,
    operators, paid: fromUnits(paid, scale), kept: fromUnits(budget - paid, scale),
    providers: providers.map((p) => ({ address: p.address, operator: p.operator, failureDomain: p.failureDomain, eligible: p.eligible, units: p.units, counted: Boolean(p.counted), violation: p.violation ?? null, notes: [...p.why, ...p.reasons] })),
    rules: [
      "the budget is fixed by the order before any evidence; more providers never enlarge it",
      "units are accepted capability or correctly performed work, judged against the purchaser's reference; being online is never a unit",
      "probes, checkpoints and drills count only when made by the order's probers; a provider's own measurement of itself does not",
      "a verifier is paid for a correct check, a 'disagree' verdict included when the claim was wrong",
      "one operator is one participant: its addresses are consolidated, its share capped; one failure domain counts once",
      "what caps and rounding withhold is kept, never redistributed",
    ],
  };
}

module.exports = { SPEC_DIR, ORDER, EVIDENCE, judge, accept };
