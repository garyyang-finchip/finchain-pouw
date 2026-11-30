// Consolidation of work records (specs/economics/1/consolidation.md 4): by work type first, then
// by operating entity. Version 0.2.7 (V026-07, V026-08) makes the three commitments of the
// specification hold in the figures: one business request is counted once, in one version, and
// two versions of one request are a conflict that is listed and counted nowhere; a payment that
// stays inside the entity is offset on both sides, the receipt and the purchase it paid for; and
// nothing is derived from a figure that is missing - a cost not recorded, a currency not
// converted, a GMU not read make their totals missing, with the coverage named. The relation of
// the demand and the source of the money are judged apart: a demander whose operator is not
// known is not independent, a payment made by the entity's own address is internal whoever the
// demander is, and a test payment is listed as one and is never revenue.
"use strict";

const r = require("./records");
const { canonicalize, sha256 } = require("../canonical");

/// An operator as the policy declares it: a whole number, from a number or a decimal string;
/// null where undeclared or not read. Anything else is refused rather than compared as text.
function normalOperator(value, what = "operator") {
  if (value === null || value === undefined) return null;
  if (typeof value === "number" && Number.isInteger(value) && value >= 0) return value;
  if (typeof value === "string" && /^\d+$/.test(value)) return Number(value);
  if (typeof value === "bigint" && value >= 0n) return Number(value);
  throw new Error(`${what} is a whole number as the policy declares it, not ${JSON.stringify(value)}`);
}
const opOf = (party) => (party ? normalOperator(party.operator, `${party.address}'s operator`) : null);

/// Whether a record's demander is independent of the entity: its operator known, not the
/// entity's, and not related as the ledger says. An operator not known is not independent.
const independentDemand = (record, operator) => {
  const d = opOf(record.parties.demander);
  return d !== null && !record.relatedParty && d !== normalOperator(operator);
};

/// One version per business request (V026-08): records of one requestId that are the same record
/// are one, listed as duplicates; records of one requestId that differ are a conflict, listed and
/// counted nowhere, since which is the true one is not for the consolidation to guess.
function alignRecords(records) {
  const byRequest = new Map();
  for (const x of records) {
    const id = x.identity?.requestId ?? null;
    if (id === null) throw new Error("a work record names its request (identity.requestId)");
    const hash = sha256(canonicalize(x));
    const entry = byRequest.get(id) ?? { id, versions: new Map() };
    entry.versions.set(hash, (entry.versions.get(hash) ?? { record: x, copies: 0 }));
    entry.versions.get(hash).copies += 1;
    byRequest.set(id, entry);
  }
  const aligned = []; const duplicates = []; const conflicts = [];
  for (const { id, versions } of byRequest.values()) {
    if (versions.size > 1) { conflicts.push({ requestId: id, versions: [...versions.keys()] }); continue; }
    const [{ record, copies }] = versions.values();
    if (copies > 1) duplicates.push({ requestId: id, copies });
    aligned.push(record);
  }
  return { aligned, duplicates, conflicts };
}

/// The references under which a payment inside the entity can be named by a cost that paid it:
/// the request's id, its work ids, and the reference of the payment received.
function internalRefsOf(record) {
  return [record.identity.requestId, ...(record.identity.workIds ?? []), record.payment?.received?.ref].filter((x) => typeof x === "string" && x !== "");
}

/// Consolidate the records of one operator. `records` are every work record in which an address
/// of the operator took part as worker (its revenue and its cost) or as demander (its spending).
function consolidate(records, { operator, currency }) {
  const entity = normalOperator(operator, "the entity's operator");
  if (entity === null) throw new Error("the entity's operator is required");
  const { aligned, duplicates, conflicts } = alignRecords(records);

  const fresh = () => ({ records: [], procurement: [], revenueIndependent: [], revenueRelated: [], revenueUnattributed: [], internal: [], testPayments: [], byPayer: {}, costs: [], internalCosts: [], coverage: { attemptsWithoutCost: 0, unconverted: new Set(), recordsIncomplete: 0, gmuMissingIn: 0, unitsMissingIn: 0 }, gmu: 0n, units: 0n });
  const byWorkType = {};
  const all = fresh();
  const classified = [];
  for (const x of aligned) {
    const asWorker = opOf(x.parties.worker) === entity;
    const asDemander = opOf(x.parties.demander) === entity;
    if (!asWorker && !asDemander) continue;
    classified.push({ x, asWorker, asDemander, payerInside: x.parties.payer ? opOf(x.parties.payer) === entity : null });
  }
  // the payments that stay inside the entity, by the references a cost can name them by
  const internalRefs = new Set();
  for (const { x, asWorker, asDemander, payerInside } of classified) if (asWorker && (asDemander || payerInside === true)) for (const ref of internalRefsOf(x)) internalRefs.add(ref);
  const isInternalPurchase = (c) => typeof c.purchaseRef === "string" && internalRefs.has(c.purchaseRef);

  for (const { x, asWorker, asDemander, payerInside } of classified) {
    const t = byWorkType[x.workType] ?? (byWorkType[x.workType] = fresh());
    const both = [t, all];
    const push = (member, value) => { for (const b of both) b[member].push(value); };
    if (asWorker) {
      for (const b of both) b.records.push(x);
      const received = x.payment.received;
      const demanderOp = opOf(x.parties.demander);
      const payerOp = x.parties.payer ? opOf(x.parties.payer) : null;
      if (x.payment.testPayment === true) push("testPayments", received);
      else if (asDemander || payerInside === true) push("internal", received);
      else if (demanderOp === null || payerOp === null) push("revenueUnattributed", received);
      else if (x.relatedParty) push("revenueRelated", received);
      else {
        push("revenueIndependent", received);
        for (const b of both) b.byPayer[String(payerOp)] = r.sum([b.byPayer[String(payerOp)], received].filter(Boolean), currency);
      }
      // the cost, with its coverage; a purchase that paid an internal payment is offset, not a cost
      const coverage = r.costCoverage(x, currency, { exclude: isInternalPurchase });
      for (const b of both) {
        b.costs.push({ record: x, coverage });
        b.coverage.attemptsWithoutCost += coverage.attemptsWithoutCost;
        for (const u of coverage.unconverted) b.coverage.unconverted.add(u);
        if (!coverage.complete) b.coverage.recordsIncomplete += 1;
        for (const c of coverage.excluded) b.internalCosts.push(c.amount);
        if (x.identity.gmuMeasured === null || x.identity.gmuMeasured === undefined) b.coverage.gmuMissingIn += 1; else b.gmu += BigInt(x.identity.gmuMeasured);
        if (x.identity.taskUnitsCounted === null || x.identity.taskUnitsCounted === undefined) b.coverage.unitsMissingIn += 1; else b.units += BigInt(x.identity.taskUnitsCounted);
      }
    } else {
      // the entity as demander only: what it paid for work it bought is its procurement, counted
      // once, as the worker's revenue elsewhere, never as output here; a bounty not yet paid is a
      // commitment and not a cost, whatever its nominal amount
      const settled = r.SETTLED_STATES.includes(x.payment.bounty.state);
      const paid = x.payment.received;
      push("procurement", { record: x, settled, paid: settled ? (paid.currency === currency || r.isMissing(paid) ? paid : r.missing(currency)) : null, committed: x.payment.bounty, state: x.payment.bounty.state });
      if (settled && paid.currency !== currency && !r.isMissing(paid)) for (const b of both) b.coverage.unconverted.add(paid.currency);
    }
  }

  const finish = (t) => {
    const byKind = {};
    for (const { record, coverage } of t.costs) {
      for (const c of record.costs) {
        if (coverage.excluded.includes(c)) continue;
        if (c.amount.currency !== currency && !r.isMissing(c.amount)) continue;
        byKind[c.kind] = r.sum([byKind[c.kind], c.amount].filter(Boolean), currency);
      }
      const attempts = record.attempts.map((a) => a.cost).filter((c) => c && (c.currency === currency || r.isMissing(c)));
      if (attempts.length > 0 || coverage.attemptsWithoutCost > 0) byKind["model-service"] = coverage.attemptsWithoutCost > 0 ? r.missing(currency) : r.sum([byKind["model-service"], ...attempts].filter(Boolean), currency);
    }
    const procurementPaid = t.procurement.filter((p) => p.settled).map((p) => p.paid);
    if (procurementPaid.length > 0) byKind.procurement = r.sum(procurementPaid, currency);
    const costsComplete = t.costs.every((c) => c.coverage.complete) && !t.procurement.some((p) => p.settled && r.isMissing(p.paid));
    const own = r.sum(t.costs.map((c) => c.coverage.total), currency);
    const fullCost = costsComplete && !r.isMissing(own) ? r.sum([own, ...procurementPaid], currency) : r.missing(currency);
    return {
      records: t.records,
      procurementRecords: t.procurement.map((p) => p.record),
      procurement: {
        records: t.procurement.length, settled: t.procurement.filter((p) => p.settled).length,
        cost: procurementPaid.length === 0 ? r.amount("0", currency, "onchain") : r.sum(procurementPaid, currency),
        commitments: t.procurement.filter((p) => !p.settled).map((p) => ({ requestId: p.record.identity.requestId, asset: p.committed.asset, amount: p.committed.amount, state: p.state })),
      },
      revenueIndependent: r.sum(t.revenueIndependent, currency), revenueRelated: r.sum(t.revenueRelated, currency), revenueUnattributed: r.sum(t.revenueUnattributed, currency),
      internal: r.sum(t.internal, currency), testPayments: r.sum(t.testPayments, currency), revenueByPayerOperator: t.byPayer,
      internalCostsOffset: r.sum(t.internalCosts, currency),
      fullCost, costByKind: byKind,
      costCoverage: { complete: costsComplete, attemptsWithoutCost: t.coverage.attemptsWithoutCost, unconverted: [...t.coverage.unconverted].sort(), recordsIncomplete: t.coverage.recordsIncomplete },
      gmuMeasured: t.coverage.gmuMissingIn > 0 ? "missing" : t.gmu.toString(), taskUnitsCounted: t.coverage.unitsMissingIn > 0 ? "missing" : t.units.toString(),
      contributionCoverage: { gmuMissingIn: t.coverage.gmuMissingIn, unitsMissingIn: t.coverage.unitsMissingIn, of: t.records.length },
    };
  };
  const out = finish(all);
  return { entity, ...out, alignment: { given: records.length, aligned: aligned.length, duplicates, conflicts }, byWorkType: Object.fromEntries(Object.entries(byWorkType).map(([k, t]) => [k, finish(t)])) };
}

module.exports = { consolidate, alignRecords, independentDemand, normalOperator, internalRefsOf };
