// Consolidation of work records (specs/economics/1/consolidation.md 4): by work type first, then
// by operating entity; a payment between two addresses of one operator is an internal transfer,
// listed and offset; related-party and independent demand apart; one payment counted once along
// a chain of roles; nothing derived from a missing figure.
"use strict";

const r = require("./records");

/// Whether a record's demander is independent of the entity: not under the operator, and not
/// related as the ledger says.
const independentDemand = (record, operator) => !record.relatedParty && record.parties.demander.operator !== operator;

/// Consolidate the records of one operator. `records` are every work record in which an address
/// of the operator took part as worker (its revenue and its cost) or as demander (its spending).
function consolidate(records, { operator, currency }) {
  const byWorkType = {};
  const all = { records: [], revenueIndependent: [], revenueRelated: [], internal: [], costs: [], gmu: 0n, units: 0n };
  for (const x of records) {
    const type = x.workType;
    const t = byWorkType[type] ?? (byWorkType[type] = { records: [], revenueIndependent: [], revenueRelated: [], internal: [], costs: [], gmu: 0n, units: 0n });
    const asWorker = x.parties.worker.operator === operator;
    const asDemander = x.parties.demander.operator === operator;
    if (!asWorker && !asDemander) continue;
    t.records.push(x); all.records.push(x);
    const received = x.payment.received;
    if (asWorker && asDemander) {
      // both ends under the operator: an internal transfer, offset, neither revenue nor cost
      t.internal.push(received); all.internal.push(received);
    } else if (asWorker) {
      const bucket = independentDemand(x, operator) ? "revenueIndependent" : "revenueRelated";
      t[bucket].push(received); all[bucket].push(received);
    }
    if (asWorker) {
      const cost = r.fullCost(x, currency);
      t.costs.push({ record: x, cost }); all.costs.push({ record: x, cost });
      const gmu = BigInt(x.identity.gmuMeasured ?? 0); const units = BigInt(x.identity.taskUnitsCounted ?? 0);
      t.gmu += gmu; all.gmu += gmu; t.units += units; all.units += units;
    }
    // as demander only: the bounty paid is the demander's spending, a cost of procurement, listed
    // under the work type bought; it is counted once, as the worker's revenue elsewhere, never as output here
    if (asDemander && !asWorker) {
      const paid = r.amount(x.payment.bounty.amount, x.payment.bounty.asset, "onchain");
      t.costs.push({ record: x, cost: paid.currency === currency ? paid : r.missing(currency), procurement: true });
      all.costs.push({ record: x, cost: paid.currency === currency ? paid : r.missing(currency), procurement: true });
    }
  }
  const finish = (t) => {
    const byKind = {};
    for (const { record, cost, procurement } of t.costs) {
      if (procurement) { byKind.procurement = r.sum([byKind.procurement, cost].filter(Boolean), currency); continue; }
      for (const c of record.costs) if (c.amount.currency === currency) byKind[c.kind] = r.sum([byKind[c.kind], c.amount].filter(Boolean), currency);
      const attempts = record.attempts.map((a) => a.cost).filter((c) => c && c.currency === currency);
      if (attempts.length > 0) byKind["model-service"] = r.sum([byKind["model-service"], ...attempts].filter(Boolean), currency);
      void cost;
    }
    return {
      records: t.records,
      revenueIndependent: r.sum(t.revenueIndependent, currency), revenueRelated: r.sum(t.revenueRelated, currency), internal: r.sum(t.internal, currency),
      fullCost: r.sum(t.costs.map((c) => c.cost), currency), costByKind: byKind, gmuMeasured: t.gmu.toString(), taskUnitsCounted: t.units.toString(),
    };
  };
  const out = finish(all);
  return { ...out, byWorkType: Object.fromEntries(Object.entries(byWorkType).map(([k, t]) => [k, finish(t)])) };
}

module.exports = { consolidate, independentDemand };
