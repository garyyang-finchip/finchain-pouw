"use strict";

// ECO-3, the infrastructure service profile version 2 (client/lib/infra/acceptance.js, docs/infrastructure-services.md):
// the acceptance of RPC, state verification, standby and audit under a fixed budget, and the cheats it must not
// pay - being online, a provider measuring itself or writing a prober's name on its own record, a prober's record cut
// short, an answer copied from the order or from another provider or made after the reveal, too few checkable samples,
// one operator's many addresses or failure domains, a takeover by its own act or on an authorization nobody gave, a
// related party under public procurement, a place taken in another's failure domain, a probe without a latency.
// Rows L107 to L118; L112 to L116 are the advisor's counterexamples of 2026-12-11 (decisions.md 44), L117 and L118
// those of his review of release 0.4.7 with the cases found while correcting them (decisions.md 45). Off chain; no
// funds.

const { expect } = require("chai");
const { ethers } = require("ethers");
const { accept } = require("../client/lib/infra/acceptance");
const rec = require("../client/lib/infra/records");
const { toUnits } = require("../client/lib/economics/records");

const H = (n) => `0x${n.toString(16).padStart(64, "0")}`;
const T = (h, m = 0) => `2026-12-11T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00Z`;
// keys made for these tests only, from their labels; none holds anything anywhere
const W = (label) => new ethers.Wallet(ethers.id(`finchain-pouw infra test: ${label}`));
const purchaser = W("purchaser");
const PROBERS = { "prober-sg": W("prober sg"), "prober-us": W("prober us") };
const m5 = W("authorizer m5");
const P = Array.from({ length: 140 }, (_, i) => W(`provider ${i}`));

const SUBJECT = "chain revenue 8454 at L1 block 26597808";
const TRUTH = {
  // block 300's claim is wrong on purpose: the reference recomputation found another root
  "state-verification": { 100: H(100), 200: H(200), 300: H(300) },
  audit: { [SUBJECT]: H(0xabc) },
};
const refSalt = (key) => ethers.id(`reference salt ${key}`);
const adm = (wallet, operator, instance, failureDomain, verified = true) => ({
  address: wallet.address, operator, instance, failureDomain, domainVerified: verified,
  ...(verified ? { domainBasis: "the purchaser's probe path and the host's invoice" } : {}),
});

function order(service, admissions, over = {}) {
  const submitted = service === "state-verification" || service === "audit";
  const terms = {
    rpc: { minAvailability: "0.99", minCorrectness: "1", minCheckableSamples: 20, minSampleCoverage: "0.5", maxP95LatencyMs: 800 },
    "state-verification": { blocks: [100, 200, 300] },
    standby: { maxLagBlocks: 30, minCheckpointShare: "0.95", drillsRequired: 1, maxRecoverySeconds: 900, target: "finchain-8454-sequencer", authorizers: [{ id: "m5", address: m5.address }] },
    audit: { subject: SUBJECT },
  }[service];
  const base = {
    schema: "finchain-pouw.infra.service-order/2", orderId: `test-${service}`, service, chainId: 8454,
    purchaser: { name: "the project", kind: "public-procurement", operator: 1, budgetRef: "fixture", signer: purchaser.address },
    window: submitted ? { from: T(0), to: T(23, 59), commitBy: T(12) } : { from: T(0), to: T(23, 59) },
    budget: { amount: "1000", currency: "USD" }, caps: { perOperatorShare: "0.5" },
    eligibility: { oneProviderPerFailureDomain: true, excludePurchaserOperator: true },
    metering: { unitBasis: "operator", maxInstancesPerOperator: 1 },
    admissions,
    probers: Object.entries(PROBERS).map(([id, w]) => ({ id, address: w.address })),
    terms, reference: {},
  };
  const o = { ...base, ...over };
  if (service === "rpc") o.reference = { blockHashes: { 10: H(10), 20: H(20) } };
  if (submitted) {
    const commitments = Object.fromEntries(Object.entries(TRUTH[service]).map(([key, value]) => [key, rec.referenceCommitment({ chainId: o.chainId, orderId: o.orderId, key, value, salt: refSalt(key) })]));
    o.reference = service === "audit" ? { commitments } : { claims: { 100: H(100), 200: H(200), 300: H(999) }, commitments };
  }
  return o;
}
const revealOf = (o, revealedAt = T(13), by = purchaser) => rec.reveal(by, o,
  Object.fromEntries(Object.keys(o.reference.commitments).map((key) => [key, { value: TRUTH[o.service][key], salt: refSalt(key) }])), revealedAt);

// probes as one prober saw them: n probes, `fails` failing, `wrong` answering a wrong hash, heights from `height`
const probes = (n = 50, { fails = 0, wrong = 0, latency = 200, height = (i) => (i % 2 === 0 ? 10 : 20), hour = 1 } = {}) => Array.from({ length: n }, (_, i) => {
  const h = height(i);
  return { kind: "probe", at: T(hour + Math.floor(i / 10), i % 10), ok: i >= fails, height: h, answerHash: i < fails + wrong ? H(7) : H(h), latencyMs: latency };
});
async function probed(o, wallet, perProber, extra = {}) {
  const attestations = [];
  for (const [id, observations] of Object.entries(perProber)) attestations.push(await rec.attest(PROBERS[id], o, wallet.address, id, observations));
  return { schema: "finchain-pouw.infra.evidence/2", orderId: o.orderId, orderHash: rec.orderHash(o), provider: wallet.address, attestations, ...extra };
}
const both = (sg, us = sg) => ({ "prober-sg": sg, "prober-us": us });
async function answered(o, wallet, openings, { receivedAt = T(6), receiver = purchaser } = {}) {
  const submissions = [];
  for (const [key, opening] of Object.entries(openings)) {
    const s = await rec.commit(wallet, o, key, { ...opening, salt: opening.salt ?? ethers.id(`${wallet.address} ${key}`) });
    s.receipt = await rec.receipt(receiver, o, wallet.address, key, s.commitment, receivedAt);
    submissions.push(s);
  }
  return { schema: "finchain-pouw.infra.evidence/2", orderId: o.orderId, orderHash: rec.orderHash(o), provider: wallet.address, submissions };
}
const byAddress = (r, w) => r.providers.find((p) => p.address === w.address.toLowerCase());
const notes = (r, w) => byAddress(r, w).notes.join(" | ");

describe("ECO-3, profile version 2: infrastructure services, accepted under a fixed budget", () => {
  it("RPC: availability, correctness and latency from the probers' signed record only; a provider's own record and a node merely online earn nothing (L107)", async () => {
    const o = order("rpc", [adm(P[1], 2, "a", "aws:us-east-2:a"), adm(P[2], 3, "b", "gcp:asia-southeast1:b"), adm(P[3], 4, "c", "hetzner:fsn1:c"), adm(P[4], 5, "d", "ovh:gra:d"), adm(P[5], 6, "e", "home:sg:e")]);
    const good = await probed(o, P[1], both(probes()));
    const flaky = await probed(o, P[2], both(probes(50, { fails: 5 }), probes()));        // 95 of 100 available
    const wrongAnswers = await probed(o, P[3], both(probes(50, { wrong: 3 }), probes())); // three wrong answers
    // measured itself, and signed its own record with a prober's name on it
    const selfMeasured = { ...(await probed(o, P[4], both(probes()))), attestations: await Promise.all(["prober-sg", "prober-us"].map((id) => rec.attest(P[4], o, P[4].address, id, probes()))) };
    const merelyOnline = { schema: "finchain-pouw.infra.evidence/2", orderId: o.orderId, orderHash: rec.orderHash(o), provider: P[5].address };
    const r = accept(o, [good, flaky, wrongAnswers, selfMeasured, merelyOnline]);
    expect([P[1], P[2], P[3], P[4], P[5]].map((w) => byAddress(r, w).units)).to.deep.equal([1, 0, 0, 0, 0]);
    expect(notes(r, P[4])).to.include("is not signed by its key");
    expect(notes(r, P[5])).to.include("no valid attestation by prober-sg, prober-us");
    // one operator accepted: its share would be the whole budget, capped at half; the other half kept
    expect([r.unitsAccepted, r.operators[0].operator, r.operators[0].amount, r.operators[0].capped, r.paid, r.kept]).to.deep.equal([1, 2, "500", true, "500", "500"]);
  });

  it("state verification: paid per correct check, a 'disagree' verdict on the planted wrong claim included; echoing the claims is caught by it (L108)", async () => {
    const o = order("state-verification", [adm(P[11], 2, "a", "aws:us-east-2:a"), adm(P[12], 3, "b", "gcp:asia-southeast1:b")]);
    const right = await answered(o, P[11], { 100: { computedRoot: H(100), verdict: "agree" }, 200: { computedRoot: H(200), verdict: "agree" }, 300: { computedRoot: H(300), verdict: "disagree" } });
    const rubberStamp = await answered(o, P[12], { 100: { computedRoot: H(100), verdict: "agree" }, 200: { computedRoot: H(200), verdict: "agree" }, 300: { computedRoot: H(999), verdict: "agree" } });
    const r = accept(o, [right, rubberStamp], { reveal: await revealOf(o) });
    expect([byAddress(r, P[11]).units, byAddress(r, P[12]).units]).to.deep.equal([3, 2]);
    expect(notes(r, P[11])).to.include("block 300: correct, verdict disagree");
    expect(notes(r, P[12])).to.include("block 300: root wrong, verdict agree wrong: not paid");
    // 5 units: operator 2 has 3/5 of 1000 = 600, capped at 500; operator 3 has 400
    expect(r.operators.map((x) => [x.operator, x.amount, x.capped])).to.deep.equal([[2, "500", true], [3, "400", false]]);
    expect([r.paid, r.kept]).to.deep.equal(["900", "100"]);
  });

  it("standby: paid for verified readiness and a drill though it never took over; a takeover the probers saw without an authorization is a violation (L109)", async () => {
    const o = order("standby", [adm(P[21], 2, "a", "aws:us-west-2:a"), adm(P[22], 3, "b", "gcp:europe-west1:b"), adm(P[23], 4, "c", "ovh:bhs:c"), adm(P[24], 5, "d", "hetzner:hel1:d")]);
    const cps = (lag, n = 20) => Array.from({ length: n }, (_, i) => ({ kind: "checkpoint", at: T(i), lagBlocks: lag }));
    const drill = { kind: "drill", at: T(21), ok: true, recoverySeconds: 600 };
    const ready = await probed(o, P[21], both([...cps(5), drill], cps(5)));
    const rogue = await probed(o, P[22], both([...cps(5), drill, { kind: "takeover", at: T(22) }], cps(5)));
    const lagging = await probed(o, P[23], both([...cps(100), drill], cps(100)));
    const auth = await rec.authorize(m5, o, P[24].address, { authorizer: "m5", target: "finchain-8454-sequencer", notBefore: T(22), notAfter: T(23) });
    const authorized = await probed(o, P[24], both([...cps(5), drill, { kind: "takeover", at: T(22, 30) }], cps(5)), { authorizations: [auth] });
    const r = accept(o, [ready, rogue, lagging, authorized]);
    expect([P[21], P[22], P[23], P[24]].map((w) => byAddress(r, w).units)).to.deep.equal([1, 0, 0, 1]);
    expect(byAddress(r, P[22]).violation).to.include("no authorization");
    expect(byAddress(r, P[24]).violation).to.equal(null);
    expect(r.operators.map((x) => [x.operator, x.amount])).to.deep.equal([[2, "500"], [5, "500"]]);
  });

  it("one operator's many addresses count once, a shared failure domain counts once, a related party and an address the order did not admit are not eligible, and the budget never grows (L110)", async () => {
    const host = "aws:us-east-2:same-host";
    const admissions = [...[31, 32, 33, 34, 35].map((n) => adm(P[n], 7, "h7", host)), adm(P[40], 8, "h8", host), adm(P[41], 1, "own", "home:sg:owner"), adm(P[43], 10, "y", "hetzner:nbg1:y"),
      ...Array.from({ length: 20 }, (_, i) => adm(P[100 + i], 20 + i, `r${i}`, `region-${i}`))];
    const o = order("rpc", admissions);
    const ok = both(probes());
    const sybil = await Promise.all([31, 32, 33, 34, 35].map((n) => probed(o, P[n], ok)));
    const [sharedDomain, related, unadmitted, independent] = await Promise.all([P[40], P[41], P[42], P[43]].map((w) => probed(o, w, ok)));
    const r = accept(o, [...sybil, sharedDomain, related, unadmitted, independent]);
    expect(r.providers.filter((p) => p.counted).map((p) => p.operator)).to.deep.equal([7, 10]);
    expect(notes(r, P[40])).to.include(`failure domain ${host} counted for operator 7`);
    expect(notes(r, P[41])).to.include("related party");
    expect(notes(r, P[42])).to.include("not admitted by the order");
    expect(r.unitsAccepted).to.equal(2);
    expect(r.operators.map((x) => [x.operator, x.amount])).to.deep.equal([[7, "500"], [10, "500"]]);
    // twenty more good providers: the budget is the same, each share smaller, nothing paid beyond it
    const more = await Promise.all(Array.from({ length: 20 }, (_, i) => probed(o, P[100 + i], ok)));
    const r2 = accept(o, [...sybil, independent, ...more]);
    expect(r2.unitsAccepted).to.equal(22);
    const u = (x) => toUnits(x, 6);
    expect(u(r2.paid) + u(r2.kept)).to.equal(u("1000"));
    // each of 22 single-unit operators gets floor(1000 / 22) at six places; the rounding remainder is kept
    expect(r2.operators.every((x) => x.amount === "45.454545")).to.equal(true);
    expect(r2.kept).to.equal("0.00001");
  });

  it("audit: accepted when its committed figures agree with the reference revealed after commitBy, refused when they do not; an invalid order, evidence or missing reveal is refused before judging (L111)", async () => {
    const o = order("audit", [adm(P[51], 2, "a", "aws:us-east-2:a"), adm(P[52], 3, "b", "gcp:asia-southeast1:b"), adm(P[53], 4, "c", "ovh:gra:c")]);
    const agree = await answered(o, P[51], { [SUBJECT]: { figuresSha256: H(0xabc) } });
    const differ = await answered(o, P[52], { [SUBJECT]: { figuresSha256: H(0xdef) } });
    const late = await answered(o, P[53], { [SUBJECT]: { figuresSha256: H(0xabc) } }, { receivedAt: T(12, 1) });
    const reveal = await revealOf(o);
    const r = accept(o, [agree, differ, late], { reveal });
    expect([P[51], P[52], P[53]].map((w) => byAddress(r, w).units)).to.deep.equal([1, 0, 0]);
    expect(notes(r, P[52])).to.include("disagrees with the revealed reference");
    expect(notes(r, P[53])).to.include("not between");
    expect(() => accept({ ...o, terms: {} }, [agree], { reveal })).to.throw(/order test-audit is not valid/);
    expect(() => accept(o, [{ ...agree, provider: "0x1234" }], { reveal })).to.throw(/evidence of 0x1234 is not valid/);
    expect(() => accept(o, [agree])).to.throw(/needs the purchaser's reveal/);
  });

  it("an observation counts only in a prober's signed attestation for this order and this provider, and only with every prober's attestation: a name written on a record, a record cut short, altered, replayed or of another order is refused (L112)", async () => {
    const o = order("rpc", [adm(P[61], 2, "a", "aws:us-east-2:a"), adm(P[62], 3, "b", "gcp:asia-southeast1:b")]);
    // the advisor's case: the provider writes the purchaser's prober into its own observations, unsigned
    const unsigned = { schema: "finchain-pouw.infra.evidence/2", orderId: o.orderId, orderHash: rec.orderHash(o), provider: P[61].address,
      attestations: [{ prober: "prober-sg", observations: probes(100).map((p) => ({ ...p, observer: "prober-sg" })), signature: `0x${"11".repeat(65)}` }] };
    expect(() => accept(o, [unsigned])).to.throw(/evidence of .* is not valid/);
    // the same with a well-formed record the provider signed itself under the prober's name
    const forged = { ...unsigned, attestations: [await rec.attest(P[61], o, P[61].address, "prober-sg", probes()), await rec.attest(P[61], o, P[61].address, "prober-us", probes())] };
    // the prober that saw the failures left out
    const honestSg = await rec.attest(PROBERS["prober-sg"], o, P[61].address, "prober-sg", probes());
    const failingUs = await rec.attest(PROBERS["prober-us"], o, P[61].address, "prober-us", probes(50, { fails: 20 }));
    const cutShort = { ...unsigned, attestations: [honestSg] };
    // a failed probe turned into a success after the prober signed
    const altered = { ...unsigned, attestations: [honestSg, { ...failingUs, observations: failingUs.observations.map((x) => ({ ...x, ok: true, answerHash: H(x.height) })) }] };
    // another provider's good record, and a record of another order
    const goodFor62 = await probed(o, P[62], both(probes()));
    const replayed = { ...unsigned, attestations: goodFor62.attestations };
    const other = order("rpc", o.admissions, { orderId: "test-rpc-other" });
    const otherOrder = { ...unsigned, attestations: (await probed(other, P[61], both(probes()))).attestations };
    for (const [ev, why] of [[forged, "is not signed by its key"], [cutShort, "no valid attestation by prober-us"], [altered, "the attestation by prober-us is not signed"], [replayed, "is not signed by its key"], [otherOrder, "is not signed by its key"]]) {
      const r = accept(o, [ev]);
      expect(byAddress(r, P[61]).units, why).to.equal(0);
      expect(notes(r, P[61])).to.include(why);
      expect(notes(r, P[61])).to.include("incomplete: nothing accepted");
    }
    // the honest, complete record is accepted
    expect(byAddress(accept(o, [goodFor62]), P[62]).units).to.equal(1);
  });

  it("an answer counts only when committed before the reveal and received by the purchaser's key: the order's own commitment copied, an answer made after the reveal, another provider's commitment, a receipt by another key and a reveal that does not hold are refused (L113)", async () => {
    const o = order("audit", [adm(P[71], 2, "a", "aws:us-east-2:a"), adm(P[72], 3, "b", "gcp:asia-southeast1:b"), adm(P[73], 4, "c", "ovh:gra:c"), adm(P[74], 5, "d", "home:sg:d"), adm(P[75], 6, "e", "hetzner:hel1:e")]);
    const reveal = await revealOf(o);
    const honest = await answered(o, P[71], { [SUBJECT]: { figuresSha256: H(0xabc) } });
    // the advisor's case: the auditor copies what the order publishes instead of recomputing - in version 2 that is a commitment, not the figures
    const copiedOrder = await answered(o, P[72], { [SUBJECT]: { figuresSha256: o.reference.commitments[SUBJECT] } });
    // the figures taken from the reveal, committed after it
    const afterReveal = await answered(o, P[73], { [SUBJECT]: { figuresSha256: reveal.values[SUBJECT].value } }, { receivedAt: T(14) });
    // another provider's commitment and opening, signed again with one's own key
    const s = honest.submissions[0];
    const resigned = { ...s, signature: await P[74].signTypedData(rec.domainOf(o.chainId), { Commitment: rec.TYPES.Commitment }, { orderHash: rec.orderHash(o), provider: P[74].address, key: SUBJECT, commitment: s.commitment }) };
    resigned.receipt = await rec.receipt(purchaser, o, P[74].address, SUBJECT, s.commitment, T(7));
    const copiedProvider = { ...honest, provider: P[74].address, submissions: [resigned] };
    // a receipt signed by a key that is not the purchaser's
    const selfReceipt = await answered(o, P[75], { [SUBJECT]: { figuresSha256: H(0xabc) } }, { receiver: P[75] });
    const r = accept(o, [honest, copiedOrder, afterReveal, copiedProvider, selfReceipt], { reveal });
    expect([P[71], P[72], P[73], P[74], P[75]].map((w) => byAddress(r, w).units)).to.deep.equal([1, 0, 0, 0, 0]);
    expect(notes(r, P[72])).to.include("disagrees with the revealed reference");
    expect(notes(r, P[73])).to.include("not between");
    expect(notes(r, P[74])).to.include("the opening does not open the commitment");
    expect(notes(r, P[75])).to.include("the receipt is not signed by the purchaser's key");
    // the reveal itself: made before commitBy, signed by another key, or with a value that does not open the order's commitment
    expect(() => accept(o, [honest], { reveal: { ...reveal } })).to.not.throw();
    await revealOf(o, T(11, 59)).then((early) => expect(() => accept(o, [honest], { reveal: early })).to.throw(/before commitBy/));
    await revealOf(o, T(13), P[71]).then((forgedReveal) => expect(() => accept(o, [honest], { reveal: forgedReveal })).to.throw(/not signed by the purchaser's key/));
    const wrongValue = await rec.reveal(purchaser, o, { [SUBJECT]: { value: H(0xdef), salt: refSalt(SUBJECT) } }, T(13));
    expect(() => accept(o, [honest], { reveal: wrongValue })).to.throw(/does not open the order's commitment/);
  });

  it("RPC: too few checkable samples is no acceptance - one checkable answer of a hundred is not 100 percent correct; an answer the reference cannot check is no failure of availability (L114)", async () => {
    const o = order("rpc", [adm(P[81], 2, "a", "aws:us-east-2:a"), adm(P[82], 3, "b", "gcp:asia-southeast1:b"), adm(P[83], 4, "c", "ovh:gra:c"), adm(P[84], 5, "d", "home:sg:d")]);
    const at = (checkable) => (i) => (i < checkable ? 10 : 999); // height 999 is not in the reference
    // the advisor's case: 100 probes answered, 1 at a height the reference holds
    const one = await probed(o, P[81], both(probes(50, { height: at(1) }), probes(50, { height: at(0), hour: 7 })));
    // 30 checkable of 100: more than the minimum of 20, under the share of a half
    const thirty = await probed(o, P[82], both(probes(50, { height: at(15) }), probes(50, { height: at(15), hour: 7 })));
    // 60 checkable of 100, every one correct
    const sixty = await probed(o, P[83], both(probes(50, { height: at(30) }), probes(50, { height: at(30), hour: 7 })));
    // one failed probe of 100 and 60 checkable: availability 99 percent
    const oneFailed = await probed(o, P[84], both(probes(50, { fails: 1, height: (i) => (i < 31 ? 10 : 999) }), probes(50, { height: at(30), hour: 7 })));
    const r = accept(o, [one, thirty, sixty, oneFailed]);
    expect([P[81], P[82], P[83], P[84]].map((w) => byAddress(r, w).units)).to.deep.equal([0, 0, 1, 1]);
    expect(notes(r, P[81])).to.include("checkable samples 1/100");
    expect(notes(r, P[81])).to.include("too few checkable samples");
    expect(notes(r, P[82])).to.include("checkable samples 30/100");
    expect(notes(r, P[83])).to.include("availability 100/100, checkable samples 60/100");
    expect(notes(r, P[84])).to.include("availability 99/100");
  });

  it("units are counted on operators or on verified instances, never on addresses or declared failure domains: one operator in two failure domains stays one share; a purchaser buying instances counts only those it verified, up to its number (L115)", async () => {
    const ok = both(probes());
    const evs = async (o, ws) => Promise.all(ws.map((w) => probed(o, w, ok)));
    const caps = { perOperatorShare: "1" };
    // the advisor's case: 1,000 split 500 and 500; the operator spreads to a second failure domain - 666.67 under version 1
    const one = order("rpc", [adm(P[91], 2, "a", "aws:us-east-2:a"), adm(P[93], 3, "b", "gcp:asia-southeast1:b")], { caps });
    expect(accept(one, await evs(one, [P[91], P[93]])).operators.map((x) => x.amount)).to.deep.equal(["500", "500"]);
    const two = order("rpc", [adm(P[91], 2, "a", "aws:us-east-2:a"), adm(P[92], 2, "a2", "aws:eu-west-1:a2"), adm(P[93], 3, "b", "gcp:asia-southeast1:b")], { caps });
    const r2 = accept(two, await evs(two, [P[91], P[92], P[93]]));
    expect(r2.operators.map((x) => [x.operator, x.units, x.amount])).to.deep.equal([[2, 1, "500"], [3, 1, "500"]]);
    const merged = r2.providers.filter((p) => p.operator === 2 && !p.counted);
    expect(merged.length).to.equal(1);
    expect(merged[0].notes.join(" ")).to.include("the same work already counted for operator 2");
    // the evidence cannot declare its own operator or failure domain
    const declared = { ...(await probed(two, P[92], ok)), provider: { address: P[92].address, operator: 9, failureDomain: "elsewhere" } };
    expect(() => accept(two, [declared])).to.throw(/evidence of .* is not valid/);
    // a purchaser that buys instances: two verified instances of operator 2 count twice, a third beyond its number not
    const inst = { caps, metering: { unitBasis: "instance", maxInstancesPerOperator: 2 } };
    const three = order("rpc", [adm(P[91], 2, "a", "aws:us-east-2:a"), adm(P[92], 2, "a2", "aws:eu-west-1:a2"), adm(P[94], 2, "a3", "ovh:gra:a3"), adm(P[93], 3, "b", "gcp:asia-southeast1:b")], inst);
    const r3 = accept(three, await evs(three, [P[91], P[92], P[94], P[93]]));
    expect(r3.operators.map((x) => [x.operator, x.units, x.amount])).to.deep.equal([[2, 2, "666.666666"], [3, 1, "333.333333"]]);
    expect(r3.providers.filter((p) => !p.counted).map((p) => p.notes.join(" "))[0]).to.include("beyond the order's 2 instance(s) per operator");
    // instances whose failure domain the purchaser did not verify count together as one
    const unverified = order("rpc", [adm(P[91], 2, "a", "aws:us-east-2:a", false), adm(P[92], 2, "a2", "aws:eu-west-1:a2", false), adm(P[93], 3, "b", "gcp:asia-southeast1:b")], inst);
    expect(accept(unverified, await evs(unverified, [P[91], P[92], P[93]])).operators.map((x) => [x.operator, x.units])).to.deep.equal([[2, 1], [3, 1]]);
    // two operators on one verified failure domain: one of them counts
    const shared = order("rpc", [adm(P[91], 2, "a", "aws:us-east-2:a"), adm(P[93], 3, "b", "aws:us-east-2:a")], inst);
    expect(accept(shared, await evs(shared, [P[91], P[93]])).operators.map((x) => x.operator)).to.deep.equal([2]);
    // an order that admits one address twice is refused
    expect(() => accept(order("rpc", [adm(P[91], 2, "a", "x"), adm(P[91], 3, "b", "y")]), [])).to.throw(/admitted twice/);
  });

  it("a takeover is authorized only by an authorizer's signature for this provider, target and action, inside its validity: a string, another key, an expired, misdirected or replayed authorization is no authorization (L116)", async () => {
    const o = order("standby", [adm(P[121], 2, "a", "aws:us-west-2:a"), adm(P[122], 3, "b", "gcp:europe-west1:b")]);
    const cps = Array.from({ length: 20 }, (_, i) => ({ kind: "checkpoint", at: T(i), lagBlocks: 5 }));
    const seen = both([...cps, { kind: "drill", at: T(21), ok: true, recoverySeconds: 600 }, { kind: "takeover", at: T(22, 30) }], cps);
    const auth = (w, provider, over = {}) => rec.authorize(w, o, provider, { authorizer: "m5", target: "finchain-8454-sequencer", notBefore: T(22), notAfter: T(23), ...over });
    // the advisor's case: any non-empty string passed in version 1
    const asString = await probed(o, P[121], seen, { authorizations: ["arbitrary-unverified-string"] });
    expect(() => accept(o, [asString])).to.throw(/evidence of .* is not valid/);
    const onObservation = await probed(o, P[121], both([...cps, { kind: "takeover", at: T(22, 30), authorization: "arbitrary-unverified-string" }], cps));
    expect(() => accept(o, [onObservation])).to.throw(/evidence of .* is not valid/);
    const cases = [
      [await auth(P[121], P[121].address), "not signed by m5's key"],                                   // signed by the standby itself
      [await auth(m5, P[121].address, { notAfter: T(22, 15) }), "valid from"],                           // expired
      [await auth(m5, P[121].address, { target: "finchain-8454-batcher" }), "not finchain-8454-sequencer"], // another target
      [await auth(m5, P[121].address, { action: "restart" }), "not a takeover"],                          // another action
      [await auth(m5, P[122].address), "not signed by m5's key"],                                        // another provider's
      [{ ...(await auth(m5, P[121].address)), authorizer: "owner" }, "not an authorizer of the order"],
    ];
    for (const [a, why] of cases) {
      const r = accept(o, [await probed(o, P[121], seen, { authorizations: [a] })]);
      expect(byAddress(r, P[121]).units, why).to.equal(0);
      expect(byAddress(r, P[121]).violation).to.include(why);
    }
    const r = accept(o, [await probed(o, P[121], seen, { authorizations: [await auth(m5, P[121].address)] })]);
    expect([byAddress(r, P[121]).units, byAddress(r, P[121]).violation]).to.deep.equal([1, null]);
  });
  it("when the order wants one provider per failure domain, each counted entity holds a domain of its own: one operator's instances in one domain count once, and a place in another's domain takes nothing from it (L117)", async () => {
    const ok = both(probes());
    const evs = async (o, ws) => Promise.all(ws.map((w) => probed(o, w, ok)));
    const caps = { perOperatorShare: "1" };
    const amounts = (r) => r.operators.map((x) => [x.operator, x.units, x.amount]);
    // the advisor's case: counted on instances, operator 2's second instance in the same failure domain - 666.666666 under 0.4.7
    const inst = { caps, metering: { unitBasis: "instance", maxInstancesPerOperator: 2 } };
    const sameDomain = [adm(P[131], 2, "a", "aws:us-east-2:a"), adm(P[132], 2, "a2", "aws:us-east-2:a"), adm(P[133], 3, "b", "gcp:asia-southeast1:b")];
    const o1 = order("rpc", sameDomain, inst);
    const r1 = accept(o1, await evs(o1, [P[131], P[132], P[133]]));
    expect(amounts(r1)).to.deep.equal([[2, 1, "500"], [3, 1, "500"]]);
    expect(r1.providers.filter((p) => !p.counted).map((p) => p.notes.join(" "))[0]).to.include("the same work already counted for operator 2's instances in aws:us-east-2:a");
    // the same instances when the purchaser asks for no independent failure domains: it buys two instances, and counts two
    const o1b = order("rpc", sameDomain, { ...inst, eligibility: { oneProviderPerFailureDomain: false, excludePurchaserOperator: true } });
    expect(amounts(accept(o1b, await evs(o1b, [P[131], P[132], P[133]])))).to.deep.equal([[2, 2, "666.666666"], [3, 1, "333.333333"]]);
    // found while correcting it: operator 2, counted in its own domain, places an address in operator 3's only domain - under 0.4.7 the
    // tie went to the lower operator and operator 2 took the whole budget
    const o2 = order("rpc", [adm(P[131], 2, "a", "aws:us-east-2:a"), adm(P[132], 2, "a2", "gcp:asia-southeast1:b"), adm(P[133], 3, "b", "gcp:asia-southeast1:b")], { caps });
    const r2 = accept(o2, await evs(o2, [P[131], P[132], P[133]]));
    expect(amounts(r2)).to.deep.equal([[2, 1, "500"], [3, 1, "500"]]);
    expect(notes(r2, P[132])).to.include("failure domain gcp:asia-southeast1:b counted for operator 3");
    // the same counted on instances with one instance per operator: operator 2's instance in operator 3's domain would have taken it
    const o3 = order("rpc", [adm(P[131], 2, "a", "gcp:asia-southeast1:b"), adm(P[132], 2, "a2", "aws:us-east-2:a"), adm(P[133], 3, "b", "gcp:asia-southeast1:b")], { caps, metering: { unitBasis: "instance", maxInstancesPerOperator: 1 } });
    const r3 = accept(o3, await evs(o3, [P[131], P[132], P[133]]));
    expect(amounts(r3)).to.deep.equal([[2, 1, "500"], [3, 1, "500"]]);
    expect(r3.operators[0].instances).to.deep.equal(["a2"]);
    // where two operators have only one domain between them, one of them counts, as before
    const o4 = order("rpc", [adm(P[131], 2, "a", "aws:us-east-2:a"), adm(P[133], 3, "b", "aws:us-east-2:a")], { caps });
    expect(amounts(accept(o4, await evs(o4, [P[131], P[133]])))).to.deep.equal([[2, 1, "1000"]]);
    // one provider brings one evidence
    const twice = await evs(o4, [P[131], P[131]]);
    expect(() => accept(o4, twice)).to.throw(/two evidences of/);
  });

  it("an answered probe without a latency counts as slower than the bound: one timed probe of a hundred is no p95; the p95 needs 95 percent of the answered probes timed within it (L118)", async () => {
    const o = order("rpc", [adm(P[135], 2, "a", "aws:us-east-2:a"), adm(P[136], 3, "b", "gcp:asia-southeast1:b"), adm(P[137], 4, "c", "ovh:gra:c")]);
    const untimed = (list, keep) => list.map((p, i) => (keep(i) ? p : (({ latencyMs, ...rest }) => rest)(p)));
    // the advisor's case: 100 probes answered, one of them timed at 5 ms - accepted under 0.4.7
    const one = await probed(o, P[135], both(untimed(probes(50, { latency: 5 }), (i) => i === 0), untimed(probes(50, { hour: 7 }), () => false)));
    // 96 of 100 timed within the bound, and 94 of 100
    const ninetySix = await probed(o, P[136], both(untimed(probes(50), (i) => i >= 4), probes(50, { hour: 7 })));
    const ninetyFour = await probed(o, P[137], both(untimed(probes(50), (i) => i >= 6), probes(50, { hour: 7 })));
    const r = accept(o, [one, ninetySix, ninetyFour]);
    expect([P[135], P[136], P[137]].map((w) => byAddress(r, w).units)).to.deep.equal([0, 1, 0]);
    expect(notes(r, P[135])).to.include("p95 latency not measured (1/100 answered probes timed");
    expect(notes(r, P[135])).to.include("not accepted: latency");
    expect(notes(r, P[136])).to.include("p95 latency 200 ms (96/100 answered probes timed");
    expect(notes(r, P[137])).to.include("(94/100 answered probes timed");
    // an untimed probe is no failure of availability or of correctness
    expect(notes(r, P[135])).to.include("availability 100/100, checkable samples 100/100");
    expect(notes(r, P[135])).to.include("correct 100/100");
  });
});
