// The operating report of one entity for one period (specs/economics/1/consolidation.md 3; P97),
// from its work records and what the entity states of its funding and balances. Three ledgers with
// per-work-type sub-ledgers, the fixed outputs, the funding kept apart, every figure with the
// nature of its source, and a missing figure that is missing and never zero. Version 0.2.7
// (V026-07, V026-08): test payments listed and never revenue; demand relation and funding source
// judged apart; the delivery figures over the entity's own deliveries and its procurement apart;
// a request counted once and a conflict counted nowhere; a total that needs a missing figure
// missing, with its coverage named; and the marginal contribution unavailable until a
// classification of variable and fixed cost exists, in place of a second name for the profit.
"use strict";

const r = require("./records");
const { consolidate, subtotal } = require("./consolidate");

const REPORT_SCHEMA = "finchain-pouw.economics.operating-report/1";
const reportSchema = r.loadSchema("operating-report");

const given = (x, currency) => (x === undefined || x === null ? r.missing(currency) : x);

/// The attempts of a record that are failures or retries: every attempt that did not complete, and
/// every completed attempt after the first that completed (a delivery made twice). Their costs,
/// with a null for one not recorded, so that the retry cost is missing when one of them is (V027):
/// a failed attempt whose cost was not recorded is not a retry that cost nothing.
function wasted(record) {
  let completed = 0;
  const out = [];
  for (const a of record.attempts) {
    if (a.outcome === "completed") { completed += 1; if (completed > 1) out.push(a.cost ?? null); } else out.push(a.cost ?? null);
  }
  return out;
}
const retryCost = (records, currency) => subtotal(records.flatMap((x) => wasted(x)), currency);

const rate = (part, whole) => (whole === 0 ? "undefined" : (part / whole).toFixed(4));

/// Build the report. `records` are the entity's work records of the period; `qualified(record)`
/// says whether a record's delivery qualified (from the evaluator, the recount or the receipt);
/// `incentive` the test points the ledger allocated to the entity in the period, by work type;
/// `funding`, `balances` and `keptApart` what the entity states, each an amount or missing.
function operatingReport({ entity, period, currency, records, qualified, deliveryTimes = [], incentive = {}, funding = {}, balances = {}, keptApart = {}, platformToken = null }) {
  const c = consolidate(records, { operator: entity.operator, currency });
  const missingFigures = [];
  const mark = (name, a) => { if (r.isMissing(a)) missingFigures.push(name); return a; };
  const coverageText = (cov) => [cov.attemptsWithoutCost > 0 ? `${cov.attemptsWithoutCost} attempt(s) without a cost` : null, cov.unconverted.length > 0 ? `amounts in ${cov.unconverted.join(", ")} not converted to ${currency}` : null].filter(Boolean).join("; ");
  const costOf = (name, t) => { const a = t.fullCost; if (r.isMissing(a)) missingFigures.push(`${name}${coverageText(t.costCoverage) ? ` (${coverageText(t.costCoverage)})` : ""}`); return a; };
  for (const x of c.alignment.conflicts) missingFigures.push(`request ${x.requestId}: ${x.versions.length} versions in conflict, counted nowhere`);

  // the service operating ledger, by work type
  const byWorkType = {};
  for (const [type, t] of Object.entries(c.byWorkType)) {
    const retries = retryCost(t.records, currency);
    if (!retries.complete) missingFigures.push(`${type}.retryAndFailureCost (an attempt's cost not obtained or not converted; ${retries.known.amount} ${currency} known)`);
    for (const [kind, cov] of Object.entries(t.costByKindCoverage)) missingFigures.push(`${type}.costByKind.${kind} (${cov.unconverted.length > 0 ? `amounts in ${cov.unconverted.join(", ")} not converted` : "a part not obtained"}; ${cov.known.amount} ${currency} known)`);
    const q = t.records.filter(qualified).length;
    const cost = costOf(`${type}.fullCost`, t);
    byWorkType[type] = {
      deliveries: { records: t.records.length, qualified: q, qualifiedDeliveryRate: rate(q, t.records.length) },
      procurement: { ...t.procurement, qualifiedBought: t.procurementRecords.filter(qualified).length },
      revenueIndependent: t.revenueIndependent, revenueRelated: t.revenueRelated, revenueUnattributed: t.revenueUnattributed, internalTransfers: t.internal, testPayments: t.testPayments, creditOutstanding: t.creditOutstanding,
      revenueByPayerOperator: t.revenueByPayerOperator,
      fullCost: cost, costByKind: t.costByKind, costByKindCoverage: t.costByKindCoverage, costCoverage: t.costCoverage, internalCostsOffset: t.internalCostsOffset, linkedToProcurement: t.linkedToProcurement, retryAndFailureCost: retries.total,
      fullCostPerQualifiedDelivery: r.ratio(cost, q),
      serviceOperatingBalance: r.sub(t.revenueIndependent, cost),
      marginalContribution: "unavailable",
      gmuMeasured: t.gmuMeasured, taskUnitsCounted: t.taskUnitsCounted, contributionCoverage: t.contributionCoverage,
      testPointsAllocated: incentive[type] ?? null,
    };
    if (t.gmuMeasured === "missing") missingFigures.push(`${type}.gmuMeasured (${t.contributionCoverage.gmuMissingIn} of ${t.contributionCoverage.of} records)`);
    if (t.taskUnitsCounted === "missing") missingFigures.push(`${type}.taskUnitsCounted (${t.contributionCoverage.unitsMissingIn} of ${t.contributionCoverage.of} records)`);
  }
  const revenue = mark("revenueIndependent", c.revenueIndependent);
  const cost = costOf("fullCost", c);
  const profit = r.sub(revenue, cost);
  const retries = retryCost(c.records, currency);
  if (!retries.complete) missingFigures.push(`retryCost (an attempt's cost not obtained or not converted; ${retries.known.amount} ${currency} known)`);
  for (const [kind, cov] of Object.entries(c.costByKindCoverage)) missingFigures.push(`costByKind.${kind} (${cov.unconverted.length > 0 ? `amounts in ${cov.unconverted.join(", ")} not converted` : "a part not obtained"}; ${cov.known.amount} ${currency} known)`);
  const own = c.records;
  const qualifiedOwn = own.filter(qualified).length;
  // the dependence on the project's money: both parts stated, or missing
  const subsidyParts = { startupSubsidy: given(funding.startupSubsidy, currency), projectProcurement: given(funding.projectProcurement, currency) };
  const subsidy = r.sum(Object.values(subsidyParts), currency);
  const subsidyDependence = r.isMissing(cost) ? "missing" : r.isMissing(subsidy) ? "missing" : r.ratio(subsidy, cost);
  if (subsidyDependence === "missing") missingFigures.push(`subsidyDependence (${[r.isMissing(cost) ? "fullCost" : null, ...Object.entries(subsidyParts).filter(([, v]) => r.isMissing(v)).map(([k]) => `funding.${k}`)].filter(Boolean).join(", ")} not obtained)`);
  if (c.gmuMeasured === "missing") missingFigures.push(`gmuMeasured (${c.contributionCoverage.gmuMissingIn} of ${c.contributionCoverage.of} records)`);
  if (c.taskUnitsCounted === "missing") missingFigures.push(`taskUnitsCounted (${c.contributionCoverage.unitsMissingIn} of ${c.contributionCoverage.of} records)`);
  const report = {
    schema: REPORT_SCHEMA, entity: { ...entity, operator: c.entity }, period, currency,
    byWorkType,
    serviceOperatingLedger: {
      revenueIndependent: revenue, revenueRelated: c.revenueRelated, revenueUnattributed: c.revenueUnattributed, internalTransfers: c.internal, testPayments: c.testPayments, creditOutstanding: c.creditOutstanding,
      revenueByPayerOperator: c.revenueByPayerOperator, fullCost: cost, costByKind: c.costByKind, costByKindCoverage: c.costByKindCoverage, costCoverage: c.costCoverage, internalCostsOffset: c.internalCostsOffset, linkedToProcurement: c.linkedToProcurement,
      procurement: { ...c.procurement, qualifiedBought: c.procurementRecords.filter(qualified).length }, serviceOperatingProfit: profit,
    },
    contributionLedger: { deliveries: own.length, qualifiedDeliveries: qualifiedOwn, taskUnitsCounted: c.taskUnitsCounted, gmuMeasured: c.gmuMeasured, coverage: c.contributionCoverage, procurementRecords: c.procurement.records },
    incentiveLedger: { testPointsAllocated: incentive, redeemable: false, statement: "test points are the value of a function of the ledger; nothing was issued, credited or made claimable, and they are never revenue" },
    alignment: c.alignment,
    outputs: {
      qualifiedDeliveryRate: rate(qualifiedOwn, own.length),
      deliveryTime: deliveryTimes.length === 0 ? "missing" : { count: deliveryTimes.length, medianSeconds: median(deliveryTimes), maxSeconds: Math.max(...deliveryTimes) },
      retryCost: retries.total,
      fullCostPerQualifiedDelivery: r.ratio(cost, qualifiedOwn),
      marginalContribution: "unavailable",
      serviceOperatingProfit: profit,
      cashAvailable: mark("cashAvailable", given(balances.cashAvailable, currency)),
      subsidyDependence,
    },
    funding: { customerRevenue: revenue, projectProcurement: subsidyParts.projectProcurement, holderCapital: given(funding.holderCapital, currency), startupSubsidy: subsidyParts.startupSubsidy },
    keptApart: {
      apiCreditBought: given(keptApart.apiCreditBought, currency), apiCreditConsumed: given(keptApart.apiCreditConsumed, currency),
      gpuPurchase: given(keptApart.gpuPurchase, currency), gpuDepreciation: given(keptApart.gpuDepreciation, currency),
      bondPrincipal: given(keptApart.bondPrincipal, currency), bondCarrying: given(keptApart.bondCarrying, currency),
      platformTokenProceeds: platformToken?.proceeds ?? r.amount("0", currency, "declared"),
      platformTokenHeld: platformToken?.held ?? null,
    },
    sources: { records: "the entity's work records of the period, one version per request", funding: "stated by the entity", balances: "stated by the entity", incentive: "the ledger's allocations as audited" },
    missing: missingFigures,
    reading: [
      "Revenue is what was earned - cash received and credit owed in the contract, creditOutstanding listing the latter - from demanders whose operator is known, is not this entity's and is not related as the ledger says, paid by an address whose operator is known and is not this entity's. The money's source is judged first and the demand's relation second: a payment by the entity's own address to its own address is an internal transfer whoever the demander is; a payer not known makes the payment unattributed; a demander that is the entity's or related, paid by an outside address, is related demand with outside money and is listed as related, with the payer's operator; a test payment is never income. None of these is evidence of external demand. revenueByPayerOperator says whose money the independent and the related revenue was, so that procurement by the project is told from a third party's purchase.",
      "The full cost includes failed, refused and retried attempts, and the entity's settled procurement, cash paid and credit owed told apart. One economic flow is counted once: a purchase that paid a payment inside the entity is offset on both sides (internalCostsOffset), and a cost line that names a procurement record of the entity is that procurement and no second cost (linkedToProcurement). A cost not recorded, or in a currency not converted, makes the total missing and every subtotal it is part of - the cost by kind, the retry cost - with the known part and the coverage named; a bounty not yet paid is a commitment, listed, and not a cost; a test payment the entity made is listed under its procurement and is no cost.",
      "The delivery figures count the entity's own deliveries as worker; what it bought as demander is under procurement, and a bought delivery is not one of its own. The cost per qualified delivery divides the full cost by the qualified own deliveries, and is undefined when none qualified.",
      "A business request is counted once: a record given twice is one record, and two differing records of one request are a conflict, listed under alignment and counted nowhere - which is the true one is not guessed.",
      "A figure listed under missing could not be obtained and is not zero; a total that needs it is missing too. The marginal contribution is unavailable: no classification of variable and fixed cost exists yet, and the service operating profit is not given a second name.",
      "Test points are not revenue and not cash. The platform token's proceeds are what was actually sold; a token held is not cash.",
    ],
  };
  const problems = r.schemaViolations(reportSchema, report);
  if (problems.length > 0) throw new Error(`not an operating report: ${problems.join("; ")}`);
  return report;
}

function median(values) {
  const s = [...values].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

module.exports = { REPORT_SCHEMA, operatingReport, median, wasted, retryCost };
