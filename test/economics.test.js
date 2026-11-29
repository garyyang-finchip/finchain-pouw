"use strict";

// The economic records beside the ledger (specs/economics/1; docs/production-increment-1.md 6,
// P97): the work record and its amounts, the operating report, and the consolidation by work type
// and by operating entity. Off chain; nothing here reads or changes the ledger.

const { expect } = require("chai");
const r = require("../client/lib/economics/records");
const { operatingReport } = require("../client/lib/economics/report");
const { consolidate } = require("../client/lib/economics/consolidate");

const USD = "USD";
const A = (v, source = "billed") => r.amount(v, USD, source);
const party = (address, operator) => ({ address, operator });
const W1 = party("0x00000000000000000000000000000000000000a1", 1); // the entity's worker
const W2 = party("0x00000000000000000000000000000000000000a2", 1); // another address of the entity
const D_IND = party("0x00000000000000000000000000000000000000b1", 2); // an independent demander
const D_REL = party("0x00000000000000000000000000000000000000b2", 1); // a demander under the entity
const D_OTHER = party("0x00000000000000000000000000000000000000c1", 3);

/// A work record of the inference work type, with the usual members; `over` changes any of them.
function record(over = {}) {
  const base = {
    versions: { profile: "g1.inference", profileVersion: 1, measurementRule: { schema: "finchain-pouw.measurement-rule/1", version: 1 }, evaluator: { name: "g1.inference-evaluator", version: "1" }, model: { name: "stand-in", revision: "0" } },
    identity: { requestId: "0x01", workIds: ["0x11"], contentKey: "0xaa", tender: { chainId: "85422", contract: "0xfA4E", tokenId: "7", submissionId: "1" }, receiptId: "3", gmuMeasured: "50", taskUnitsCounted: "1" },
    parties: { worker: W1, demander: D_IND, judge: D_IND, funder: W1, payer: D_IND },
    workType: "inference-and-model-supply",
    attempts: [{ outcome: "completed", cost: A("0.0120"), usage: { input_tokens: 6000 }, quality: { verdict: "accepted" } }],
    quote: { price: A("0.05", "declared"), unit: "per qualified delivery", validUntil: "2026-12-31T00:00:00Z", payerOfRecord: D_IND.address },
    payment: { bounty: { asset: USD, amount: "0.05", state: "paid", txHash: "0xdead" }, received: A("0.05", "onchain"), restricted: A("0", "onchain"), conditionalReceivable: A("0", "onchain"), credit: A("0", "onchain"), refunds: [], testPayment: true },
    costs: [{ kind: "gas", amount: A("0.0010", "onchain") }, { kind: "infrastructure", amount: A("0.0050", "estimate") }],
  };
  return r.workRecord({ ...base, ...over, identity: { ...base.identity, ...(over.identity ?? {}) }, parties: { ...base.parties, ...(over.parties ?? {}) }, payment: { ...base.payment, ...(over.payment ?? {}) } });
}

describe("Economic records beside the ledger", () => {
  it("keeps amounts exact with the nature of their source, and a missing figure missing, never zero (L75)", () => {
    expect(A("1.50")).to.deep.equal({ amount: "1.50", currency: USD, source: "billed", ref: null });
    expect(() => r.amount("1,50", USD, "billed")).to.throw("decimal string");
    expect(() => r.amount("1", USD, "missing")).to.throw("estimate, declared, billed or onchain");
    expect(() => r.amount("1", USD, "guess")).to.throw("estimate, declared, billed or onchain");
    // sums are exact and carry the weakest source; a missing term makes a missing sum
    expect(r.sum([A("0.1"), A("0.2"), A("0.0003", "estimate")], USD)).to.deep.equal({ amount: "0.3003", currency: USD, source: "estimate", ref: null });
    expect(r.sum([A("10", "onchain"), A("-2.5", "onchain")], USD)).to.deep.equal(A("7.5", "onchain"));
    expect(r.sum([], USD).amount).to.equal("0");
    expect(r.isMissing(r.sum([A("1"), r.missing(USD)], USD))).to.equal(true);
    expect(() => r.sum([A("1"), r.amount("1", "EUR", "billed")], USD)).to.throw("convert first");
    expect(r.sub(A("1"), A("0.25")).amount).to.equal("0.75");
    expect(r.isMissing(r.sub(A("1"), r.missing(USD)))).to.equal(true);
    // ratios: a decimal, undefined when the divisor is zero, missing when a term is missing
    expect(r.ratio(A("3"), 4)).to.equal("0.75");
    expect(r.ratio(A("3"), 0)).to.equal("undefined");
    expect(r.ratio(r.missing(USD), 4)).to.equal("missing");
    expect(r.ratio(A("1"), A("8"), 3)).to.equal("0.125");
    expect([r.fromUnits(1234500n, 4), r.fromUnits(-5n, 2), r.fromUnits(0n, 3)]).to.deep.equal(["123.45", "-0.05", "0"]);
  });

  it("builds a work record that links versions, identities, roles, attempts, quote, payment and costs, and refuses what it must not hold (L76)", () => {
    const x = record();
    expect(x.schema).to.equal("finchain-pouw.economics.work-record/1");
    expect(x.relatedParty).to.equal(false);
    expect(x.attempts[0]).to.include({ index: 0, retry: false, outcome: "completed" });
    expect(r.validateWorkRecord(x)).to.deep.equal([]);
    // the full cost includes the attempts' costs and the listed costs
    expect(r.fullCost(x, USD)).to.deep.equal({ amount: "0.018", currency: USD, source: "estimate", ref: null });
    // a retry and a refusal are attempts with their cost, and count in the full cost
    const retried = record({ attempts: [{ outcome: "refused", cost: A("0.0020") }, { outcome: "completed", cost: A("0.0120") }] });
    expect(retried.attempts.map((a) => [a.index, a.retry, a.outcome])).to.deep.equal([[0, false, "refused"], [1, true, "completed"]]);
    expect(r.fullCost(retried, USD).amount).to.equal("0.02");
    // related party: the worker's operator is the demander's or the judge's, as the ledger would say
    expect(record({ parties: { demander: D_REL, judge: D_REL, payer: D_REL } }).relatedParty).to.equal(true);
    expect(record({ parties: { demander: D_IND, judge: W2 } }).relatedParty).to.equal(true);
    expect(record({ parties: { demander: D_IND, judge: D_OTHER } }).relatedParty).to.equal(false);
    // what is refused: a payment state that is not one of the published ones, a cost kind that is not,
    // a work type that is not, an attempt outcome that is not, a credential, a test network's payment not flagged
    expect(() => record({ payment: { bounty: { asset: USD, amount: "1", state: "received" } } })).to.throw("not a work record");
    expect(() => record({ costs: [{ kind: "marketing", amount: A("1") }] })).to.throw("not a work record");
    expect(() => record({ workType: "mining" })).to.throw("not a work record");
    expect(() => record({ attempts: [{ outcome: "exploded" }] })).to.throw("not a work record");
    expect(() => record({ notes: ["apiKey sk-abcdefghijklmnop"] })).to.throw("no credential enters a record");
    expect(() => record({ payment: { testPayment: false } })).to.throw("a payment on a test network is a test payment");
    // credit in the tender contract is not money received; a conditional receivable is not either
    const credited = record({ payment: { bounty: { asset: USD, amount: "0.05", state: "credited" }, received: A("0", "onchain"), credit: A("0.05", "onchain") } });
    expect([credited.payment.received.amount, credited.payment.credit.amount]).to.deep.equal(["0", "0.05"]);
    // a missing cost stays missing in the record and in the sum
    const unknown = record({ costs: [{ kind: "model-service", amount: r.missing(USD) }] });
    expect(r.isMissing(r.fullCost(unknown, USD))).to.equal(true);
  });

  it("consolidates by work type and by entity, offsets internal transfers, lists related demand apart, and reports the fixed outputs (L77)", () => {
    const records = [
      record(),                                                                                             // independent demand, 0.05 received, cost 0.018
      record({ identity: { requestId: "0x02", workIds: ["0x12"], contentKey: "0xab" }, parties: { demander: D_IND, judge: W2, payer: D_IND } }), // related: the judge is under the entity
      record({ identity: { requestId: "0x03", workIds: ["0x13"], contentKey: "0xac", gmuMeasured: "0", taskUnitsCounted: "0" }, parties: { worker: W2, demander: D_IND, judge: D_IND, payer: D_IND },
        attempts: [{ outcome: "failed", cost: A("0.0030") }, { outcome: "completed", cost: A("0.0120") }], payment: { bounty: { asset: USD, amount: "0.05", state: "paid" }, received: A("0.05", "onchain") } }), // a retry; the delivery did not count
      record({ identity: { requestId: "0x04", workIds: ["0x14"], contentKey: "0xad" }, workType: "verification", parties: { worker: W1, demander: D_OTHER, judge: D_OTHER, payer: D_OTHER },
        attempts: [{ outcome: "completed", cost: A("0.0010") }], payment: { bounty: { asset: USD, amount: "0.02", state: "paid" }, received: A("0.02", "onchain") }, costs: [] }), // another work type
      record({ identity: { requestId: "0x05", workIds: ["0x15"], contentKey: "0xae" }, parties: { worker: D_OTHER, demander: W1, judge: W1, payer: W1 },
        payment: { bounty: { asset: USD, amount: "0.04", state: "paid" }, received: A("0.04", "onchain") }, costs: [] }), // the entity as demander: procurement, not output
    ];
    const c = consolidate(records, { operator: 1, currency: USD });
    expect(c.records).to.have.length(5);
    // revenue: independent 0.05 + 0.05 + 0.02 = 0.12; related 0.05, apart; the internal case needs both ends under the entity
    expect(c.revenueIndependent.amount).to.equal("0.12");
    expect(c.revenueRelated.amount).to.equal("0.05");
    expect(c.internal.amount).to.equal("0");
    // the cost: three inference records 0.018 + 0.018 + 0.021, the verification record 0.001, the procurement 0.04 = 0.098
    expect(c.fullCost.amount).to.equal("0.098");
    expect(c.costByKind.procurement.amount).to.equal("0.04");
    expect(c.costByKind["model-service"].amount).to.equal("0.04");
    expect(c.costByKind.gas.amount).to.equal("0.003");
    expect(Object.keys(c.byWorkType).sort()).to.deep.equal(["inference-and-model-supply", "verification"]);
    expect(c.byWorkType.verification.revenueIndependent.amount).to.equal("0.02");
    expect(c.byWorkType["inference-and-model-supply"].taskUnitsCounted).to.equal("2");
    expect(c.gmuMeasured).to.equal("150");
    // both ends under one operator: an internal transfer, offset
    const internal = consolidate([record({ parties: { worker: W1, demander: D_REL, judge: D_REL, payer: D_REL } })], { operator: 1, currency: USD });
    expect([internal.internal.amount, internal.revenueIndependent.amount, internal.revenueRelated.amount]).to.deep.equal(["0.05", "0", "0"]);
    // a record of another operator is not this entity's
    expect(consolidate([record({ parties: { worker: D_OTHER, demander: D_IND, judge: D_IND, payer: D_IND } })], { operator: 1, currency: USD }).records).to.have.length(0);

    // the operating report
    const qualified = (x) => x.identity.taskUnitsCounted === "1";
    const report = operatingReport({
      entity: { operator: 1, addresses: [W1.address, W2.address] }, period: { from: "2026-12-01", to: "2026-12-07" }, currency: USD, records, qualified, deliveryTimes: [12, 30, 9],
      incentive: { "inference-and-model-supply": "150" }, funding: { holderCapital: A("200", "declared"), startupSubsidy: A("0", "declared") }, balances: { cashAvailable: A("150.5", "declared") },
      keptApart: { apiCreditBought: A("20", "billed"), apiCreditConsumed: A("0.04", "billed") },
    });
    expect(report.schema).to.equal("finchain-pouw.economics.operating-report/1");
    expect(report.serviceOperatingLedger.revenueIndependent.amount).to.equal("0.12");
    expect(report.serviceOperatingLedger.serviceOperatingProfit.amount).to.equal("0.022");
    expect(report.outputs.qualifiedDeliveryRate).to.equal("0.8000");
    expect(report.outputs.retryCost.amount).to.equal("0.003");
    expect(report.outputs.fullCostPerQualifiedDelivery).to.equal("0.0245");
    expect(report.outputs.deliveryTime).to.deep.equal({ count: 3, medianSeconds: 12, maxSeconds: 30 });
    expect(report.outputs.subsidyDependence).to.equal("0");
    expect(report.outputs.cashAvailable.amount).to.equal("150.5");
    expect(report.incentiveLedger.redeemable).to.equal(false);
    expect(report.keptApart.platformTokenProceeds.amount).to.equal("0");
    expect(report.keptApart.apiCreditBought.amount).to.equal("20");
    expect(report.funding.projectProcurement.source).to.equal("missing");
    expect(report.missing).to.deep.equal([]);
    expect(report.byWorkType.verification.fullCostPerQualifiedDelivery).to.equal("0.001");
    // no qualified delivery: the unit cost is undefined, not zero; a missing cost makes the profit missing and is listed
    const none = operatingReport({ entity: { operator: 1 }, period: { from: "a", to: "b" }, currency: USD, records: [record({ identity: { taskUnitsCounted: "0" }, costs: [{ kind: "model-service", amount: r.missing(USD) }] })], qualified });
    expect(none.outputs.fullCostPerQualifiedDelivery).to.equal("missing");
    expect(none.missing).to.include.members(["inference-and-model-supply.fullCost", "fullCost", "cashAvailable"]);
    expect(r.isMissing(none.outputs.serviceOperatingProfit)).to.equal(true);
    const zero = operatingReport({ entity: { operator: 1 }, period: { from: "a", to: "b" }, currency: USD, records: [record({ identity: { taskUnitsCounted: "0" } })], qualified });
    expect(zero.outputs.fullCostPerQualifiedDelivery).to.equal("undefined");
    expect(zero.outputs.qualifiedDeliveryRate).to.equal("0.0000");
  });
});
