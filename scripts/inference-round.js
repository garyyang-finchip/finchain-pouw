#!/usr/bin/env node
// One round of the g1.inference profile in one process (release 0.3.5): for each fixture of a set,
// the demander's tender, the worker's model answer and commitment; then, each when the verifier's
// clock allows it, the reveals, the decisions by the reference and the demander's confirmations.
// Every step is the command a person would type - `pouw inference ...` and `scripts/model-answer.js`
// - run as a process of its own with the same records; this script only keeps the order and waits
// for the deadlines the verifier enforces, read from the chain. Started in the background, a round
// needs nobody at the terminal between its first transaction and its last: since release 0.4.2 it
// ignores a hangup itself, and so do the steps it runs (scripts/lib/common.js ignoreHangup).
"use strict";

const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const c = require("./lib/common");
const task = require("../client/lib/inference/task");
const chain = require("../client/lib/inference/chain");
const provider = require("../client/lib/inference/provider");

const SCHEMA = "finchain-pouw.inference-round/1";
const USAGE = `usage: node scripts/inference-round.js --manifest <file> --published-set <file> --set <file> --keys <directory>
                                  --provider <file> --out <directory> [--fixtures <id,id,...>] [--bounty-eth <x>]
                                  [--commit-after <s>] [--reveal-after <s>] [--operator <n>] [--demander-operator <n>]
                                  [--demander <name>] [--worker <name>] [--settler <name>] [--rpc <url>]

  --manifest <file>       the deployment's manifest naming the g1.inference profile version in force
  --published-set <file>  the committed form of the set, as the deployment published it
  --set <file>            the demander's set, with the references and their salts (kept off the repository)
  --keys <directory>      the key files of the three parties, <name>.key
  --provider <file>       the worker's provider configuration; its key is read from the variable it names
  --out <directory>       where every record of the round goes: created, never replaced
  --fixtures <ids>        the fixtures to demand, comma-separated (default: every fixture of the set)
  --bounty-eth <x>        the bounty of each tender (default 0.002)
  --commit-after <s>      the commit deadline, seconds after each demand (default 900)
  --reveal-after <s>      the reveal deadline, seconds after each demand (default 1800)
  --operator <n>          the worker's operator (default 4); --demander-operator <n> the demander's (default 3)
  --demander, --worker, --settler <name>
                          the parties' key names (default inf-demander, inf-worker, inf-settler)

Nothing is sent before every input is checked: the manifest, both sets and their roots, the three
key files, the provider and its key. A fixture whose step fails is left where it stopped and the
round goes on with the others; a tender left with a delivery that cannot be decided is recovered
afterwards with pouw inference recover. Exit status: 0 every fixture decided (and confirmed when
settled), 2 the round finished with a fixture that did not, 1 nothing sent (an input is wrong).`;

const root = path.join(__dirname, "..");
const pouw = path.join(root, "client", "pouw.js");
const pollMs = Number(process.env.POUW_POLL_MS ?? 15000);
const now = () => new Date().toISOString().replace(/\.\d+Z$/, "Z");
const say = (line) => console.log(`${now()} ${line}`);

function main() {
  const opts = c.parse(process.argv.slice(2));
  if (opts.help) { console.log(USAGE); return Promise.resolve(0); }
  return round(opts);
}

async function round(opts) {
  // ------------------------------------------------------------------ inputs, before anything is sent
  const manifestFile = c.expand(c.need(opts.manifest, "--manifest"));
  const manifest = c.readJson(manifestFile);
  const prof = manifest.profiles?.[chain.PROFILE];
  if (!prof || !manifest.contracts?.InferenceVerifierV1) throw new Error(`${path.basename(manifestFile)} names no ${chain.PROFILE} profile: deploy it with scripts/deploy-inference.js`);
  const spec = task.loadSpec();
  const publishedFile = c.expand(c.need(opts["published-set"], "--published-set"));
  const published = chain.loadPublishedSet(publishedFile, spec);
  const setFile = c.expand(c.need(opts.set, "--set"));
  const set = task.loadFixtureSet(setFile, spec);
  if (set.root.toLowerCase() !== published.root.toLowerCase()) throw new Error(`--set (root ${set.root}) is not the set --published-set commits to (root ${published.root})`);
  if (published.root.toLowerCase() !== String(prof.unitSetRoot).toLowerCase()) throw new Error(`--published-set (root ${published.root}) is not the set of the manifest's profile version (root ${prof.unitSetRoot})`);
  const ids = opts.fixtures ? String(opts.fixtures).split(",").map((x) => x.trim()).filter(Boolean) : set.fixtures.map((f) => f.id);
  for (const id of ids) {
    const f = set.fixtures.find((x) => x.id === id);
    if (!f || f.reference === undefined || !f.salt) throw new Error(`--set holds no fixture ${id} with its reference and its salt`);
  }
  if (new Set(ids).size !== ids.length) throw new Error("--fixtures names a fixture twice");
  const keys = c.expand(c.need(opts.keys, "--keys"));
  const names = { demander: opts.demander ?? "inf-demander", worker: opts.worker ?? "inf-worker", settler: opts.settler ?? "inf-settler" };
  for (const n of Object.values(names)) {
    const file = c.keyFileOf(keys, n);
    if (!fs.existsSync(file)) throw new Error(`no key file ${n}.key in --keys`);
    const mode = fs.statSync(file).mode & 0o777;
    if (process.platform !== "win32" && (mode & 0o077) !== 0) throw new Error(`${n}.key can be read by others (mode ${mode.toString(8)}): chmod 600 it`);
  }
  const providerFile = c.expand(c.need(opts.provider, "--provider"));
  const cfg = provider.check(c.readJson(providerFile));
  if (cfg.kind === "stand-in") throw new Error("--provider is the stand-in, which answers with a reference no worker holds: a round here is answered by a model");
  if (cfg.apiKeyEnv && !process.env[cfg.apiKeyEnv]) throw new Error(`the provider's key is read from ${cfg.apiKeyEnv}, which is not set in this shell: read it with read -rs and export it`);
  const bounty = opts["bounty-eth"] ?? "0.002";
  const commitAfter = Number(opts["commit-after"] ?? 900);
  const revealAfter = Number(opts["reveal-after"] ?? 1800);
  if (!Number.isInteger(commitAfter) || !Number.isInteger(revealAfter) || commitAfter <= 0 || revealAfter <= commitAfter) throw new Error("--commit-after and --reveal-after are seconds, the reveal deadline after the commit deadline");
  const operator = String(opts.operator ?? 4);
  const demanderOperator = String(opts["demander-operator"] ?? 3);
  const rpc = c.need(opts.rpc ?? process.env.POUW_RPC ?? manifest.rpc, "--rpc (or POUW_RPC, or the manifest's rpc)");
  const out = c.expand(c.need(opts.out, "--out"));
  if (fs.existsSync(out)) throw new Error(`--out ${path.basename(out)} exists: a round's records are never replaced; name a new directory`);
  const chainProvider = c.connectRpc(rpc);
  const network = await chainProvider.getNetwork();
  if (manifest.chainId !== undefined && String(network.chainId) !== String(manifest.chainId)) throw new Error(`the endpoint serves chain ${network.chainId}, the manifest's chain is ${manifest.chainId}`);
  fs.mkdirSync(out, { recursive: true });

  // ------------------------------------------------------------------ the round
  const journal = path.join(out, "round.journal.jsonl");
  const note = (entry) => fs.appendFileSync(journal, `${JSON.stringify({ at: now(), ...entry })}\n`);
  const keyArgs = (who) => ["--key-file", c.keyFileOf(keys, names[who])];
  const common = ["--manifest", manifestFile, ...(opts.rpc ? ["--rpc", opts.rpc] : [])];
  const fx = Object.fromEntries(ids.map((id) => [id, { fixture: id, steps: {} }]));
  const step = (id, name, script, args) => {
    const r = spawnSync(process.execPath, [script, ...args], { cwd: root, env: process.env, encoding: "utf8" });
    const lines = `${r.stdout ?? ""}${r.stderr ?? ""}`.trim().split("\n").filter(Boolean);
    say(`${id} ${name}: exit ${r.status}`);
    for (const l of lines.slice(0, 6)) console.log(`    ${l}`);
    fx[id].steps[name] = r.status;
    note({ fixture: id, step: name, exit: r.status });
    return r.status;
  };
  const rec = (name) => path.join(out, name);
  const readRec = (name) => { try { return c.readJson(rec(name)); } catch { return null; } };
  const shownProvider = provider.publicView(cfg);
  say(`round: ${ids.length} fixture(s) of ${set.name} on ${manifest.name}, chain ${network.chainId}; provider ${shownProvider.disclosure === provider.WITHHELD ? "withheld" : `${cfg.name} (${cfg.model})`}; records in ${path.basename(out)}`);
  note({ step: "start", fixtures: ids, deployment: manifest.name, chainId: String(network.chainId) });

  for (const id of ids) {
    if (step(id, "demand", pouw, ["inference", "demand", "--set", setFile, "--fixture", id, "--bounty-eth", bounty, "--commit-after", String(commitAfter), "--reveal-after", String(revealAfter), ...keyArgs("demander"), ...common, "--out", rec(`demand-${id}.json`)]) !== 0) continue;
    const d = readRec(`demand-${id}.json`);
    fx[id].tokenId = d.tokenId; fx[id].commitDeadline = d.commitDeadline; fx[id].revealDeadline = d.revealDeadline;
    const answered = step(id, "answer", path.join(root, "scripts", "model-answer.js"), ["--provider", providerFile, "--published-set", publishedFile, "--fixture", id, "--out-dir", out]);
    if (answered === 1 || !fs.existsSync(rec(`answer-${id}.json`))) continue;
    step(id, "commit", pouw, ["inference", "commit", String(d.tokenId), "--published-set", publishedFile, "--fixture", id, "--answer-file", rec(`answer-${id}.json`), "--task", rec(`demand-${id}.json`),
      "--supply", rec(`supply-${id}.json`), "--operator", operator, "--demander-operator", demanderOperator, "--envelope-out", rec(`envelope-${id}.json`), ...keyArgs("worker"), ...common, "--out", rec(`commit-${id}.json`)]);
  }
  const committed = ids.filter((id) => fx[id].steps.commit === 0);

  // the verifier's clock: reveals after each commit deadline, decisions after each reveal deadline
  const waitPast = async (t, what) => {
    let told = 0;
    for (;;) {
      let ts = null;
      try { ts = BigInt((await chainProvider.getBlock("latest")).timestamp); } catch (e) { say(`the endpoint did not answer (${e.shortMessage ?? e.message}); asking again`); }
      if (ts !== null && ts > t) return ts;
      if (Date.now() - told > 300000) { say(`waiting: chain time to pass ${t} (${what})${ts !== null ? `, now ${ts}` : ""}`); told = Date.now(); }
      await c.sleep(pollMs);
    }
  };
  if (committed.length > 0) {
    await waitPast(committed.map((id) => BigInt(fx[id].commitDeadline)).reduce((a, b) => (a > b ? a : b)), "the commit deadlines");
    for (const id of committed) step(id, "reveal", pouw, ["inference", "reveal", "--from", rec(`commit-${id}.json`), "--published-set", publishedFile, ...keyArgs("worker"), ...common, "--out", rec(`reveal-${id}.json`)]);
    await waitPast(committed.map((id) => BigInt(fx[id].revealDeadline)).reduce((a, b) => (a > b ? a : b)), "the reveal deadlines");
    for (const id of committed) {
      const sid = String(readRec(`commit-${id}.json`).submissionId);
      if (step(id, "decide", pouw, ["inference", "decide", String(fx[id].tokenId), sid, "--set", setFile, "--fixture", id, ...keyArgs("settler"), ...common, "--out", rec(`decide-${id}.json`)]) !== 0) continue;
      const decided = readRec(`decide-${id}.json`);
      fx[id].outcome = decided.outcome; fx[id].reason = decided.reason ?? null;
      if (decided.outcome !== "settled") continue;
      if (step(id, "confirm", pouw, ["inference", "confirm", String(fx[id].tokenId), sid, "--published-set", publishedFile, "--envelope", rec(`envelope-${id}.json`), ...keyArgs("demander"), ...common, "--out", rec(`confirm-${id}.json`)]) === 0) {
        const cf = readRec(`confirm-${id}.json`);
        fx[id].receiptId = cf.receiptId; fx[id].ineligible = cf.ineligible; fx[id].unit = cf.unit;
        // the epoch the receipt belongs to: the one its confirmation's block falls in, by the manifest's clock
        try {
          const b = await chainProvider.getBlock(Number(cf.transactions[0].block));
          if (manifest.clock?.genesisTime !== undefined && manifest.clock?.epochDuration) fx[id].epoch = Math.floor((Number(b.timestamp) - Number(manifest.clock.genesisTime)) / Number(manifest.clock.epochDuration));
        } catch { /* the epoch is read again by the audit; the record goes on without it */ }
      }
    }
  }

  // ------------------------------------------------------------------ the round's own record
  const done = (id) => fx[id].outcome === "refused" || (fx[id].outcome === "settled" && fx[id].steps.confirm === 0);
  const sha = (file) => require("crypto").createHash("sha256").update(fs.readFileSync(file)).digest("hex");
  const summary = {
    schema: SCHEMA, deployment: manifest.name, chainId: String(network.chainId), endpointHost: c.endpointHost(rpc), client: { name: "finchain-pouw", version: c.version() }, host: c.hostInfo(),
    manifest: { name: path.basename(manifestFile), sha256: sha(manifestFile) }, publishedSet: { name: path.basename(publishedFile), sha256: sha(publishedFile), root: published.root },
    set: { name: set.name, root: set.root }, provider: (({ name, model, endpointHost, commitment }) => ({ name, kind: cfg.kind, model, endpointHost, ...(commitment ? { disclosure: provider.WITHHELD, commitment } : {}) }))(shownProvider),
    terms: { bountyEth: bounty, commitAfter, revealAfter, operator: Number(operator), demanderOperator: Number(demanderOperator) },
    fixtures: ids.map((id) => fx[id]), finishedAt: now(),
    reading: [
      "Each step is a command of its own with its own record in this directory; this record says which ran, in what order and how each ended (exit status 0 is success).",
      "The waits are the verifier's deadlines read from the chain's latest block; no other condition held a step back.",
    ],
  };
  c.createJson(rec("round.json"), summary);
  const settled = ids.filter((id) => fx[id].outcome === "settled").length;
  const refused = ids.filter((id) => fx[id].outcome === "refused").length;
  const epochs = [...new Set(ids.map((id) => fx[id].epoch).filter((e) => e !== undefined))];
  say(`round done: ${ids.length} demanded, ${committed.length} committed, ${settled} settled, ${refused} refused, ${ids.filter((id) => fx[id].receiptId !== undefined).length} confirmed${epochs.length ? ` in epoch ${epochs.join(", ")}` : ""}; round.json written`);
  return ids.every(done) ? 0 : 2;
}

c.ignoreHangup();
main().then((code) => { process.exitCode = code; }, (e) => { console.error(`inference-round: ${e.message}`); process.exitCode = 1; });
