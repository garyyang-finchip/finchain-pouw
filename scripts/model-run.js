#!/usr/bin/env node
// Run a fixture set through one or more providers and record, per delivery, what the published
// checks decide and what each provider reported (release 0.3.1). It is an opening for any model,
// not a ranking: the record holds verdicts, reported usage, latency and the cost at a stated
// price, side by side, and draws no conclusion. The stand-in answers with each fixture's
// reference and is labelled; a development set's references are public, an acceptance set's are
// the demander's, so a run on an acceptance set belongs to whoever holds it. The record keeps each
// delivered text and the provider's finish reason, so that a rejection can be read afterwards.
"use strict";

const fs = require("fs");
const c = require("./lib/common");
const task = require("../client/lib/inference/task");
const { evaluate } = require("../client/lib/inference/evaluate");
const provider = require("../client/lib/inference/provider");

const USAGE = `usage: node scripts/model-run.js --provider <file>[,<file>...] [--set <file>] [--out <file>]

  --provider <files>  provider configurations (schema finchain-pouw.provider/1), comma-separated;
                      a key is read from the environment variable each names
  --set <file>        a fixture set with references (default: the profile's development set)
  --out <file>        the record (created, never replaced); default: standard output

Exit status: 0 the run completed (whatever the verdicts); 1 a configuration or the set is wrong.`;

async function main() {
  const opts = c.parse(process.argv.slice(2));
  if (opts.help) { console.log(USAGE); return 0; }
  const configs = String(c.need(opts.provider, "--provider")).split(",").map((f) => provider.check(c.readJson(c.expand(f.trim()))));
  const spec = task.loadSpec();
  const setFile = opts.set ? c.expand(opts.set) : require("path").join(task.SPEC_DIR, "fixtures-dev.json");
  const set = task.loadFixtureSet(setFile, spec);
  const runs = [];
  for (const cfg of configs) {
    // a configuration that withholds its provider is recorded under "withheld" and its commitment
    // (client/lib/inference/provider.js); the console of this host still names it
    const view = provider.publicView(cfg);
    const hidden = view.disclosure === provider.WITHHELD;
    const deliveries = [];
    for (const f of set.fixtures) {
      if (f.reference === undefined || f.reference === null) throw new Error(`fixture ${f.id} has no reference: a run is judged against references`);
      let out; let error = null;
      try { out = await provider.infer(cfg, spec, f.document, { standInAnswer: JSON.stringify(f.reference) }); } catch (e) { error = e.message; }
      const verdict = out ? evaluate(spec, { delivered: out.text, document: f.document, reference: f.reference }) : null;
      deliveries.push({
        fixture: f.id, contentKey: f.contentKey, error: error && hidden ? "the provider did not deliver; the reason is in this host's console" : error,
        verdict: verdict ? verdict.verdict : "not-delivered", reason: verdict?.reason ?? null, checks: verdict?.checks ?? null,
        usage: out ? { ...out.usage, origin: out.standIn ? "none: a stand-in" : `reported by ${view.name}` } : null,
        finishReason: out?.finishReason ?? null, delivered: out?.text ?? null,
        latencyMs: out?.latencyMs ?? null, cost: out ? provider.costOf(cfg, out.usage) : null, model: out?.model && hidden ? provider.WITHHELD : out?.model ?? null,
      });
      console.error(`${cfg.name} ${f.id}: ${deliveries.at(-1).verdict}${error ? ` (${error})` : ""}`);
    }
    const accepted = deliveries.filter((d) => d.verdict === "accepted").length;
    const named = { name: view.name, kind: cfg.kind, model: view.model, endpointHost: view.endpointHost, price: hidden && cfg.price ? provider.WITHHELD : cfg.price ?? null };
    runs.push({ provider: hidden ? { ...named, disclosure: provider.WITHHELD, commitment: view.commitment } : named, standIn: cfg.kind === "stand-in", accepted, of: deliveries.length, deliveries });
  }
  const record = {
    schema: "finchain-pouw.model-run/2", recordedAt: new Date().toISOString(), profile: "g1.inference", profileVersion: 1,
    specification: { instruction: spec.instructionHash, schema: spec.schemaHash }, set: { name: set.name, kind: set.kind, root: set.root, fixtures: set.fixtures.length },
    runs,
    reading: [
      "Verdicts are the published checks C1 to C3 against each fixture's reference. Usage is as each provider reported it; tokenizers differ, so counts are not comparable across providers. Cost is at the price each configuration states, not an invoice.",
      "No ranking is drawn. A stand-in's run shows the path and nothing a model did.",
    ],
  };
  const text = JSON.stringify(record, null, 2) + "\n";
  if (opts.out) fs.writeFileSync(c.expand(opts.out), text, { flag: "wx" }); else process.stdout.write(text);
  return 0;
}

main().then((code) => { process.exitCode = code; }, (e) => { console.error(`model-run: ${e.message}`); process.exitCode = 1; });
