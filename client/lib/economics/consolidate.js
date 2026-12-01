// Consolidation of work records (specs/economics/1/consolidation.md 4): by work type first, then
// by operating entity. Version 0.2.7 (V026-07, V026-08) makes the three commitments of the
// specification hold in the figures: one business request is counted once, in one version, and
// two versions of one request are a conflict that is listed and counted nowhere; a payment that
// stays inside the entity is offset on both sides, the receipt and the purchase it paid for; and
// nothing is derived from a figure that is missing - a cost not recorded, a currency not
// converted, a GMU not read make their totals missing, with the coverage named. The relation of
// the demand and the source of the money are judged apart: a demander whose operator is not
// known is not independent, and a test payment is listed as one and is never revenue. Version
// 0.2.8 (V027) carries the commitments further: a payment is internal only when its payer and its
// recipient are both the entity's - a related demander paid by an outside address is related
// demand with outside money, and a payer not known is not evidence of anything; one economic flow
// is counted once across records, a cost line that names a procurement record of the entity is
// that procurement and not a second cost; the entity's procurement tells cash paid from credit
// owed and lists its test payments apart; and a missing figure reaches every subtotal it is part
// of, not the total alone.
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

/// The references under which a record's payment can be named by a cost line that paid it: the
/// request's id, its work ids, and the references of the payment received or credited.
function internalRefsOf(record) {
  return [record.identity.requestId, ...(record.identity.workIds ?? []), record.payment?.received?.ref, record.payment?.credit?.ref].filter((x) => typeof x === "string" && x !== "");
}

/// What a record's payment amounts to in the report's currency: the cash received, the credit
/// owed in the contract, and the two together (earned), each missing where not obtained or in a
/// currency not converted.
function paymentOf(record, currency) {
  const inCurrency = (a) => (a && (a.currency === currency || r.isMissing(a)) ? a : a ? r.missing(currency) : r.amount("0", currency, "declared"));
  const cash = inCurrency(record.payment.received);
  const credit = inCurrency(record.payment.credit);
  const unconverted = [record.payment.received, record.payment.credit].filter((a) => a && a.currency !== currency && !r.isMissing(a)).map((a) => a.currency);
  return { cash, credit, earned: r.sum([cash, credit], currency), unconverted };
}

/// A subtotal with its coverage: the amounts in the currency summed, and missing when any part is
/// missing or in a currency not converted - the rule of the full cost, applied to every subtotal.
function subtotal(amounts, currency) {
  const parts = []; const unconverted = new Set(); let incomplete = false;
  for (const a of amounts) {
    if (a === null || a === undefined) { incomplete = true; continue; }
    if (a.currency !== currency && !r.isMissing(a)) { unconverted.add(a.currency); incomplete = true; continue; }
    if (r.isMissing(a)) incomplete = true;
    parts.push(a);
  }
  return { total: incomplete ? r.missing(currency) : r.sum(parts, currency), known: r.sum(parts.filter((a) => !r.isMissing(a)), currency), complete: !incomplete, unconverted: [...unconverted].sort() };
}

/// Consolidate the records of one operator. `records` are every work record in which an address
/// of the operator took part as worker (its revenue and its cost) or as demander (its spending).
function consolidate(records, { operator, currency }) {
  const entity = normalOperator(operator, "the entity's operator");
  if (entity === null) throw new Error("the entity's operator is required");
  const { aligned, duplicates, conflicts } = alignRecords(records);

  const fresh = () => ({ records: [], procurement: [], revenueIndependent: [], revenueRelated: [], revenueUnattributed: [], internal: [], testPayments: [], creditOutstanding: [], byPayer: {}, costs: [], internalCosts: [], linkedCosts: [],
    coverage: { attemptsWithoutCost: 0, unconverted: new Set(), recordsIncomplete: 0, gmuMissingIn: 0, unitsMissingIn: 0 }, gmu: 0n, units: 0n });
  const byWorkType = {};
  const all = fresh();
  const classified = [];
  for (const x of aligned) {
    const asWorker = opOf(x.parties.worker) === entity;
    const asDemander = opOf(x.parties.demander) === entity;
    if (!asWorker && !asDemander) continue;
    classified.push({ x, asWorker, asDemander, payerInside: x.parties.payer ? opOf(x.parties.payer) === entity : null });
  }
  // the payments that stay inside the entity - paid by an address of the entity to an address of
  // the entity - by the references a cost line can name them by; and the entity's procurement, by
  // the references a cost line can name it by (V027: one flow, one count)
  const internalRefs = new Set();
  const procurementRefs = new Map();
  for (const { x, asWorker, asDemander, payerInside } of classified) {
    if (asWorker && payerInside === true) for (const ref of internalRefsOf(x)) internalRefs.add(ref);
    if (asDemander && !asWorker) for (const ref of internalRefsOf(x)) procurementRefs.set(ref, x.identity.requestId);
  }
  const isInternalPurchase = (c) => typeof c.purchaseRef === "string" && internalRefs.has(c.purchaseRef);
  const isLinkedPurchase = (c) => typeof c.purchaseRef === "string" && procurementRefs.has(c.purchaseRef);

  for (const { x, asWorker, asDemander, payerInside } of classified) {
    const t = byWorkType[x.workType] ?? (byWorkType[x.workType] = fresh());
    const both = [t, all];
    const push = (member, value) => { for (const b of both) b[member].push(value); };
    const pay = paymentOf(x, currency);
    for (const b of both) for (const u of pay.unconverted) b.coverage.unconverted.add(u);
    if (asWorker) {
      for (const b of both) b.records.push(x);
      const demanderOp = opOf(x.parties.demander);
      const payerOp = x.parties.payer ? opOf(x.parties.payer) : null;
      // the money's source first, then the demand's relation: inside when payer and recipient are
      // both the entity's; not known when the payer is not; related when the demander is the
      // entity's or related as the ledger says, whoever paid; independent only when both are
      if (x.payment.testPayment === true) push("testPayments", pay.earned);
      else if (payerInside === true) push("internal", pay.earned);
      else if (payerOp === null || demanderOp === null) push("revenueUnattributed", pay.earned);
      else if (asDemander || x.relatedParty) { push("revenueRelated", pay.earned); for (const b of both) b.byPayer[String(payerOp)] = r.sum([b.byPayer[String(payerOp)], pay.earned].filter(Boolean), currency); }
      else {
        push("revenueIndependent", pay.earned);
        for (const b of both) b.byPayer[String(payerOp)] = r.sum([b.byPayer[String(payerOp)], pay.earned].filter(Boolean), currency);
      }
      if (x.payment.testPayment !== true && !r.isMissing(pay.credit) && pay.credit.amount !== "0") push("creditOutstanding", pay.credit);
      // the cost, with its coverage; a purchase that paid an internal payment is offset, and a
      // purchase that is a procurement record of the entity is counted there and not here
      const coverage = r.costCoverage(x, currency, { exclude: (c) => isInternalPurchase(c) || isLinkedPurchase(c) });
      for (const b of both) {
        b.costs.push({ record: x, coverage });
        b.coverage.attemptsWithoutCost += coverage.attemptsWithoutCost;
        for (const u of coverage.unconverted) b.coverage.unconverted.add(u);
        if (!coverage.complete) b.coverage.recordsIncomplete += 1;
        for (const c of coverage.excluded) (isInternalPurchase(c) ? b.internalCosts : b.linkedCosts).push({ amount: c.amount, purchaseRef: c.purchaseRef, requestId: x.identity.requestId, ...(isLinkedPurchase(c) ? { procurement: procurementRefs.get(c.purchaseRef) } : {}) });
        if (x.identity.gmuMeasured === null || x.identity.gmuMeasured === undefined) b.coverage.gmuMissingIn += 1; else b.gmu += BigInt(x.identity.gmuMeasured);
        if (x.identity.taskUnitsCounted === null || x.identity.taskUnitsCounted === undefined) b.coverage.unitsMissingIn += 1; else b.units += BigInt(x.identity.taskUnitsCounted);
      }
    } else {
      // the entity as demander only: what it paid for work it bought is its procurement, counted
      // once, as the worker's revenue elsewhere, never as output here. Cash paid and credit owed
      // in the contract are two figures; a bounty not yet paid is a commitment and not a cost,
      // whatever its nominal amount; a test payment is listed as one and is no cost
      const settled = r.SETTLED_STATES.includes(x.payment.bounty.state);
      push("procurement", { record: x, settled, test: x.payment.testPayment === true, cash: pay.cash, credit: pay.credit, paid: settled ? pay.earned : null, committed: x.payment.bounty, state: x.payment.bounty.state });
    }
  }

  const finish = (t) => {
    // the cost by kind, each kind a subtotal with the rule of the whole: missing when a part is
    const byKindParts = {};
    for (const { record, coverage } of t.costs) {
      for (const c of record.costs) {
        if (coverage.excluded.includes(c)) continue;
        (byKindParts[c.kind] ??= []).push(c.amount);
      }
      if (record.attempts.length > 0 || coverage.attemptsWithoutCost > 0) (byKindParts["model-service"] ??= []).push(...record.attempts.map((a) => a.cost ?? null));
    }
    const real = t.procurement.filter((p) => !p.test);
    const procurementPaid = real.filter((p) => p.settled).map((p) => p.paid);
    if (procurementPaid.length > 0) byKindParts.procurement = procurementPaid;
    const byKind = Object.fromEntries(Object.entries(byKindParts).map(([k, parts]) => [k, subtotal(parts, currency).total]));
    const byKindCoverage = Object.fromEntries(Object.entries(byKindParts).map(([k, parts]) => { const st = subtotal(parts, currency); return [k, { complete: st.complete, known: st.known, unconverted: st.unconverted }]; }).filter(([, v]) => !v.complete));
    const own = subtotal(t.costs.map((c) => c.coverage.total), currency);
    const procurementTotal = subtotal(procurementPaid, currency);
    const fullCost = own.complete && procurementTotal.complete ? r.sum([own.total, procurementTotal.total], currency) : r.missing(currency);
    const cashPaid = subtotal(real.filter((p) => p.settled).map((p) => p.cash), currency);
    const creditOwed = subtotal(real.filter((p) => p.settled).map((p) => p.credit), currency);
    const testProcurement = subtotal(t.procurement.filter((p) => p.test).map((p) => p.paid ?? r.sum([p.cash, p.credit], currency)), currency);
    return {
      records: t.records,
      procurementRecords: t.procurement.map((p) => p.record),
      procurement: {
        records: t.procurement.length, settled: real.filter((p) => p.settled).length, test: t.procurement.filter((p) => p.test).length,
        cost: procurementTotal.total, cashPaid: cashPaid.total, creditOwed: creditOwed.total, testPayments: testProcurement.total,
        commitments: real.filter((p) => !p.settled).map((p) => ({ requestId: p.record.identity.requestId, asset: p.committed.asset, amount: p.committed.amount, state: p.state })),
      },
      revenueIndependent: r.sum(t.revenueIndependent, currency), revenueRelated: r.sum(t.revenueRelated, currency), revenueUnattributed: r.sum(t.revenueUnattributed, currency),
      internal: r.sum(t.internal, currency), testPayments: r.sum(t.testPayments, currency), creditOutstanding: r.sum(t.creditOutstanding, currency), revenueByPayerOperator: t.byPayer,
      internalCostsOffset: r.sum(t.internalCosts.map((c) => c.amount), currency), linkedToProcurement: t.linkedCosts,
      fullCost, costByKind: byKind, costByKindCoverage: byKindCoverage,
      costCoverage: { complete: own.complete && procurementTotal.complete, attemptsWithoutCost: t.coverage.attemptsWithoutCost, unconverted: [...new Set([...t.coverage.unconverted, ...own.unconverted, ...procurementTotal.unconverted])].sort(), recordsIncomplete: t.coverage.recordsIncomplete },
      gmuMeasured: t.coverage.gmuMissingIn > 0 ? "missing" : t.gmu.toString(), taskUnitsCounted: t.coverage.unitsMissingIn > 0 ? "missing" : t.units.toString(),
      contributionCoverage: { gmuMissingIn: t.coverage.gmuMissingIn, unitsMissingIn: t.coverage.unitsMissingIn, of: t.records.length },
    };
  };
  const out = finish(all);
  return { entity, ...out, alignment: { given: records.length, aligned: aligned.length, duplicates, conflicts }, byWorkType: Object.fromEntries(Object.entries(byWorkType).map(([k, t]) => [k, finish(t)])) };
}

module.exports = { consolidate, alignRecords, independentDemand, normalOperator, internalRefsOf, paymentOf, subtotal };
