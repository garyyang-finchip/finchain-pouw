#!/usr/bin/env node
// Where a PoUW deployment of ledger v2 stands, read from the chain now: the current epoch, the
// profiles in force, and every epoch since genesis with its receipts, the work measured and
// subsidized and whether it is sealed; with --round, the last round's tenders as its record has
// them. Read-only; no key. For showing PoUW at work.
"use strict";

const fs = require("fs");
const path = require("path");
const c = require("./lib/common");
const a2 = require("../client/lib/audit2");
const g = require("../client/lib/genesis");
const { PROFILE_G1_INFERENCE } = require("../client/lib/manifest2");

const USAGE = `usage: node scripts/pouw-live.js --manifest <file> [--rpc <url>] [--from <epoch>] [--round <round.json>] [--watch <s>]

  --manifest <file>   the deployment's manifest (ledger v2)
  --rpc <url>         JSON-RPC endpoint (default: POUW_RPC, or the manifest's rpc)
  --from <epoch>      the first epoch of the table (default 0)
  --round <file>      the record of a round by scripts/inference-round.js, summarized after the table
  --watch <s>         print it again every s seconds (Ctrl-C stops)

The table reads each epoch's summary from the ledger at the latest block: receipts, the GMU
measured and subsidized in G0 and G1, the test points of its budget, and whether the epoch is
sealed. Test points are not FCT and carry no right to it.`;

const PROFILES = [g.PROFILE_G0_REF, g.PROFILE_G1_TENDER, PROFILE_G1_INFERENCE];
const local = (t) => new Date((Number(t) + 8 * 3600) * 1000).toISOString().replace("T", " ").slice(5, 16);
const points = (v) => {
  const x = Number(BigInt(v) / 10n ** 14n) / 10000;
  return x.toLocaleString("en-US", { maximumFractionDigits: 4 });
};
const span = (s) => (s < 3600 ? `${Math.floor(s / 60)}m` : `${Math.floor(s / 3600)}h ${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}m`);

async function once(opts) {
  const manifestFile = c.expand(c.need(opts.manifest, "--manifest"));
  const manifest = c.readJson(manifestFile);
  const rpc = c.need(opts.rpc ?? process.env.POUW_RPC ?? manifest.rpc, "--rpc (or POUW_RPC, or the manifest's rpc)");
  const provider = c.connectRpc(rpc);
  const ctx = await a2.connect(manifest, provider, { tag: "latest" });
  const block = await provider.getBlock("latest");
  const network = await provider.getNetwork();
  const genesis = BigInt(manifest.clock?.genesisTime ?? ctx.genesisTime);
  const duration = BigInt(manifest.clock?.epochDuration ?? ctx.epochDuration);
  const now = await ctx.policy.currentEpoch();
  const endsAt = genesis + (now + 1n) * duration;
  const lines = [];
  lines.push(`${manifest.name} on chain ${network.chainId} (${c.endpointHost(rpc)}), ledger ${ctx.address}; block ${block.number} at ${local(block.timestamp)} (UTC+8)`);
  lines.push(`epochs of ${Number(duration) / 3600} h from ${local(genesis)}; now epoch ${now}, ends at ${local(endsAt)} (in ${span(Number(endsAt) - block.timestamp)})`);
  lines.push("");
  lines.push("profiles in force:");
  for (const name of PROFILES) {
    let p = null;
    try { p = await ctx.policy.activeProfile(g.profileKey(name), now); } catch { p = null; }
    if (!p || p.module === "0x0000000000000000000000000000000000000000") { lines.push(`  ${name.padEnd(13)} none`); continue; }
    lines.push(`  ${name.padEnd(13)} version ${p.version} from epoch ${p.activeFromEpoch}, ${p.baseGmu} GMU a unit, at most ${p.maxGmuPerWorkerPerEpoch} per worker and epoch${p.countsUnits ? `, set root ${String(p.unitSetRoot).slice(0, 10)}...` : ""}`);
  }
  lines.push("");
  const from = BigInt(opts.from ?? 0);
  lines.push("epoch  from (UTC+8)  receipts  G0 GMU measured/subsidized  G1 GMU measured/subsidized  budget (test points)  sealed");
  const totals = { receipts: 0n, g0: 0n, g1: 0n, sealed: 0, epochs: 0 };
  for (let e = from; e <= now; e++) {
    const s = await ctx.ledger.epochSummary(e);
    totals.receipts += BigInt(s.receiptCount); totals.g0 += BigInt(s.measuredG0); totals.g1 += BigInt(s.measuredG1); totals.epochs += 1; if (s.isSealed) totals.sealed += 1;
    const state = e === now ? "current" : s.isSealed ? "sealed" : s.opened ? "not sealed" : "not opened";
    lines.push(`${String(e).padStart(5)}  ${local(genesis + e * duration)}   ${String(s.receiptCount).padStart(8)}  ${`${s.measuredG0}/${s.subsidizedG0}`.padStart(27)}  ${`${s.measuredG1}/${s.subsidizedG1}`.padStart(27)}  ${points(s.budget).padStart(20)}  ${state}`);
  }
  lines.push(`total: ${totals.receipts} receipts in ${totals.epochs} epochs; GMU measured G0 ${totals.g0}, G1 ${totals.g1}; ${totals.sealed} epochs sealed`);
  if (opts.round) {
    const r = c.readJson(c.expand(opts.round));
    lines.push("");
    lines.push(`last round (${path.basename(opts.round)}, finished ${String(r.finishedAt).replace("T", " ").replace("Z", " UTC")}): ${r.fixtures.length} tenders, answered by ${r.provider.disclosure === "withheld" ? "a provider the round withholds" : `${r.provider.name} (${r.provider.model ?? "no model"})`}`);
    for (const f of r.fixtures) {
      const end = f.outcome === "settled" ? `settled, receipt ${f.receiptId ?? "-"}${f.epoch !== undefined ? ` in epoch ${f.epoch}` : ""}` : f.outcome === "refused" ? `refused (${f.reason ?? "on the record"})` : `stopped after ${Object.keys(f.steps).pop() ?? "nothing"}`;
      lines.push(`  ${f.fixture.padEnd(8)} tender ${String(f.tokenId ?? "-").padStart(3)}  ${end}`);
    }
  }
  console.log(lines.join("\n"));
}

async function main() {
  const opts = c.parse(process.argv.slice(2));
  if (opts.help) { console.log(USAGE); return 0; }
  if (opts.watch === undefined) { await once(opts); return 0; }
  for (;;) {
    console.clear();
    await once(opts);
    await c.sleep(Number(opts.watch) * 1000);
  }
}

main().then((code) => { process.exitCode = code; }, (e) => { console.error(`pouw-live: ${e.message}`); process.exitCode = 1; });
