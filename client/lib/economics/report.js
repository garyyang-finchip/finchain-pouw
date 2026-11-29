// The operating report of one entity for one period (specs/economics/1/consolidation.md 3; P97),
// from its work records and what the entity states of its funding and balances. Three ledgers with
// per-work-type sub-ledgers, the fixed outputs, the funding kept apart, every figure with the
// nature of its source, and a missing figure that is missing and never zero.
"use strict";

const r = require("./records");
const { consolidate } = require("./consolidate");

const REPORT_SCHEMA = "finchain-pouw.economics.operating-report/1";
const reportSchema = r.loadSchema("operating-report");
const { schemaViolations } = require("../inference/evaluate");

const given = (x, currency) => (x === undefined || x === null ? r.missing(currency) : x);

/// The attempts of a record that are failures or retries: every attempt that did not complete, and
/// every completed attempt after the first that completed (a delivery made twice).
function wasted(record, currency) {
  let completed = 0;
  const out = [];
  for (const a of record.attempts) {
    if (a.outcome === "completed") { completed += 1; if (completed > 1 && a.cost) out.push(a.cost); } else if (a.cost) out.push(a.cost);
  }
  return out.filter((c) => c.currency === currency);
}

/// Build the report. `records` are the entity's work records of the period; `qualified(record)`
/// says whether a record's delivery qualified (from the evaluator, the recount or the receipt);
/// `incentive` the test points the ledger allocated to the entity in the period, by work type;
/// `funding`, `balances` and `keptApart` what the entity states, each an amount or missing.
function operatingReport({ entity, period, currency, records, qualified, deliveryTimes = [], incentive = {}, funding = {}, balances = {}, keptApart = {}, platformToken = null }) {
  const c = consolidate(records, { operator: entity.operator, currency });
  const missingFigures = [];
  const mark = (name, a) => { if (r.isMissing(a)) missingFigures.push(name); return a; };

  // the service operating ledger, by work type: revenue received from independent demand, the full cost by kind
  const byWorkType = {};
  for (const [type, t] of Object.entries(c.byWorkType)) {
    const retries = t.records.flatMap((x) => wasted(x, currency));
    const q = t.records.filter(qualified).length;
    const cost = mark(`${type}.fullCost`, t.fullCost);
    byWorkType[type] = {
      records: t.records.length, qualifiedDeliveries: q, qualifiedDeliveryRate: t.records.length === 0 ? "undefined" : (q / t.records.length).toFixed(4),
      revenueIndependent: t.revenueIndependent, revenueRelated: t.revenueRelated, internalTransfers: t.internal,
      fullCost: cost, costByKind: t.costByKind, retryAndFailureCost: r.sum(retries, currency),
      fullCostPerQualifiedDelivery: r.ratio(cost, q),
      marginalContribution: r.sub(t.revenueIndependent, cost),
      gmuMeasured: t.gmuMeasured, taskUnitsCounted: t.taskUnitsCounted,
      testPointsAllocated: incentive[type] ?? null,
    };
  }
  const revenue = mark("revenueIndependent", c.revenueIndependent);
  const cost = mark("fullCost", c.fullCost);
  const profit = r.sub(revenue, cost);
  const subsidy = r.sum([given(funding.startupSubsidy, currency), given(funding.projectProcurement, currency)].filter((x) => !r.isMissing(x)), currency);
  const report = {
    schema: REPORT_SCHEMA, entity, period, currency,
    byWorkType,
    serviceOperatingLedger: { revenueIndependent: revenue, revenueRelated: c.revenueRelated, internalTransfers: c.internal, fullCost: cost, costByKind: c.costByKind, serviceOperatingProfit: profit },
    contributionLedger: { records: records.length, qualifiedDeliveries: records.filter(qualified).length, taskUnitsCounted: c.taskUnitsCounted, gmuMeasured: c.gmuMeasured },
    incentiveLedger: { testPointsAllocated: incentive, redeemable: false, statement: "test points are the value of a function of the ledger; nothing was issued, credited or made claimable, and they are never revenue" },
    outputs: {
      qualifiedDeliveryRate: records.length === 0 ? "undefined" : (records.filter(qualified).length / records.length).toFixed(4),
      deliveryTime: deliveryTimes.length === 0 ? "missing" : { count: deliveryTimes.length, medianSeconds: median(deliveryTimes), maxSeconds: Math.max(...deliveryTimes) },
      retryCost: r.sum(records.flatMap((x) => wasted(x, currency)), currency),
      fullCostPerQualifiedDelivery: r.ratio(cost, records.filter(qualified).length),
      marginalContribution: profit,
      serviceOperatingProfit: profit,
      cashAvailable: mark("cashAvailable", given(balances.cashAvailable, currency)),
      subsidyDependence: r.isMissing(cost) || r.isMissing(subsidy) ? "missing" : r.ratio(subsidy, cost),
    },
    funding: { customerRevenue: revenue, projectProcurement: given(funding.projectProcurement, currency), holderCapital: given(funding.holderCapital, currency), startupSubsidy: given(funding.startupSubsidy, currency) },
    keptApart: {
      apiCreditBought: given(keptApart.apiCreditBought, currency), apiCreditConsumed: given(keptApart.apiCreditConsumed, currency),
      gpuPurchase: given(keptApart.gpuPurchase, currency), gpuDepreciation: given(keptApart.gpuDepreciation, currency),
      bondPrincipal: given(keptApart.bondPrincipal, currency), bondCarrying: given(keptApart.bondCarrying, currency),
      platformTokenProceeds: platformToken?.proceeds ?? r.amount("0", currency, "declared"),
      platformTokenHeld: platformToken?.held ?? null,
    },
    sources: { records: "the entity's work records of the period", funding: "stated by the entity", balances: "stated by the entity", incentive: "the ledger's allocations as audited" },
    missing: missingFigures,
    reading: [
      "Revenue is money received from demanders that are not under this operator and not related as the ledger says; related-party revenue and internal transfers are listed apart and are no evidence of external demand.",
      "The full cost includes failed, refused and retried attempts. The cost per qualified delivery divides it by the qualified deliveries, and is undefined when none qualified.",
      "A figure listed under missing could not be obtained and is not zero; a total that needs it is missing too.",
      "Test points are not revenue and not cash. The platform token's proceeds are what was actually sold; a token held is not cash.",
      "A payment on a test network is a test payment and never income.",
    ],
  };
  const problems = schemaViolations(reportSchema, report);
  if (problems.length > 0) throw new Error(`not an operating report: ${problems.join("; ")}`);
  return report;
}

function median(values) {
  const s = [...values].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

module.exports = { REPORT_SCHEMA, operatingReport, median, wasted };
