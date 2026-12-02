#!/usr/bin/env node
// Blocks as they are made, on one or more chains: each new block with its time, transactions and
// gas, and how far the safe and finalized heads of an OP Stack chain are behind it. Read-only; no
// key; any EVM endpoint. For showing a chain at work.
"use strict";

const c = require("./lib/common");

const USAGE = `usage: node scripts/chain-watch.js [--rpc <url>[,<url>...]] [--interval <s>] [--count <n>]

Polls each endpoint every --interval seconds (default 2) and prints a line for every new block:
its number and time, its transactions and gas, the seconds since the block before, and the safe
and finalized heads with how far they are behind. On an OP Stack chain the safe head is the last
block whose batch is on L1 and the finalized head the last one whose L1 block is final. Ctrl-C
stops it; --count <n> stops after n lines.

  --rpc <urls>      comma-separated endpoints (default https://rpc.finchain.one,https://rpc.mainnet.finchain.one)
  --interval <s>    seconds between polls (default 2)
  --count <n>       lines to print before stopping (default: until stopped)`;

const NAMES = { 85422: "Finchain Sepolia", 8454: "Finchain Mainnet" };

async function rpcCall(url, method, params = []) {
  const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }) });
  const body = await res.json();
  if (body.error) throw new Error(`${method}: ${body.error.message}`);
  return body.result;
}

const hex = (h) => (h === null || h === undefined ? null : Number(BigInt(h)));
const clock = (t) => new Date(t * 1000).toISOString().slice(11, 19);
const ago = (s) => (s < 60 ? `${s}s` : s < 3600 ? `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s` : `${Math.floor(s / 3600)}h ${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}m`);
const thousands = (n) => n.toLocaleString("en-US");

async function main() {
  const opts = c.parse(process.argv.slice(2));
  if (opts.help) { console.log(USAGE); return 0; }
  const urls = String(opts.rpc ?? "https://rpc.finchain.one,https://rpc.mainnet.finchain.one").split(",").map((u) => u.trim()).filter(Boolean);
  const interval = Number(opts.interval ?? 2) * 1000;
  const count = opts.count === undefined ? Infinity : Number(opts.count);
  const chains = [];
  for (const url of urls) {
    const id = hex(await rpcCall(url, "eth_chainId"));
    chains.push({ url, id, name: NAMES[id] ?? `chain ${id}`, last: null, lastTime: null });
  }
  const width = Math.max(...chains.map((x) => x.name.length));
  console.log(`watching ${chains.map((x) => `${x.name} (${NAMES[x.id] ? `chain ${x.id}, ` : ""}${c.endpointHost(x.url)})`).join(" and ")}; every ${interval / 1000} s; Ctrl-C to stop`);
  let printed = 0;
  for (;;) {
    for (const ch of chains) {
      try {
        // the safe and finalized heads first, so that neither is read newer than the latest block
        let safe = null; let finalized = null;
        try { safe = await rpcCall(ch.url, "eth_getBlockByNumber", ["safe", false]); } catch { safe = null; }
        try { finalized = await rpcCall(ch.url, "eth_getBlockByNumber", ["finalized", false]); } catch { finalized = null; }
        const latest = await rpcCall(ch.url, "eth_getBlockByNumber", ["latest", false]);
        const n = hex(latest.number);
        if (ch.last !== null && n <= ch.last) continue;
        // every block since the last line, oldest first, so that none is skipped between two polls
        const blocks = [];
        for (let b = ch.last === null ? n : Math.max(ch.last + 1, n - 20); b < n; b++) blocks.push(await rpcCall(ch.url, "eth_getBlockByNumber", [`0x${b.toString(16)}`, false]));
        blocks.push(latest);
        for (const blk of blocks) {
          const bn = hex(blk.number); const t = hex(blk.timestamp);
          const step = ch.lastTime === null ? "" : `+${t - ch.lastTime}s`;
          const heads = [
            safe ? `safe #${thousands(hex(safe.number))} (${Math.max(0, bn - hex(safe.number))} behind)` : "safe -",
            finalized ? `finalized #${thousands(hex(finalized.number))} (${ago(Math.max(0, t - hex(finalized.timestamp)))} behind)` : "finalized -",
          ];
          console.log(`[${ch.name.padEnd(width)}] #${thousands(bn)}  ${clock(t)} UTC  txs ${String(blk.transactions.length).padStart(2)}  gas ${thousands(hex(blk.gasUsed)).padStart(9)}  ${step.padEnd(5)}  ${heads.join("  ")}`);
          ch.last = bn; ch.lastTime = t;
          if (++printed >= count) return 0;
        }
      } catch (e) {
        console.log(`[${ch.name.padEnd(width)}] the endpoint did not answer: ${e.message}`);
      }
    }
    await c.sleep(interval);
  }
}

main().then((code) => { process.exitCode = code; }, (e) => { console.error(`chain-watch: ${e.message}`); process.exitCode = 1; });
