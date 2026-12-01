#!/usr/bin/env node
// Write the ERC-8506 records of the g1.inference profile for one execution object (production-
// service.md 4.2; release 0.2.9): two Unit records and a Grade record, validated against the pinned
// schemas (specs/erc-8506/2b62b617), with their identifiers. The records are deterministic in their
// inputs: the same specification, rule, counter and execution object give the same file.
"use strict";

const fs = require("fs");
const c = require("./lib/common");
const task = require("../client/lib/inference/task");
const measure = require("../client/lib/inference/measure");
const erc8506 = require("../client/lib/inference/erc8506");

const USAGE = `usage: node scripts/erc8506-records.js --execution <file> --settlement <path> [--counter <file>] [--out <file>]

  --execution <file>   the execution object as the Grade states it: {"kind", "identity", "config"}.
                       stand-in for the deterministic stand-in; fixed-model with the weights or
                       service digest in identity when a model has been chosen
  --settlement <path>  commit-reveal-verifier (the on-chain path) or demander-acceptance
  --counter <file>     the counter's identity {"name", "revision", "digest"?}; default: the rule's
                       counter (the stand-in until a model is chosen)
  --out <file>         where the records go (created, never replaced); default: standard output

Exit status: 0 written and conformant; 1 a record is not conformant or the pin fails.`;

function main() {
  const opts = c.parse(process.argv.slice(2));
  if (opts.help) { console.log(USAGE); return 0; }
  const execution = c.readJson(c.expand(c.need(opts.execution, "--execution")));
  const settlement = c.need(opts.settlement, "--settlement");
  if (!["commit-reveal-verifier", "demander-acceptance"].includes(settlement)) throw new Error("--settlement is commit-reveal-verifier or demander-acceptance");
  const pin = erc8506.checkPin();
  if (!pin.every((p) => p.ok)) throw new Error(`the pin fails: ${pin.filter((p) => !p.ok).map((p) => `${p.file}: ${p.detail}`).join("; ")}`);
  const spec = task.loadSpec();
  const rule = measure.loadRule();
  const counter = opts.counter !== undefined
    ? measure.counter({ ...c.readJson(c.expand(opts.counter)), count: () => { throw new Error("identity only"); } })
    : measure.standInCounter;
  const records = erc8506.recordsOf({ spec, rule, counter, execution, settlement });
  const out = {
    schema: "finchain-pouw.erc8506-records/1", profile: "g1.inference", profileVersion: rule.profileVersion ?? 1, measurementRule: rule.version,
    specification: { instruction: spec.instructionHash, schema: spec.schemaHash }, counter: { name: counter.name, revision: counter.revision, standIn: Boolean(counter.standIn) },
    execution, settlement, ...records,
  };
  const text = JSON.stringify(out, null, 2) + "\n";
  if (opts.out !== undefined) fs.writeFileSync(c.expand(opts.out), text, { flag: "wx" });
  else process.stdout.write(text);
  console.error(`units ${records.units.map((u) => u.id).join(", ")}; grade ${records.grade.id}; validated against the pin ${erc8506.PIN.commit.slice(0, 8)}`);
  return 0;
}

try { process.exitCode = main(); } catch (e) { console.error(`erc8506-records: ${e.message}`); process.exitCode = 1; }
