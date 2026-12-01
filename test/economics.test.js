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
    // the schema's every keyword is enforced on a record read back (E03, V026-06): the schema's
    // constant, an amount's pattern and source, a party that is not one
    const raw = JSON.parse(JSON.stringify(x));
    raw.schema = "wrong-schema"; raw.attempts[0].cost = { amount: "not-money", currency: USD, source: "invented" }; raw.parties.judge = "not-a-party";
    const issues = r.validateWorkRecord(raw);
    expect(issues.some((i) => i.includes("schema: \"wrong-schema\" is not the constant"))).to.equal(true);
    expect(issues.some((i) => i.includes("attempts[0].cost: matches none of the 2 alternatives"))).to.equal(true);
    expect(issues.some((i) => i.includes("parties.judge: matches none of the 2 alternatives"))).to.equal(true);
    // an amount arrives as a decimal string or a bigint; a number past 2^53 has lost its digits already and is refused
    expect(() => r.amount(9007199254740993, USD, "declared")).to.throw("give it as a string");
    expect(r.amount("9007199254740993", USD, "declared").amount).to.equal("9007199254740993");
    expect(r.amount(9007199254740993n, USD, "declared").amount).to.equal("9007199254740993");
    expect(() => r.amount(0.1, USD, "declared")).to.throw("not an integer");
  });

  /// A record of a payment that is not a test payment: a tender on the mainnet chain id.
  const real = (over = {}) => record({ ...over, identity: { tender: { chainId: "8454", contract: "0xfA4E", tokenId: "7", submissionId: "1" }, ...(over.identity ?? {}) }, payment: { testPayment: false, ...(over.payment ?? {}) } });

  it("consolidates by work type and by entity, offsets internal transfers, lists related demand apart, and reports the fixed outputs (L77)", () => {
    const records = [
      real(),                                                                                             // independent demand, 0.05 received, cost 0.018
      real({ identity: { requestId: "0x02", workIds: ["0x12"], contentKey: "0xab" }, parties: { demander: D_IND, judge: W2, payer: D_IND } }), // related: the judge is under the entity
      real({ identity: { requestId: "0x03", workIds: ["0x13"], contentKey: "0xac", gmuMeasured: "0", taskUnitsCounted: "0" }, parties: { worker: W2, demander: D_IND, judge: D_IND, payer: D_IND },
        attempts: [{ outcome: "failed", cost: A("0.0030") }, { outcome: "completed", cost: A("0.0120") }], payment: { bounty: { asset: USD, amount: "0.05", state: "paid" }, received: A("0.05", "onchain") } }), // a retry; the delivery did not count
      real({ identity: { requestId: "0x04", workIds: ["0x14"], contentKey: "0xad" }, workType: "verification", parties: { worker: W1, demander: D_OTHER, judge: D_OTHER, payer: D_OTHER },
        attempts: [{ outcome: "completed", cost: A("0.0010") }], payment: { bounty: { asset: USD, amount: "0.02", state: "paid" }, received: A("0.02", "onchain") }, costs: [] }), // another work type
      real({ identity: { requestId: "0x05", workIds: ["0x15"], contentKey: "0xae" }, parties: { worker: D_OTHER, demander: W1, judge: W1, payer: W1 },
        payment: { bounty: { asset: USD, amount: "0.04", state: "paid" }, received: A("0.04", "onchain") }, costs: [] }), // the entity as demander: procurement, not output
    ];
    const c = consolidate(records, { operator: 1, currency: USD });
    // the entity's own deliveries are four; what it bought is procurement, apart
    expect([c.records.length, c.procurement.records, c.procurement.settled]).to.deep.equal([4, 1, 1]);
    // revenue: independent 0.05 + 0.05 + 0.02 = 0.12; related 0.05, apart; by the payer's operator over both; nothing internal
    expect(c.revenueIndependent.amount).to.equal("0.12");
    expect(c.revenueByPayerOperator).to.deep.equal({ 2: A("0.15", "onchain"), 3: A("0.02", "onchain") });
    expect(c.revenueRelated.amount).to.equal("0.05");
    expect([c.internal.amount, c.revenueUnattributed.amount, c.testPayments.amount]).to.deep.equal(["0", "0", "0"]);
    // the cost: three inference records 0.018 + 0.018 + 0.021, the verification record 0.001, the procurement paid 0.04 = 0.098
    expect(c.fullCost.amount).to.equal("0.098");
    expect(c.costCoverage).to.deep.equal({ complete: true, attemptsWithoutCost: 0, unconverted: [], recordsIncomplete: 0 });
    expect(c.costByKind.procurement.amount).to.equal("0.04");
    expect(c.costByKind["model-service"].amount).to.equal("0.04");
    expect(c.costByKind.gas.amount).to.equal("0.003");
    expect(Object.keys(c.byWorkType).sort()).to.deep.equal(["inference-and-model-supply", "verification"]);
    expect(c.byWorkType.verification.revenueIndependent.amount).to.equal("0.02");
    expect(c.byWorkType["inference-and-model-supply"].taskUnitsCounted).to.equal("2");
    expect(c.gmuMeasured).to.equal("150");
    expect(c.alignment).to.deep.equal({ given: 5, aligned: 5, duplicates: [], conflicts: [] });
    // both ends under one operator: an internal transfer, offset
    const internal = consolidate([real({ parties: { worker: W1, demander: D_REL, judge: D_REL, payer: D_REL } })], { operator: 1, currency: USD });
    expect([internal.internal.amount, internal.revenueIndependent.amount, internal.revenueRelated.amount]).to.deep.equal(["0.05", "0", "0"]);
    // a record of another operator is not this entity's
    expect(consolidate([real({ parties: { worker: D_OTHER, demander: D_IND, judge: D_IND, payer: D_IND } })], { operator: 1, currency: USD }).records).to.have.length(0);

    // the operating report
    const qualified = (x) => x.identity.taskUnitsCounted === "1";
    const report = operatingReport({
      entity: { operator: 1, addresses: [W1.address, W2.address] }, period: { from: "2026-12-01", to: "2026-12-07" }, currency: USD, records, qualified, deliveryTimes: [12, 30, 9],
      incentive: { "inference-and-model-supply": "150" }, funding: { holderCapital: A("200", "declared"), startupSubsidy: A("0", "declared"), projectProcurement: A("0", "declared") }, balances: { cashAvailable: A("150.5", "declared") },
      keptApart: { apiCreditBought: A("20", "billed"), apiCreditConsumed: A("0.04", "billed") },
    });
    expect(report.schema).to.equal("finchain-pouw.economics.operating-report/1");
    expect(report.serviceOperatingLedger.revenueIndependent.amount).to.equal("0.12");
    expect(report.serviceOperatingLedger.serviceOperatingProfit.amount).to.equal("0.022");
    expect(report.serviceOperatingLedger.procurement).to.include({ records: 1, settled: 1, qualifiedBought: 1 });
    // the delivery figures are the entity's own: four deliveries, three qualified
    expect(report.contributionLedger).to.include({ deliveries: 4, qualifiedDeliveries: 3, procurementRecords: 1 });
    expect(report.outputs.qualifiedDeliveryRate).to.equal("0.7500");
    expect(report.outputs.retryCost.amount).to.equal("0.003");
    expect(report.outputs.fullCostPerQualifiedDelivery).to.equal("0.032666");
    expect(report.outputs.deliveryTime).to.deep.equal({ count: 3, medianSeconds: 12, maxSeconds: 30 });
    expect(report.outputs.subsidyDependence).to.equal("0");
    expect(report.outputs.marginalContribution).to.equal("unavailable");
    expect(report.outputs.cashAvailable.amount).to.equal("150.5");
    expect(report.incentiveLedger.redeemable).to.equal(false);
    expect(report.keptApart.platformTokenProceeds.amount).to.equal("0");
    expect(report.keptApart.apiCreditBought.amount).to.equal("20");
    expect(report.missing).to.deep.equal([]);
    expect(report.byWorkType.verification.fullCostPerQualifiedDelivery).to.equal("0.001");
    expect(report.byWorkType.verification.deliveries).to.deep.equal({ records: 1, qualified: 1, qualifiedDeliveryRate: "1.0000" });
    // no qualified delivery: the unit cost is undefined, not zero; a missing cost makes the profit missing and is listed
    const none = operatingReport({ entity: { operator: 1 }, period: { from: "a", to: "b" }, currency: USD, records: [real({ identity: { taskUnitsCounted: "0" }, costs: [{ kind: "model-service", amount: r.missing(USD) }] })], qualified });
    expect(none.outputs.fullCostPerQualifiedDelivery).to.equal("missing");
    expect(none.missing).to.include.members(["inference-and-model-supply.fullCost", "fullCost", "cashAvailable"]);
    expect(r.isMissing(none.outputs.serviceOperatingProfit)).to.equal(true);
    const zero = operatingReport({ entity: { operator: 1 }, period: { from: "a", to: "b" }, currency: USD, records: [real({ identity: { taskUnitsCounted: "0" } })], qualified });
    expect(zero.outputs.fullCostPerQualifiedDelivery).to.equal("undefined");
    expect(zero.outputs.qualifiedDeliveryRate).to.equal("0.0000");
  });

  it("lists a test payment and never counts it as revenue, lets a missing or unconverted figure make its total missing, keeps a commitment from being a cost, and judges demand relation and funding source apart (L84, V026-07)", () => {
    const qualified = () => true;
    const report = (records, over = {}) => operatingReport({ entity: { operator: 1 }, period: { from: "a", to: "b" }, currency: USD, records, qualified, ...over });
    // E01: a payment on the test network, flagged as such: listed under testPayments, revenue 0, the profit the cost alone
    const test = record(); // chain 85422, testPayment true
    const e1 = report([test]);
    expect([e1.serviceOperatingLedger.testPayments.amount, e1.serviceOperatingLedger.revenueIndependent.amount, e1.serviceOperatingLedger.serviceOperatingProfit.amount]).to.deep.equal(["0.05", "0", "-0.018"]);
    // E02a: an attempt whose cost was not recorded: the full cost is missing, not the other costs' sum, and the coverage says so
    const nullCost = real({ attempts: [{ outcome: "completed", cost: null }] });
    expect(r.fullCost(nullCost, USD).source).to.equal("missing");
    expect(r.costCoverage(nullCost, USD)).to.include({ attemptsWithoutCost: 1, complete: false });
    const e2 = report([nullCost]);
    expect([e2.serviceOperatingLedger.fullCost.source, e2.serviceOperatingLedger.costCoverage.attemptsWithoutCost]).to.deep.equal(["missing", 1]);
    expect(e2.missing).to.include("fullCost (1 attempt(s) without a cost)");
    expect(r.isMissing(e2.outputs.serviceOperatingProfit)).to.equal(true);
    // E02b: a cost in another currency without a conversion: not dropped; the total is missing until it is converted
    const eur = real({ attempts: [{ outcome: "completed", cost: r.amount("10", "EUR", "billed") }] });
    expect(r.costCoverage(eur, USD)).to.include({ complete: false });
    expect(r.costCoverage(eur, USD).unconverted).to.deep.equal(["EUR"]);
    const e2b = report([eur]);
    expect([e2b.serviceOperatingLedger.fullCost.source, e2b.serviceOperatingLedger.costCoverage.unconverted]).to.deep.equal(["missing", ["EUR"]]);
    expect(e2b.missing.some((m) => m.includes("amounts in EUR not converted to USD"))).to.equal(true);
    const eurListed = real({ costs: [{ kind: "infrastructure", amount: r.amount("20", "EUR", "billed") }, { kind: "gas", amount: A("0.001", "onchain") }] });
    expect([r.fullCost(eurListed, USD).source, r.costCoverage(eurListed, USD).unconverted, r.costCoverage(eurListed, USD).parts.length]).to.deep.equal(["missing", ["EUR"], 2]);
    expect(report([eurListed]).serviceOperatingLedger.costCoverage.unconverted).to.deep.equal(["EUR"]);
    // E02c: funding not stated: the dependence on it is missing, not zero; GMU and units not read: missing, not zero
    const e2c = report([real()]);
    expect(e2c.outputs.subsidyDependence).to.equal("missing");
    expect(e2c.missing.some((m) => m.startsWith("subsidyDependence (funding.startupSubsidy, funding.projectProcurement not obtained)"))).to.equal(true);
    const noGmu = report([real({ identity: { gmuMeasured: null, taskUnitsCounted: null } })]);
    expect([noGmu.contributionLedger.gmuMeasured, noGmu.contributionLedger.taskUnitsCounted, noGmu.contributionLedger.coverage]).to.deep.equal(["missing", "missing", { gmuMissingIn: 1, unitsMissingIn: 1, of: 1 }]);
    expect(noGmu.missing).to.include.members(["gmuMeasured (1 of 1 records)", "taskUnitsCounted (1 of 1 records)"]);
    // with both parts of the funding stated, the dependence is a figure
    const stated = report([real()], { funding: { startupSubsidy: A("0.009", "declared"), projectProcurement: A("0", "declared") } });
    expect(stated.outputs.subsidyDependence).to.equal("0.5");
    // E05b: a bounty the entity committed to as demander and has not paid is a commitment, listed, and not a cost; its source is the record's, not onchain by fiat
    const unpaid = real({ parties: { worker: D_OTHER, demander: W1, judge: W1, payer: W1 }, payment: { bounty: { asset: USD, amount: "100", state: "unpaid" }, received: A("0", "declared") }, costs: [], attempts: [] });
    const e5 = report([unpaid], { qualified: () => false });
    expect([e5.serviceOperatingLedger.fullCost.amount, e5.serviceOperatingLedger.procurement.cost.amount, e5.serviceOperatingLedger.procurement.commitments]).to.deep.equal(["0", "0", [{ requestId: "0x01", asset: USD, amount: "100", state: "unpaid" }]]);
    expect([e5.contributionLedger.deliveries, e5.contributionLedger.qualifiedDeliveries, e5.contributionLedger.procurementRecords]).to.deep.equal([0, 0, 1]);
    const paidProcurement = real({ parties: { worker: D_OTHER, demander: W1, judge: W1, payer: W1 }, payment: { bounty: { asset: USD, amount: "100", state: "paid" }, received: A("100", "declared") }, costs: [], attempts: [] });
    const e5p = report([paidProcurement]);
    expect([e5p.serviceOperatingLedger.procurement.cost.amount, e5p.serviceOperatingLedger.procurement.cost.source, e5p.serviceOperatingLedger.fullCost.amount]).to.deep.equal(["100", "declared", "100"]);
    // E04a: a demander whose operator is not known is not independent: unattributed, apart
    const unknown = real({ parties: { demander: party(D_IND.address, null), judge: party(D_IND.address, null) } });
    const e4 = report([unknown]);
    expect([e4.serviceOperatingLedger.revenueIndependent.amount, e4.serviceOperatingLedger.revenueUnattributed.amount]).to.deep.equal(["0", "0.05"]);
    // E04b: the payer is the entity's own address while the demander is another's: the money moved inside, an internal transfer
    const paidInside = real({ parties: { payer: W2 }, quote: { price: A("0.05", "declared"), unit: "per qualified delivery", validUntil: null, payerOfRecord: W2.address } });
    const e4b = report([paidInside]);
    expect([e4b.serviceOperatingLedger.revenueIndependent.amount, e4b.serviceOperatingLedger.internalTransfers.amount]).to.deep.equal(["0", "0.05"]);
    // the payer not known: unattributed as well; independent revenue says whose money it was
    const noPayer = real({ parties: { payer: null }, quote: { price: A("0.05", "declared"), unit: "per qualified delivery", validUntil: null, payerOfRecord: "unknown" } });
    expect(report([noPayer]).serviceOperatingLedger.revenueUnattributed.amount).to.equal("0.05");
    expect(report([real()]).serviceOperatingLedger.revenueByPayerOperator).to.deep.equal({ 2: A("0.05", "onchain") });
    // the test payment's costs are real costs: listed in the cost, with the payment apart
    expect(e1.serviceOperatingLedger.fullCost.amount).to.equal("0.018");
    expect(e1.reading.some((l) => l.includes("a test payment is never income"))).to.equal(true);
  });

  it("counts a request once, lists two versions of one request as a conflict counted nowhere, normalizes the operator, offsets an internal purchase on both sides, and divides by the entity's own deliveries (L85, V026-08)", () => {
    const qualified = () => true;
    const report = (records, over = {}) => operatingReport({ entity: { operator: 1 }, period: { from: "a", to: "b" }, currency: USD, records, qualified, ...over });
    // E05a: the same record twice is one record
    const x = real();
    const once = report([x]); const twice = report([x, x]);
    expect([twice.serviceOperatingLedger.revenueIndependent.amount, twice.contributionLedger.taskUnitsCounted, twice.contributionLedger.deliveries]).to.deep.equal([once.serviceOperatingLedger.revenueIndependent.amount, "1", 1]);
    expect(twice.alignment).to.deep.equal({ given: 2, aligned: 1, duplicates: [{ requestId: "0x01", copies: 2 }], conflicts: [] });
    // two versions of one request: a conflict, listed, counted nowhere, and named under missing
    const other = real({ payment: { bounty: { asset: USD, amount: "0.06", state: "paid" }, received: A("0.06", "onchain") } });
    const conflict = report([x, other, real({ identity: { requestId: "0x09", workIds: ["0x19"], contentKey: "0xa9" } })]);
    expect(conflict.alignment.conflicts.map((c) => [c.requestId, c.versions.length])).to.deep.equal([["0x01", 2]]);
    expect([conflict.serviceOperatingLedger.revenueIndependent.amount, conflict.contributionLedger.deliveries]).to.deep.equal(["0.05", 1]);
    expect(conflict.missing).to.include("request 0x01: 2 versions in conflict, counted nowhere");
    // E06: the entity's operator as a string: normalized, and the records are the entity's
    const asText = report([x], { entity: { operator: "1" } });
    expect([asText.entity.operator, asText.serviceOperatingLedger.revenueIndependent.amount, asText.contributionLedger.qualifiedDeliveries]).to.deep.equal([1, "0.05", 1]);
    expect(() => report([x], { entity: { operator: "one" } })).to.throw("a whole number as the policy declares it");
    expect(() => consolidate([x], { operator: null, currency: USD })).to.throw("the entity's operator is required");
    // E04c: a chain inside the entity: the agent (W1) receives 0.10 from an independent demander and
    // pays 0.04 to its own supply module (W2), which buys 0.01 outside. The internal payment is
    // offset on both sides: revenue 0.10, internal 0.04, the purchase that paid it offset, the
    // entity's cost the outside cost alone (0.005 infrastructure + 0.01 model)
    const parent = real({ workType: "agent-execution-and-orchestration", attempts: [], payment: { bounty: { asset: USD, amount: "0.1", state: "paid" }, received: A("0.1", "onchain") },
      costs: [{ kind: "model-service", amount: A("0.04", "declared"), purchaseRef: "internal-model-payment" }, { kind: "infrastructure", amount: A("0.005", "estimate") }] });
    const child = real({ identity: { requestId: "0x02", workIds: ["0x12"], contentKey: "0xab" }, parties: { worker: W2, demander: W1, judge: W1, payer: W1 },
      quote: { price: A("0.04", "declared"), unit: "per qualified delivery", validUntil: null, payerOfRecord: W1.address },
      payment: { bounty: { asset: USD, amount: "0.04", state: "paid" }, received: r.amount("0.04", USD, "onchain", "internal-model-payment") },
      attempts: [{ outcome: "completed", cost: A("0.01") }], costs: [] });
    const c = consolidate([parent, child], { operator: 1, currency: USD });
    expect([c.revenueIndependent.amount, c.internal.amount, c.internalCostsOffset.amount, c.fullCost.amount]).to.deep.equal(["0.1", "0.04", "0.04", "0.015"]);
    expect(c.costByKind).to.deep.equal({ infrastructure: A("0.005", "estimate"), "model-service": A("0.01") });
    expect(c.byWorkType["agent-execution-and-orchestration"].internalCostsOffset.amount).to.equal("0.04");
    expect(c.byWorkType["inference-and-model-supply"].internal.amount).to.equal("0.04");
    // a purchase whose reference names no payment inside the entity stays a cost
    const outside = real({ costs: [{ kind: "model-service", amount: A("0.04", "declared"), purchaseRef: "some-vendor-invoice" }], attempts: [] });
    expect(consolidate([outside], { operator: 1, currency: USD }).fullCost.amount).to.equal("0.04");
    // E05c: a record where the entity is the demander only is not one of its deliveries: the delivery
    // denominator counts its own deliveries, the procurement is listed apart with what it bought
    const bought = real({ identity: { requestId: "0x05", workIds: ["0x15"], contentKey: "0xae" }, parties: { worker: D_OTHER, demander: W1, judge: W1, payer: W1 }, payment: { bounty: { asset: USD, amount: "0.04", state: "paid" }, received: A("0.04", "onchain") }, costs: [], attempts: [] });
    const mixed = report([x, bought]);
    expect([mixed.contributionLedger.deliveries, mixed.contributionLedger.qualifiedDeliveries, mixed.outputs.qualifiedDeliveryRate, mixed.outputs.fullCostPerQualifiedDelivery]).to.deep.equal([1, 1, "1.0000", "0.058"]);
    expect(mixed.serviceOperatingLedger.procurement).to.include({ records: 1, settled: 1, qualifiedBought: 1 });
    // the marginal contribution is unavailable, and the profit keeps its one name
    expect([mixed.outputs.marginalContribution, mixed.byWorkType["inference-and-model-supply"].marginalContribution]).to.deep.equal(["unavailable", "unavailable"]);
    expect(mixed.outputs.serviceOperatingProfit.amount).to.equal("-0.008");
    expect(mixed.byWorkType["inference-and-model-supply"].serviceOperatingBalance.amount).to.equal("-0.008");
  });

  it("carries a missing figure into every subtotal, counts one economic flow once across records, tells the procurement's cash, credit and test payments apart, and judges the payer before the demand (L86, V027)", () => {
    const qualified = () => true;
    const report = (records, over = {}) => operatingReport({ entity: { operator: 1 }, period: { from: "a", to: "b" }, currency: USD, records, qualified, ...over });
    const F = (over = {}) => ({ outcome: "failed", cost: null, ...over });
    // 1. a failed attempt whose cost was not recorded: the full cost missing - and the retry cost
    // missing too, with the known part named, not 0; an EUR cost in a kind makes that kind missing
    const unknownRetry = real({ attempts: [F(), { outcome: "completed", cost: A("0.0120") }] });
    const e1 = report([unknownRetry]);
    expect([e1.outputs.retryCost.source, e1.serviceOperatingLedger.fullCost.source]).to.deep.equal(["missing", "missing"]);
    expect(e1.missing.some((m) => m.startsWith("retryCost (an attempt's cost not obtained or not converted; 0 USD known)"))).to.equal(true);
    expect(e1.byWorkType["inference-and-model-supply"].retryAndFailureCost.source).to.equal("missing");
    const knownRetry = real({ attempts: [F({ cost: A("0.0030") }), { outcome: "completed", cost: A("0.0120") }] });
    expect(report([knownRetry]).outputs.retryCost.amount).to.equal("0.003");
    const eurKind = real({ costs: [{ kind: "infrastructure", amount: r.amount("20", "EUR", "billed") }, { kind: "infrastructure", amount: A("0.001", "estimate") }, { kind: "gas", amount: A("0.002", "onchain") }] });
    const e1b = report([eurKind]);
    expect([e1b.serviceOperatingLedger.costByKind.infrastructure.source, e1b.serviceOperatingLedger.costByKind.gas.amount]).to.deep.equal(["missing", "0.002"]);
    expect(e1b.serviceOperatingLedger.costByKindCoverage.infrastructure).to.deep.equal({ complete: false, known: A("0.001", "estimate"), unconverted: ["EUR"] });
    expect(e1b.missing).to.include("costByKind.infrastructure (amounts in EUR not converted; 0.001 USD known)");
    // 2. one economic flow across two records: the customer task's cost line of 40 names the
    // payment of the entity's own procurement record of 40 (the upstream supplier, outside): the
    // flow is counted once, at the procurement; cost 40, profit 60 - not cost 80
    const customer = real({ workType: "agent-execution-and-orchestration", attempts: [], payment: { bounty: { asset: USD, amount: "100", state: "paid" }, received: A("100", "onchain") },
      costs: [{ kind: "model-service", amount: A("40", "declared"), purchaseRef: "supplier-invoice-77" }] });
    const upstream = real({ identity: { requestId: "0x02", workIds: ["0x12"], contentKey: "0xab" }, parties: { worker: D_OTHER, demander: W1, judge: W1, payer: W1 },
      quote: { price: A("40", "declared"), unit: "per qualified delivery", validUntil: null, payerOfRecord: W1.address },
      payment: { bounty: { asset: USD, amount: "40", state: "paid" }, received: r.amount("40", USD, "onchain", "supplier-invoice-77") }, attempts: [], costs: [] });
    const e2 = report([customer, upstream]);
    expect([e2.serviceOperatingLedger.fullCost.amount, e2.serviceOperatingLedger.serviceOperatingProfit.amount, e2.serviceOperatingLedger.procurement.cost.amount]).to.deep.equal(["40", "60", "40"]);
    expect(e2.serviceOperatingLedger.linkedToProcurement).to.deep.equal([{ amount: A("40", "declared"), purchaseRef: "supplier-invoice-77", requestId: "0x01", procurement: "0x02" }]);
    expect(e2.serviceOperatingLedger.costByKind).to.deep.equal({ procurement: A("40", "onchain", "supplier-invoice-77") });
    const unlinked = report([customer, real({ ...upstream, identity: { requestId: "0x02", workIds: ["0x12"], contentKey: "0xab" }, payment: { bounty: { asset: USD, amount: "40", state: "paid" }, received: A("40", "onchain") } })]);
    expect(unlinked.serviceOperatingLedger.fullCost.amount).to.equal("80"); // two flows that name no common reference stay two
    // 3. the procurement side: a test payment the entity made is listed and is no cost; a bounty
    // credited in the contract and not received is credit owed, a cost and an obligation, not 0
    const testBuy = record({ identity: { requestId: "0x03", workIds: ["0x13"], contentKey: "0xac" }, parties: { worker: D_OTHER, demander: W1, judge: W1, payer: W1 },
      payment: { bounty: { asset: USD, amount: "100", state: "paid" }, received: A("100", "onchain"), testPayment: true }, attempts: [], costs: [] });
    const e3 = report([testBuy]);
    expect([e3.serviceOperatingLedger.procurement.cost.amount, e3.serviceOperatingLedger.procurement.testPayments.amount, e3.serviceOperatingLedger.procurement.test, e3.serviceOperatingLedger.fullCost.amount]).to.deep.equal(["0", "100", 1, "0"]);
    const creditedBuy = real({ identity: { requestId: "0x04", workIds: ["0x14"], contentKey: "0xad" }, parties: { worker: D_OTHER, demander: W1, judge: W1, payer: W1 },
      payment: { bounty: { asset: USD, amount: "100", state: "credited" }, received: A("0", "onchain"), credit: A("100", "onchain") }, attempts: [], costs: [] });
    const e3b = report([creditedBuy]);
    expect([e3b.serviceOperatingLedger.procurement.cost.amount, e3b.serviceOperatingLedger.procurement.cashPaid.amount, e3b.serviceOperatingLedger.procurement.creditOwed.amount, e3b.serviceOperatingLedger.fullCost.amount, e3b.serviceOperatingLedger.costCoverage.complete]).to.deep.equal(["100", "0", "100", "100", true]);
    // the worker's side of a credit: earned, with the credit listed as outstanding
    const creditedEarn = real({ payment: { bounty: { asset: USD, amount: "0.05", state: "credited" }, received: A("0", "onchain"), credit: A("0.05", "onchain") } });
    const e3c = report([creditedEarn]);
    expect([e3c.serviceOperatingLedger.revenueIndependent.amount, e3c.serviceOperatingLedger.creditOutstanding.amount]).to.deep.equal(["0.05", "0.05"]);
    // 4. the payer before the demand: worker and demander both the entity's, the payer an outside
    // operator - related demand with outside money, not an internal transfer; the payer not known -
    // unattributed; payer and recipient both the entity's - internal
    const outsidePaid = real({ parties: { worker: W1, demander: D_REL, judge: D_REL, payer: D_IND }, quote: { price: A("0.05", "declared"), unit: "per qualified delivery", validUntil: null, payerOfRecord: D_IND.address } });
    const e4 = report([outsidePaid]);
    expect([e4.serviceOperatingLedger.internalTransfers.amount, e4.serviceOperatingLedger.revenueRelated.amount, e4.serviceOperatingLedger.revenueIndependent.amount, e4.serviceOperatingLedger.revenueByPayerOperator]).to.deep.equal(["0", "0.05", "0", { 2: A("0.05", "onchain") }]);
    const unknownPaid = real({ parties: { worker: W1, demander: D_REL, judge: D_REL, payer: null }, quote: { price: A("0.05", "declared"), unit: "per qualified delivery", validUntil: null, payerOfRecord: "unknown" } });
    expect(report([unknownPaid]).serviceOperatingLedger.revenueUnattributed.amount).to.equal("0.05");
    const insidePaid = real({ parties: { worker: W1, demander: D_REL, judge: D_REL, payer: D_REL } });
    expect(report([insidePaid]).serviceOperatingLedger.internalTransfers.amount).to.equal("0.05");
    // an outside payer does not make the demand independent: the demander still decides that
    const outsidePayerIndependentDemand = real({ parties: { payer: D_OTHER } });
    expect(report([outsidePayerIndependentDemand]).serviceOperatingLedger.revenueIndependent.amount).to.equal("0.05");
    expect(report([real({ parties: { worker: W1, demander: W2, judge: W2, payer: D_OTHER }, quote: { price: A("0.05", "declared"), unit: "per qualified delivery", validUntil: null, payerOfRecord: D_OTHER.address } })]).serviceOperatingLedger.revenueRelated.amount).to.equal("0.05");
    // the internal offset of a purchase needs the payment inside: a cost line naming a payment the
    // entity received from an outside payer is not offset
    const parentOutside = real({ workType: "agent-execution-and-orchestration", attempts: [], payment: { bounty: { asset: USD, amount: "0.1", state: "paid" }, received: A("0.1", "onchain") },
      costs: [{ kind: "model-service", amount: A("0.04", "declared"), purchaseRef: "ref-x" }] });
    const childOutsidePaid = real({ identity: { requestId: "0x05", workIds: ["0x15"], contentKey: "0xae" }, parties: { worker: W2, demander: W1, judge: W1, payer: D_IND },
      quote: { price: A("0.04", "declared"), unit: "per qualified delivery", validUntil: null, payerOfRecord: D_IND.address },
      payment: { bounty: { asset: USD, amount: "0.04", state: "paid" }, received: r.amount("0.04", USD, "onchain", "ref-x") }, attempts: [{ outcome: "completed", cost: A("0.01") }], costs: [] });
    const c4 = consolidate([parentOutside, childOutsidePaid], { operator: 1, currency: USD });
    expect([c4.internal.amount, c4.internalCostsOffset.amount, c4.revenueRelated.amount, c4.fullCost.amount]).to.deep.equal(["0", "0", "0.04", "0.05"]);
  });
});
