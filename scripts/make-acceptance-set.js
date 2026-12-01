#!/usr/bin/env node
// Make an acceptance fixture set for the g1.inference profile (release 0.3.1): synthetic documents
// of the task class with their references and a fresh salt each, drawn from a seed this script
// takes from the operating system and never prints. The file holds the references and the salts:
// it is the demander's until the reveals close, is written outside the repository with mode 0600,
// and is never committed. Its committed form - documents, content keys and reference commitments -
// is what scripts/deploy-inference.js publishes.
"use strict";

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const c = require("./lib/common");
const task = require("../client/lib/inference/task");
const { evaluate } = require("../client/lib/inference/evaluate");

const USAGE = `usage: node scripts/make-acceptance-set.js --count <n> --name <text> --out <file outside the repository>

  --count <n>    how many fixtures (1 to 64)
  --name <text>  the set's name, as the published form will carry it
  --out <file>   where the set goes: created with mode 0600, never replaced, refused inside the
                 repository's checkout. It holds the references and the salts

Each fixture is checked before it is written: its reference passes the published checks C1 to C3
against its own document, and no two fixtures are the same task. Exit status: 0 written; 1 failure.`;

// the vocabulary the documents are drawn from: invented names only
const ISSUERS = ["Harbourline Supplies Pte Ltd", "Kestrel Analytics GmbH", "Meridian Freight Ltd", "Bluegate Components Inc", "Orchid Lane Studio LLP", "Tamarind Systems Sdn Bhd", "Corvid Data Services Ltd", "Pelican Ridge Trading Co", "Silverfern Advisory Ltd", "Juniper Coast Logistics Pte Ltd"];
const CLIENTS = ["Aster Retail Group", "Falconbridge Hospitality", "Northgate Clinics", "Riverstone Education", "Quayside Foods", "Lumen Robotics", "Ironbark Construction", "Seabright Media"];
const ITEMS = ["Consulting services, phase 2", "Annual software licence", "Freight forwarding, Q3", "Warehouse storage, October", "Data annotation, batch 7", "Maintenance contract", "Design retainer", "Cloud hosting, November"];
const CURRENCIES = ["USD", "EUR", "GBP", "SGD", "JPY", "CNY"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const TITLES = ["INVOICE", "TAX INVOICE", "PRO FORMA INVOICE", "CREDIT NOTE"];

function generator(seed) {
  let counter = 0;
  const next = (n) => { const h = crypto.createHmac("sha256", seed).update(String(counter++)).digest(); return h.readUInt32BE(0) % n; };
  const pick = (list) => list[next(list.length)];
  return { next, pick };
}

function fixtureOf(g, i) {
  const issuer = g.pick(ISSUERS);
  let client = g.pick(CLIENTS);
  const title = g.pick(TITLES);
  const currency = g.pick(CURRENCIES);
  const day = 1 + g.next(28); const month = g.next(12); const year = 2026;
  const whole = currency === "JPY" ? 10000 + g.next(900000) : 100 + g.next(49900);
  const cents = currency === "JPY" ? 0 : g.next(100);
  const amount = whole + cents / 100;
  const code = issuer.split(/\s+/).map((w) => w[0]).join("").slice(0, 3).toUpperCase();
  const reference = `${code}-${year}-${String(1000 + g.next(9000))}`;
  const shown = currency === "JPY" ? whole.toLocaleString("en-US") : amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const item = g.pick(ITEMS);
  const document = [
    title, "", issuer, `${title === "CREDIT NOTE" ? "Credit Note" : "Invoice"} No. ${reference}`, `Date: ${day} ${MONTHS[month]} ${year}`, "",
    `Bill to: ${client}`, "", "Description                     Amount", `${item.padEnd(32)}${currency} ${shown}`, "",
    `Total due: ${currency} ${shown}`, `Payable within ${[14, 30, 45, 60][g.next(4)]} days.`,
  ].join("\n");
  return {
    id: `acc-${String(i + 1).padStart(3, "0")}`, document,
    reference: { title, issuer, date: `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`, amount, currency, reference, parties: [issuer, client] },
    salt: "0x" + crypto.randomBytes(32).toString("hex"),
  };
}

function insideRepository(file) {
  const repo = path.resolve(__dirname, "..");
  const target = path.resolve(file);
  return target === repo || target.startsWith(repo + path.sep);
}

function main() {
  const opts = c.parse(process.argv.slice(2));
  if (opts.help) { console.log(USAGE); return 0; }
  const count = Number(c.need(opts.count, "--count"));
  if (!Number.isInteger(count) || count < 1 || count > 64) throw new Error("--count is a whole number from 1 to 64");
  const name = c.need(opts.name, "--name");
  const out = c.expand(c.need(opts.out, "--out"));
  if (insideRepository(out)) throw new Error(`${out} is inside the repository's checkout: an acceptance set holds the references and the salts and never enters the repository`);
  const spec = task.loadSpec();
  const g = generator(crypto.randomBytes(32));
  const fixtures = []; const keys = new Set();
  for (let i = 0; fixtures.length < count && i < count * 4; i++) {
    const f = fixtureOf(g, fixtures.length);
    const { contentKey } = task.taskDescription(spec, f.document);
    if (keys.has(contentKey)) continue;
    const e = evaluate(spec, { delivered: JSON.stringify(f.reference), document: f.document, reference: f.reference });
    if (e.verdict !== "accepted") throw new Error(`fixture ${f.id}: its reference does not pass the published checks against its own document (${e.reason}); the generator is wrong, nothing is written`);
    keys.add(contentKey); fixtures.push(f);
  }
  if (fixtures.length < count) throw new Error("the generator gave the same task more than three times in four draws; nothing is written");
  const set = {
    schema: "finchain-pouw.fixture-set/1", name, profile: "g1.inference", profileVersion: 1, taskClass: task.TASK_CLASS, kind: "acceptance",
    reading: ["Synthetic documents with invented names, made by scripts/make-acceptance-set.js. The references and the salts are the demander's until the reveals close; the committed form carries neither."],
    fixtures,
  };
  fs.writeFileSync(out, JSON.stringify(set, null, 2) + "\n", { flag: "wx", mode: 0o600 });
  const loaded = task.loadFixtureSet(out, spec);
  console.log(`written: ${out} (mode 0600), ${fixtures.length} fixture(s), root ${loaded.root}; keep it off the repository until the reveals close`);
  return 0;
}

try { process.exitCode = main(); } catch (e) { console.error(`make-acceptance-set: ${e.message}`); process.exitCode = 1; }
