#!/usr/bin/env node
// The worker's model step for one fixture of a published set (release 0.3.3): ask the provider
// the configuration names, write the delivered text as the answer file `pouw inference commit
// --answer-file` takes, and the supply file `--supply` takes - what produced the answer, the
// provider's reported usage, who funds the model service - so the delivery's envelope states it.
// The worker sees the published set only: documents, content keys and reference commitments, no
// reference. A key is read from the environment variable the configuration names, and is written
// nowhere.
"use strict";

const fs = require("fs");
const path = require("path");
const c = require("./lib/common");
const task = require("../client/lib/inference/task");
const chain = require("../client/lib/inference/chain");
const measure = require("../client/lib/inference/measure");
const provider = require("../client/lib/inference/provider");
const { evaluate } = require("../client/lib/inference/evaluate");

const USAGE = `usage: node scripts/model-answer.js --provider <file> --published-set <file> --fixture <id> --out-dir <directory>
                                [--funded-by <text>]

  --provider <file>       a provider configuration (schema finchain-pouw.provider/1); not the stand-in
  --published-set <file>  the committed form of the acceptance set, as the deployment published it
  --fixture <id>          the fixture to answer
  --out-dir <directory>   where answer-<id>.json and supply-<id>.json go (created, never replaced)
  --funded-by <text>      who pays the model service (default: "the worker's own API account")

With a configuration that withholds the provider (disclosure "withheld"), the supply file reads
"withheld" for the provider's name, its endpoint's host and the model, and carries the
configuration's commitment; the same supply with everything named, and the commitment's opening,
go to <out-dir>/private/supply-<id>.json, which stays on the host.

The answer is written as the provider returned it. Its own checks C1 and C2 are run here and
printed - C3 needs the reference, which the worker does not have. An answer that is not one JSON
object cannot be committed; it is still written, with exit status 2. Exit status: 0 written and
C1, C2 hold; 2 written and C1 or C2 fails; 1 the provider failed or an argument is wrong.`;

async function main() {
  const opts = c.parse(process.argv.slice(2));
  if (opts.help) { console.log(USAGE); return 0; }
  const cfg = provider.check(c.readJson(c.expand(c.need(opts.provider, "--provider"))));
  if (cfg.kind === "stand-in") throw new Error("the stand-in answers with a reference, which a worker does not hold: use --stand-in on pouw inference commit instead");
  const spec = task.loadSpec();
  const published = chain.loadPublishedSet(c.expand(c.need(opts["published-set"], "--published-set")), spec);
  const id = c.need(opts.fixture, "--fixture");
  const f = published.fixtures.find((x) => x.id === id);
  if (!f) throw new Error(`no fixture ${id} in the published set`);
  const dir = c.expand(c.need(opts["out-dir"], "--out-dir"));
  fs.mkdirSync(dir, { recursive: true });
  const answerFile = path.join(dir, `answer-${id}.json`);
  const supplyFile = path.join(dir, `supply-${id}.json`);
  for (const file of [answerFile, supplyFile]) if (fs.existsSync(file)) throw new Error(`${file} exists; nothing is overwritten`);
  const out = await provider.infer(cfg, spec, f.document);
  const checked = evaluate(spec, { delivered: out.text, document: f.document, reference: null });
  const c1 = checked.checks?.C1?.ok === true; const c2 = checked.checks?.C2?.ok === true;
  // the supply as a public record states it, and, when the configuration withholds the provider,
  // the same with everything named, which stays on the host in private/ beside the records
  const supplyAs = (view) => {
    const reported = (n) => (Number.isInteger(n) && n >= 0 ? measure.reported(n, "provider-report", { by: view.name }) : null);
    return {
      schema: "finchain-pouw.supply/1",
      supply: {
        form: "external-service",
        provider: { class: "hosted-model-service", name: view.name, endpointHost: view.endpointHost, ...(view.commitment ? { disclosure: view.disclosure, commitment: view.commitment } : {}) },
        facts: [
          { what: `the model requested: ${view.model}`, status: "declared" },
          { what: `the model the provider's reply names: ${view.reportedModel}`, status: "provider-attested" },
          { what: `the provider's finish reason: ${out.finishReason ?? "not given"}`, status: "provider-attested" },
        ],
      },
      model: { requested: view.model, reported: view.reportedModel },
      serving: { kind: cfg.kind, endpointHost: view.endpointHost, latencyMs: out.latencyMs },
      generatedTokens: reported(out.usage.outputTokens),
      cachedInputTokens: reported(out.usage.cachedInputTokens),
      reportedInputTokens: reported(out.usage.inputTokens),
      funding: { modelServiceFundedBy: opts["funded-by"] ?? "the worker's own API account", route: "the worker's account with the provider" },
      availability: { access: "public", kept: { where: "the worker's records", until: "unspecified" } },
      cost: provider.costOf(cfg, out.usage),
    };
  };
  const view = provider.publicView(cfg, out.model);
  const supply = supplyAs(view);
  const named = view.disclosure === provider.WITHHELD ? { ...supplyAs(provider.publicView({ ...cfg, disclosure: "public", commitmentSalt: undefined }, out.model)), opening: provider.opening(cfg) } : null;
  const privateFile = path.join(dir, "private", `supply-${id}.json`);
  if (named && fs.existsSync(privateFile)) throw new Error(`${privateFile} exists; nothing is overwritten`);
  const shown = view.disclosure === provider.WITHHELD ? "the provider (withheld)" : cfg.name;
  fs.writeFileSync(answerFile, out.text + (out.text.endsWith("\n") ? "" : "\n"), { flag: "wx" });
  fs.writeFileSync(supplyFile, JSON.stringify(supply, null, 2) + "\n", { flag: "wx" });
  if (named) {
    fs.mkdirSync(path.dirname(privateFile), { recursive: true, mode: 0o700 });
    fs.writeFileSync(privateFile, JSON.stringify(named, null, 2) + "\n", { flag: "wx", mode: 0o600 });
  }
  console.log(`${id}: ${shown} answered in ${out.latencyMs} ms (finish ${out.finishReason ?? "?"}; reported tokens in ${out.usage.inputTokens ?? "?"}, out ${out.usage.outputTokens ?? "?"}); C1 ${c1 ? "holds" : "fails"}, C2 ${c2 ? "holds" : "fails"}${c1 && c2 ? "" : ` (${checked.reason})`}`);
  console.log(`  written: ${answerFile}, ${supplyFile}${named ? `; the provider named only in ${privateFile}, which stays on this host` : ""}`);
  return c1 && c2 ? 0 : 2;
}

main().then((code) => { process.exitCode = code; }, (e) => { console.error(`model-answer: ${e.message}`); process.exitCode = 1; });
