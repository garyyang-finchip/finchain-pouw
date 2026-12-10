"use strict";

// ECO-3, the infrastructure service profile (client/lib/infra/acceptance.js, docs/infrastructure-services.md): the
// acceptance of RPC, state verification, standby and audit under a fixed budget, and the cheats it must not pay -
// being online, a provider measuring itself, one operator's many addresses, one failure domain counted twice, a
// standby taking over by its own act, a related party under public procurement. Off chain; no funds.

const { expect } = require("chai");
const { accept } = require("../client/lib/infra/acceptance");
const { toUnits } = require("../client/lib/economics/records");

const H = (n) => `0x${n.toString(16).padStart(64, "0")}`;
const A = (n) => `0x${n.toString(16).padStart(40, "0")}`;
const T = (h, m = 0) => `2026-12-11T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00Z`;

function order(service, over = {}) {
  const base = {
    schema: "finchain-pouw.infra.service-order/1", orderId: `test-${service}`, service, chainId: 8454,
    purchaser: { name: "the project", kind: "public-procurement", operator: 1, budgetRef: "fixture" },
    window: { from: T(0), to: T(23, 59) }, budget: { amount: "1000", currency: "USD" },
    caps: { perOperatorShare: "0.5" },
    eligibility: { requireAdmission: true, oneProviderPerFailureDomain: true, excludePurchaserOperator: true },
    probers: ["prober-sg", "prober-us"], terms: {}, reference: {},
  };
  const terms = {
    rpc: { minAvailability: "0.99", minCorrectness: "1", maxP95LatencyMs: 800 },
    "state-verification": { blocks: [100, 200, 300] },
    standby: { maxLagBlocks: 30, minCheckpointShare: "0.95", drillsRequired: 1, maxRecoverySeconds: 900 },
    audit: { subject: "chain revenue 8454 at L1 block 26597808" },
  }[service];
  const reference = {
    rpc: { blockHashes: { 10: H(10), 20: H(20) } },
    // block 300's claim is wrong: the reference recomputation found another root
    "state-verification": { claims: { 100: H(100), 200: H(200), 300: H(999) }, roots: { 100: H(100), 200: H(200), 300: H(300) } },
    standby: {},
    audit: { figuresSha256: H(0xabc) },
  }[service];
  return { ...base, terms, reference, ...over };
}
const provider = (n, operator, failureDomain, admitted = true) => ({ address: A(n), operator, admitted, failureDomain });
const evidence = (o, p, observations) => ({ schema: "finchain-pouw.infra.evidence/1", orderId: o.orderId, provider: p, observations });
// 100 probes by the order's probers, `fails` of them failing; every successful probe sampled at a reference height
const probes = (fails = 0, { observer = "prober-sg", latency = 200, wrong = 0 } = {}) => Array.from({ length: 100 }, (_, i) => {
  const height = i % 2 === 0 ? 10 : 20;
  return { kind: "probe", observer, at: T(1 + Math.floor(i / 10), i % 10), ok: i >= fails, height, answerHash: i < fails + wrong ? H(7) : H(height), latencyMs: latency };
});

describe("ECO-3: infrastructure services, accepted under a fixed budget", () => {
  it("RPC: availability, correctness and latency judged from the purchaser's probes only; a provider's own probes and a node merely online earn nothing (L107)", () => {
    const o = order("rpc");
    const good = evidence(o, provider(1, 2, "aws:us-east-2:a"), probes(0));
    const flaky = evidence(o, provider(2, 3, "gcp:asia-southeast1:b"), probes(5));                              // 95% available
    const wrongAnswers = evidence(o, provider(3, 4, "hetzner:fsn1:c"), probes(0, { wrong: 3 }));                 // 3 wrong answers
    const selfMeasured = evidence(o, provider(4, 5, "ovh:gra:d"), probes(0, { observer: "provider-itself" }));    // measured itself
    const merelyOnline = evidence(o, provider(5, 6, "home:sg:e"), []);                                            // online, no service evidence
    const r = accept(o, [good, flaky, wrongAnswers, selfMeasured, merelyOnline]);
    const units = Object.fromEntries(r.providers.map((p) => [p.address, p.units]));
    expect(units).to.deep.equal({ [A(1)]: 1, [A(2)]: 0, [A(3)]: 0, [A(4)]: 0, [A(5)]: 0 });
    expect(r.providers.find((p) => p.address === A(4)).notes.join(" ")).to.include("not made by one of the order's probers");
    // one operator accepted: its share would be the whole budget, capped at half; the other half kept
    expect([r.unitsAccepted, r.operators[0].operator, r.operators[0].amount, r.operators[0].capped, r.paid, r.kept]).to.deep.equal([1, 2, "500", true, "500", "500"]);
  });

  it("state verification: paid per correct check, a 'disagree' verdict on a wrong claim included; a wrong root or a wrong verdict is not paid (L108)", () => {
    const o = order("state-verification");
    const rep = (block, root, verdict) => ({ kind: "report", observer: A(11).toLowerCase(), at: T(5), block, computedRoot: H(root), verdict });
    const right = evidence(o, provider(11, 2, "aws:us-east-2:a"), [rep(100, 100, "agree"), rep(200, 200, "agree"), rep(300, 300, "disagree")]);
    const rubberStamp = evidence(o, provider(12, 3, "gcp:asia-southeast1:b"), [
      { ...rep(100, 100, "agree"), observer: A(12).toLowerCase() }, { ...rep(200, 200, "agree"), observer: A(12).toLowerCase() },
      { ...rep(300, 999, "agree"), observer: A(12).toLowerCase() }]); // echoed the wrong claim
    const r = accept(o, [right, rubberStamp]);
    const p = (n) => r.providers.find((x) => x.address === A(n));
    expect([p(11).units, p(12).units]).to.deep.equal([3, 2]);
    expect(p(11).notes.join(" ")).to.include("block 300: correct, verdict disagree");
    expect(p(12).notes.join(" ")).to.include("block 300: root wrong, verdict agree wrong: not paid");
    // 5 units: 600 and 400, under the cap of 500? operator 2 has 3/5 of 1000 = 600, capped at 500; operator 3 has 400
    expect(r.operators.map((x) => [x.operator, x.amount, x.capped])).to.deep.equal([[2, "500", true], [3, "400", false]]);
    expect([r.paid, r.kept]).to.deep.equal(["900", "100"]);
  });

  it("standby: paid for verified readiness and a drill though it never took over; a takeover without authorization is a violation (L109)", () => {
    const o = order("standby");
    const cps = (lag, n = 20) => Array.from({ length: n }, (_, i) => ({ kind: "checkpoint", observer: "prober-us", at: T(i), lagBlocks: lag }));
    const drill = { kind: "drill", observer: "prober-us", at: T(21), ok: true, recoverySeconds: 600 };
    const ready = evidence(o, provider(21, 2, "aws:us-west-2:a"), [...cps(5), drill]);
    const rogue = evidence(o, provider(22, 3, "gcp:europe-west1:b"), [...cps(5), drill, { kind: "takeover", observer: A(22).toLowerCase(), at: T(22) }]);
    const lagging = evidence(o, provider(23, 4, "ovh:bhs:c"), [...cps(100), drill]);
    const authorized = evidence(o, provider(24, 5, "hetzner:hel1:d"), [...cps(5), drill, { kind: "takeover", observer: "prober-us", at: T(22, 30), authorization: "owner transaction 0x01" }]);
    const r = accept(o, [ready, rogue, lagging, authorized]);
    const p = (n) => r.providers.find((x) => x.address === A(n));
    expect([p(21).units, p(22).units, p(23).units, p(24).units]).to.deep.equal([1, 0, 0, 1]);
    expect(p(22).violation).to.include("never takes over by its own act");
    expect(r.operators.map((x) => [x.operator, x.amount])).to.deep.equal([[2, "500"], [5, "500"]]);
  });

  it("one operator's many addresses on one failure domain count once, a shared failure domain counts once, a related party and an unadmitted provider are not eligible, and the budget never grows (L110)", () => {
    const o = order("rpc");
    const sybil = [1, 2, 3, 4, 5].map((n) => evidence(o, provider(30 + n, 7, "aws:us-east-2:same-host"), probes(0)));
    const sharedDomain = evidence(o, provider(40, 8, "aws:us-east-2:same-host"), probes(0)); // another operator, same host
    const related = evidence(o, provider(41, 1, "home:sg:owner"), probes(0));                 // the purchaser's own operator
    const unadmitted = evidence(o, provider(42, 9, "gcp:asia-east1:x", false), probes(0));
    const independent = evidence(o, provider(43, 10, "hetzner:nbg1:y"), probes(0));
    const r = accept(o, [...sybil, sharedDomain, related, unadmitted, independent]);
    expect(r.providers.filter((p) => p.counted).map((p) => p.address)).to.deep.equal([A(31), A(43)]);
    expect(r.providers.find((p) => p.address === A(41)).notes[0]).to.include("related party");
    expect(r.providers.find((p) => p.address === A(42)).notes[0]).to.equal("not admitted");
    expect(r.unitsAccepted).to.equal(2);
    expect(r.operators.map((x) => [x.operator, x.amount])).to.deep.equal([[7, "500"], [10, "500"]]);
    // twenty more good providers: the budget is the same, each share smaller, nothing paid beyond it
    const more = Array.from({ length: 20 }, (_, i) => evidence(o, provider(100 + i, 20 + i, `region-${i}`), probes(0)));
    const r2 = accept(o, [...sybil, independent, ...more]);
    expect(r2.unitsAccepted).to.equal(22);
    const u = (x) => toUnits(x, 6);
    expect(u(r2.paid) + u(r2.kept)).to.equal(u("1000"));
    expect(u(r2.paid) <= u("1000")).to.equal(true);
    // each of 22 single-unit operators gets floor(1000 / 22) at six places; the rounding remainder is kept
    expect(r2.operators.every((x) => x.amount === "45.454545")).to.equal(true);
    expect(r2.kept).to.equal("0.00001");
  });

  it("audit: accepted when the provider's figures agree with the reference recomputation, refused when they do not; an invalid order or evidence is refused before judging (L111)", () => {
    const o = order("audit");
    const agree = evidence(o, provider(51, 2, "aws:us-east-2:a"), [{ kind: "audit", observer: A(51).toLowerCase(), at: T(9), figuresSha256: H(0xabc), environment: "hosted runner" }]);
    const differ = evidence(o, provider(52, 3, "gcp:asia-southeast1:b"), [{ kind: "audit", observer: A(52).toLowerCase(), at: T(9), figuresSha256: H(0xdef) }]);
    const late = evidence(o, provider(53, 4, "ovh:gra:c"), [{ kind: "audit", observer: A(53).toLowerCase(), at: "2026-12-12T01:00:00Z", figuresSha256: H(0xabc) }]);
    const r = accept(o, [agree, differ, late]);
    expect(r.providers.map((p) => p.units)).to.deep.equal([1, 0, 0]);
    expect(r.providers[2].notes.join(" ")).to.include("outside the window");
    expect(() => accept({ ...o, terms: {} }, [agree])).to.throw(/order test-audit is not valid/);
    expect(() => accept(o, [{ ...agree, provider: { ...agree.provider, failureDomain: "" } }])).to.throw(/evidence of .* is not valid/);
  });
});
