"use strict";

// The off-chain components of the g1.inference profile that do not depend on the model
// (docs/production-increment-1.md 1, 2; P92): the task identities and the fixture sets, the
// evaluator C1 to C3, the measurement interface with its labelled stand-in, the envelope with its
// check, and the recount. No chain, no key, no model.

const fs = require("fs");
const os = require("os");
const path = require("path");
const { expect } = require("chai");
const { ethers } = require("ethers");
const task = require("../client/lib/inference/task");
const { evaluate, schemaViolations, sameNumber, isDate } = require("../client/lib/inference/evaluate");
const measure = require("../client/lib/inference/measure");
const envelope = require("../client/lib/inference/envelope");
const { recount } = require("../client/lib/inference/recount");
const { canonicalize } = require("../client/lib/canonical");

const root = path.join(__dirname, "..");
const DEV = path.join(root, "specs", "g1.inference", "1", "fixtures-dev.json");
const spec = task.loadSpec();
const rule = measure.loadRule();
const devSet = task.loadFixtureSet(DEV, spec);
const f1 = devSet.fixtures[0];
const answer = (ref) => JSON.stringify(ref);

describe("g1.inference: the components that do not depend on the model", () => {
  it("names a task by its content alone: the same document under another instruction is another task, and a set is committed by one root (L71)", () => {
    const a = task.taskDescription(spec, f1.document);
    expect(a.description).to.deep.equal({ taskClass: "structured-extraction/1", instruction: spec.instructionHash, schema: spec.schemaHash, document: task.keccak(task.normalizeText(f1.document)) });
    expect(a.contentKey).to.equal(task.keccak(canonicalize(a.description)));
    // white space and NFC do not make another task; one character of text does; another instruction does
    expect(task.taskDescription(spec, `  ${f1.document.replace(/\n/g, "\n\n  ")}  `).contentKey).to.equal(a.contentKey);
    expect(task.taskDescription(spec, f1.document.replace("INVOICE", "Invoice")).contentKey).to.not.equal(a.contentKey);
    expect(task.taskDescription({ ...spec, instructionHash: task.keccak("another instruction") }, f1.document).contentKey).to.not.equal(a.contentKey);
    expect(task.normalizeText("Caf\u0065\u0301  x\t\ny ")).to.equal("Caf\u00e9 x y"); // NFC: e + combining acute becomes one code point
    // the work id of one order on chain
    const id = task.workId(85422n, "0xfA4ED44c3A06f9087D98BEfb99f69ff43b381908", 7n, 1n);
    expect(id).to.equal(ethers.keccak256(ethers.AbiCoder.defaultAbiCoder().encode(["uint256", "address", "uint256", "uint256"], [85422n, "0xfA4ED44c3A06f9087D98BEfb99f69ff43b381908", 7n, 1n])));
    expect(task.workId(85422n, "0xfA4ED44c3A06f9087D98BEfb99f69ff43b381908", 7n, 2n)).to.not.equal(id);
    // the development set: six fixtures, each with its key, commitment and leaf; one root; the answers public
    expect(devSet.kind).to.equal("development");
    expect(devSet.fixtures).to.have.length(6);
    expect(new Set(devSet.fixtures.map((f) => f.contentKey)).size).to.equal(6);
    expect(f1.commitment).to.equal(task.referenceCommitment(f1.reference, f1.salt));
    expect(f1.leaf).to.equal(task.leafOf(f1.contentKey, f1.commitment));
    expect(devSet.root).to.equal(task.fixtureRoot(devSet.fixtures.map((f) => f.leaf)));
    expect(task.fixtureRoot([f1.leaf])).to.equal(f1.leaf);
    expect(task.fixtureRoot([])).to.equal(ethers.ZeroHash);
    // the root changes with any leaf, and the order of the leaves does not matter
    const leaves = devSet.fixtures.map((f) => f.leaf);
    expect(task.fixtureRoot([...leaves].reverse())).to.equal(devSet.root);
    expect(task.fixtureRoot([...leaves.slice(1), ethers.id("other")])).to.not.equal(devSet.root);
    expect(task.memberOf(devSet, f1.contentKey.toUpperCase().replace("0X", "0x"))).to.equal(f1);
    expect(task.memberOf(devSet, ethers.id("nothing"))).to.equal(null);
    // a retired key is marked; the same task twice in one set is refused
    const retired = task.loadFixtureSet(DEV, spec, { retired: [f1.contentKey] });
    expect(retired.fixtures.map((f) => f.retired)).to.deep.equal([true, false, false, false, false, false]);
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pouw-fixtures-"));
    try {
      const twice = path.join(dir, "twice.json");
      const set = JSON.parse(fs.readFileSync(DEV, "utf8"));
      set.fixtures = [set.fixtures[0], { ...set.fixtures[0], id: "dev-001-again", document: `  ${set.fixtures[0].document}` }];
      fs.writeFileSync(twice, JSON.stringify(set));
      expect(() => task.loadFixtureSet(twice, spec)).to.throw("the same task twice in one set");
      // an acceptance set carries commitments, not answers, until the reveal
      const sealed = path.join(dir, "acceptance.json");
      set.fixtures = devSet.fixtures.slice(0, 2).map((f) => ({ id: f.id, document: f.document, reference: null, referenceCommitment: f.commitment }));
      set.kind = "acceptance";
      fs.writeFileSync(sealed, JSON.stringify(set));
      const acceptance = task.loadFixtureSet(sealed, spec);
      expect(acceptance.fixtures.map((f) => f.commitment)).to.deep.equal(devSet.fixtures.slice(0, 2).map((f) => f.commitment));
      expect(acceptance.root).to.equal(task.fixtureRoot(devSet.fixtures.slice(0, 2).map((f) => f.leaf)));
      set.fixtures = [{ id: "x", document: "a document", reference: null }];
      fs.writeFileSync(sealed, JSON.stringify(set));
      expect(() => task.loadFixtureSet(sealed, spec)).to.throw("neither a reference nor a referenceCommitment");
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  });

  it("evaluates a delivery: C1 format, C2 grounding, C3 reference, one published reason, no partial acceptance (L72)", () => {
    // the reference answer of every development fixture passes all three checks
    for (const f of devSet.fixtures) {
      const r = evaluate(spec, { delivered: answer(f.reference), document: f.document, reference: f.reference });
      expect([f.id, r.verdict, r.reason]).to.deep.equal([f.id, "accepted", null]);
      expect(r.canonicalHash).to.equal(task.canonicalResult(f.reference).hash);
    }
    const ok = evaluate(spec, { delivered: answer(f1.reference), document: f1.document, reference: f1.reference });
    expect([ok.checks.C1.ok, ok.checks.C2.ok, ok.checks.C3.ok]).to.deep.equal([true, true, true]);
    // the same answer with other white space, key order and number spelling is the same canonical result
    const spaced = `{ "parties": ["Northwind Traders Pte Ltd", "Contoso Logistics"], "reference": "NW-2026-0417", "currency": "SGD",\n "amount": 1250.0, "date": "2026-03-14", "issuer": "Northwind Traders Pte Ltd", "title": "INVOICE" }`;
    const same = evaluate(spec, { delivered: spaced, document: f1.document, reference: f1.reference });
    expect([same.verdict, same.canonical]).to.deep.equal(["accepted", ok.canonical]);
    // C1: not JSON; not one object; a missing field; a wrong type; an extra field; an enum outside the list; over the limit
    const c1 = (text) => { const r = evaluate(spec, { delivered: text, document: f1.document, reference: f1.reference }); return [r.reason, r.checks.C1?.ok ?? null, r.checks.C2, r.checks.C3]; };
    expect(c1("not json")).to.deep.equal(["invalid-json", false, null, null]);
    expect(c1("[1,2]")).to.deep.equal(["schema-violation", false, null, null]);
    expect(c1(answer({ ...f1.reference, title: undefined }))[0]).to.equal("schema-violation");
    expect(c1(answer({ ...f1.reference, amount: "1250" }))[0]).to.equal("schema-violation");
    expect(c1(answer({ ...f1.reference, note: "extra" }))[0]).to.equal("schema-violation");
    expect(c1(answer({ ...f1.reference, currency: "CHF" }))[0]).to.equal("schema-violation");
    expect(c1(answer({ ...f1.reference, parties: ["Contoso Logistics", "Contoso Logistics"] }))[0]).to.equal("schema-violation");
    const long = answer({ ...f1.reference, reference: "x".repeat(101) });
    expect(c1(long)[0]).to.equal("schema-violation"); // maxLength first
    const tiny = { ...spec, outputLimitBytes: 50 };
    expect(evaluate(tiny, { delivered: answer(f1.reference), document: f1.document }).reason).to.equal("over-limit");
    // C2: a span that is not in the document; a date that is not one; a number that is not finite is not JSON anyway
    const c2 = (value) => { const r = evaluate(spec, { delivered: answer(value), document: f1.document, reference: f1.reference }); return [r.reason, r.checks.C1?.ok, r.checks.C2?.ok ?? null, r.checks.C3]; };
    expect(c2({ ...f1.reference, issuer: "Southwind Traders" })).to.deep.equal(["ungrounded-value", true, false, null]);
    expect(c2({ ...f1.reference, parties: ["Northwind Traders Pte Ltd", "Nobody"] })[0]).to.equal("ungrounded-value");
    expect(c2({ ...f1.reference, date: "2026-02-30" })[0]).to.equal("ungrounded-value");
    expect(c2({ ...f1.reference, date: "14 March 2026" })[0]).to.equal("ungrounded-value");
    // a span found with other white space in the document is grounded
    expect(c2({ ...f1.reference, issuer: "Northwind   Traders\nPte Ltd" })[0]).to.equal(null);
    // C3: a grounded value that is not the reference's; null where the reference has a value; the number 1250 and 1250.0 agree
    const c3 = (value) => { const r = evaluate(spec, { delivered: answer(value), document: f1.document, reference: f1.reference }); return [r.reason, r.checks.C2?.ok, r.checks.C3?.ok ?? null]; };
    expect(c3({ ...f1.reference, title: "Total due" })).to.deep.equal(["reference-mismatch", true, false]);
    expect(c3({ ...f1.reference, issuer: null })).to.deep.equal(["reference-mismatch", true, false]);
    expect(c3({ ...f1.reference, amount: 1250.0 })[0]).to.equal(null);
    expect(c3({ ...f1.reference, amount: 1250.001 })[0]).to.equal("reference-mismatch");
    expect(c3({ ...f1.reference, parties: ["Contoso Logistics", "Northwind Traders Pte Ltd"] })[0]).to.equal("reference-mismatch");
    // without a reference: C1 and C2 decided, C3 pending
    const pending = evaluate(spec, { delivered: answer(f1.reference), document: f1.document });
    expect([pending.verdict, pending.checks.C3]).to.deep.equal(["accepted-pending-reference", null]);
    // the worker's outcome: a refusal or a late delivery is rejected before any check
    expect(evaluate(spec, { delivered: "", document: f1.document, outcome: "refused" }).reason).to.equal("refused");
    expect(evaluate(spec, { delivered: answer(f1.reference), document: f1.document, outcome: "late" }).reason).to.equal("late");
    // the helpers: two numbers are the same when they are the same double, with no tolerance (V026-06)
    expect([sameNumber(1250, 1250.0), sameNumber(14.5, 14.5), sameNumber(-0, 0), sameNumber(0, 1e-13), sameNumber(1250, 1250.000000000001)]).to.deep.equal([true, true, true, false, false]);
    expect([isDate("2026-03-14"), isDate("2026-13-01"), isDate("2026-3-4")]).to.deep.equal([true, false, false]);
    expect(schemaViolations({ type: "integer" }, 1.5)).to.have.length(1);
  });

  it("measures with a named counter, labels the stand-in in every count, and computes the units of rule version 1 (L73)", () => {
    expect(rule.schema).to.equal("finchain-pouw.measurement-rule/1");
    expect([rule.weightScale, rule.inputWeight, rule.outputWeight, rule.inputLimit, rule.outputLimit]).to.deep.equal([1000000, 250000, 1000000, 8000, 1000]);
    // the example of production-service.md 5
    expect(measure.units(rule, { inputTokens: 6000, canonicalDeliveryTokens: 310, accepted: true, counts: true })).to.equal(1810n);
    expect(measure.units(rule, { inputTokens: 6000, canonicalDeliveryTokens: 310, accepted: false, counts: true })).to.equal(0n);
    expect(measure.units(rule, { inputTokens: 6000, canonicalDeliveryTokens: 310, accepted: true, counts: false })).to.equal(0n);
    // the limits bound both terms; one division, rounded down
    expect(measure.units(rule, { inputTokens: 80000, canonicalDeliveryTokens: 5000, accepted: true, counts: true })).to.equal(3000n);
    expect(measure.units(rule, { inputTokens: 3, canonicalDeliveryTokens: 0, accepted: true, counts: true })).to.equal(0n);
    expect(measure.units(rule, { inputTokens: 7, canonicalDeliveryTokens: 1, accepted: true, counts: true })).to.equal(2n);
    // the counter interface: a name, a revision, a non-negative integer
    const words = measure.counter({ name: "words", revision: "1", count: (t) => (t.match(/\S+/g) ?? []).length });
    expect(words.count("one two  three")).to.deep.equal({ count: 3, counter: { name: "words", revision: "1", standIn: false }, origin: "public-counter" });
    expect(() => measure.counter({ name: "bad", revision: "1", count: () => -1 }).count("x")).to.throw("not a non-negative integer");
    expect(() => measure.counter({ name: "bad", revision: 1, count: () => 1 })).to.throw("a counter has a name");
    // the stand-in: deterministic, and labelled wherever its count goes
    const s = measure.standInCounter;
    expect(s.count("abcd")).to.deep.equal({ count: 1, counter: { name: "stand-in", revision: "0", standIn: true }, origin: "stand-in" });
    expect(s.count("abcde").count).to.equal(2);
    expect(s.statement).to.include("not a model's tokenizer");
    const u = measure.usage(rule, s, { inputText: "x".repeat(400), canonicalText: "y".repeat(40), generatedTokens: measure.reported(120, "provider-report", { by: "a provider" }) });
    expect([u.input_tokens.count, u.canonical_delivery_tokens.count, u.generated_tokens, u.cached_input_tokens]).to.deep.equal([100, 10, { count: 120, counter: null, origin: "provider-report", by: "a provider" }, null]);
    expect(u.reading.some((l) => l.includes("not a model's tokenizer"))).to.equal(true);
    expect(() => measure.reported(1, "stand-in")).to.throw("provider-report or operator-count");
    expect(measure.usage(rule, words, { inputText: "a b", canonicalText: null }).reading.some((l) => l.includes("not a model's tokenizer"))).to.equal(false);
  });

  it("builds the envelope of a delivery, checks every hash it states, and recounts it from the content, and off a test network states the bounty as the owner's internal transfer (L74, L104)", () => {
    const chainId = 31337n; const contract = "0x00000000000000000000000000000000000000a1";
    const worker = "0x00000000000000000000000000000000000000b1"; const demander = "0x00000000000000000000000000000000000000c1";
    const delivered = answer(f1.reference);
    const evaluation = evaluate(spec, { delivered, document: f1.document, reference: f1.reference });
    const input = measure.inputSerialization(spec, f1.document);
    const inputText = input.text;
    expect([input.template, input.hash]).to.deep.equal(["default/1", task.keccak(`${spec.instruction}\n${JSON.stringify(spec.schema)}\n${f1.document}`)]);
    const usage = measure.usage(rule, measure.standInCounter, { inputText, canonicalText: evaluation.canonical, generatedTokens: measure.reported(300, "operator-count") });
    const make = (over = {}) => envelope.build({
      chainId, ledger: "0x00000000000000000000000000000000000000d1", rule, spec, requestId: ethers.id("request 1"), input,
      tender: { contract, tokenId: 7n, submissionId: 1n }, worker, demander, operators: { worker: 2, demander: 1 }, document: f1.document,
      supply: { form: "stand-in", provider: { class: "none" }, facts: [{ what: "a stand-in produced the output", status: "declared" }] },
      usage, delivered, evaluation, requestedAt: "2026-12-01T00:00:00Z", deliveredAt: "2026-12-01T00:00:05Z",
      settlementPath: "demander-acceptance", funding: { modelServiceFundedBy: "the worker's Holder", route: "by hand" },
      payment: { bounty: { asset: "native", amount: 2000000000000000n, payer: demander, recipient: worker, state: "paid" }, modelCost: null, gas: null },
      availability: { access: "public", kept: { where: "the repository", until: "2027-01-01" } }, ...over,
    });
    const env = make();
    expect(env.schema).to.equal("finchain-pouw.envelope/2");
    expect(env.domain.measurementRule).to.deep.equal(measure.ruleIdentity(rule));
    expect(env.specification.inputSerialization).to.deep.equal({ template: "default/1", hash: input.hash });
    expect(env.work.contentKey).to.equal(f1.contentKey);
    expect(env.work.workId).to.equal(task.workId(chainId, contract, 7n, 1n));
    expect(env.delivery.deliveredHash).to.equal(task.keccak(delivered));
    expect(env.delivery.canonicalHash).to.equal(evaluation.canonicalHash);
    expect(env.envelopeHash).to.equal(envelope.envelopeHash(env));
    expect(env.statements).to.include.members([envelope.COUNTER_STATEMENT, envelope.SUPPLY_STATEMENT]);
    // a model's delivery counted by the stand-in counter states the counter, never that no model produced it (0.3.5)
    const byModel = make({ supply: { form: "external-service", provider: { class: "hosted-model-service", name: "example", endpointHost: "api.example.test" }, facts: [{ what: "the model requested: example-1", status: "declared" }] } });
    expect(byModel.statements).to.include(envelope.COUNTER_STATEMENT);
    expect(byModel.statements).to.not.include(envelope.SUPPLY_STATEMENT);
    expect(JSON.stringify(byModel.statements)).to.not.include("no model produced");
    expect(envelope.checkEnvelope(byModel)).to.deep.equal([]);
    // off a test network the envelope says that the bounty is the owner's internal transfer; on a test network it does not (0.3.8)
    const onMainnet = make({ chainId: 8454n, supply: { form: "external-service", provider: { class: "hosted-model-service", name: "example", endpointHost: "api.example.test" }, facts: [{ what: "the model requested: example-1", status: "declared" }] } });
    expect(onMainnet.statements).to.include(envelope.OWNER_PAYMENT_STATEMENT);
    expect(env.statements).to.not.include(envelope.OWNER_PAYMENT_STATEMENT);
    expect(envelope.checkEnvelope(onMainnet)).to.deep.equal([]);
    const unstated = JSON.parse(JSON.stringify(onMainnet));
    unstated.statements = unstated.statements.filter((x) => x !== envelope.OWNER_PAYMENT_STATEMENT);
    unstated.envelopeHash = envelope.envelopeHash(unstated);
    expect(envelope.checkEnvelope(unstated).map((f) => f.expected)).to.deep.equal(["off a test network, the statement that the bounty is the owner's internal transfer"]);
    // the one statement of 0.3.4 and earlier: taken with a stand-in supply, found with a model's
    const legacy = "The counter and the supply are stand-ins: no count here is a count of any model's tokens, and no model produced the output.";
    const restated = (e0, statements) => { const e = JSON.parse(JSON.stringify(e0)); e.statements = [...e.statements.slice(0, 2), ...statements]; e.envelopeHash = envelope.envelopeHash(e); return envelope.checkEnvelope(e); };
    expect(restated(env, [legacy])).to.deep.equal([]);
    // the old statement on a model's delivery: the counter's statement missing, and a false one present
    expect(restated(byModel, [legacy]).map((f) => f.expected)).to.deep.equal(["the stand-in counter's statement", "no statement that no model produced the output, the supply being no stand-in"]);
    expect(restated(byModel, [envelope.COUNTER_STATEMENT, envelope.SUPPLY_STATEMENT]).map((f) => f.what)).to.deep.equal(["statements"]);
    expect(restated(byModel, []).map((f) => f.what)).to.deep.equal(["statements"]);
    expect(env.verification.evidence.find((e) => e.proposition === "execution").class).to.equal("none");
    expect(JSON.stringify(env)).to.not.include("sk-");
    // the canonical text of the envelope is stable: the same inputs give the same hash
    expect(make().envelopeHash).to.equal(env.envelopeHash);
    // the check: a consistent envelope has no findings; each tampering is found
    expect(envelope.checkEnvelope(env)).to.deep.equal([]);
    const tampered = (change) => { const e = JSON.parse(JSON.stringify(env)); change(e); return envelope.checkEnvelope(e).map((f) => f.what); };
    expect(tampered((e) => { e.delivery.deliveredText = e.delivery.deliveredText.replace("1250", "1251"); })).to.include.members(["envelopeHash", "delivery.deliveredHash", "delivery.canonicalText", "delivery.canonicalHash"]);
    expect(tampered((e) => { e.work.contentKey = ethers.id("other"); })).to.include.members(["envelopeHash", "work.contentKey"]);
    expect(tampered((e) => { e.work.tender.submissionId = "2"; })).to.include.members(["work.workId"]);
    expect(tampered((e) => { e.usage.input_tokens.origin = "public-counter"; })).to.include.members(["usage.input_tokens.origin"]);
    expect(tampered((e) => { e.statements = []; })).to.include.members(["statements"]);
    expect(tampered((e) => { e.verification.verdict = "accepted"; e.verification.checks.C3 = { ok: false }; })).to.include.members(["verification.verdict"]);
    expect(tampered((e) => { e.supply.facts.push({ what: "key", status: "declared", value: "sk-abcdefghijklmnop" }); })).to.include.members(["secrets"]);
    expect(tampered((e) => { delete e.usage.input_tokens; })).to.include.members(["usage.input_tokens"]);
    expect(tampered((e) => { e.usage.rule = { schema: "wrong-rule", version: 999 }; })).to.include.members(["usage.rule"]);
    expect(() => make({ supply: { form: "magic" } })).to.throw("supply.form");
    expect(() => make({ input: { template: "default/1" } })).to.throw("measure.inputSerialization");
    expect(() => make({ usage: { ...usage, input_tokens: null } })).to.throw("a completed delivery's usage has input_tokens");
    expect(() => make({ payment: { bounty: { asset: "native", amount: 1n, payer: demander, recipient: worker, state: "received" } } })).to.throw("payment.bounty.state");
    expect(() => make({ availability: { access: "secret" } })).to.throw("availability.access");

    // the recount from the content: consistent, bound, a member of the set, the counts again, the units
    const counters = { "stand-in@0": measure.standInCounter };
    const none = new Set();
    const r = recount({ envelope: env, content: { document: f1.document, reference: f1.reference }, spec, rule, set: devSet, counters, countedBefore: none });
    expect(r.schema).to.equal("finchain-pouw.recount/2");
    expect(r.findings).to.deep.equal([]);
    expect(Object.fromEntries(Object.entries(r.dimensions).map(([k, d]) => [k, d.verdict]))).to.deep.equal({ integrity: "consistent", binding: "bound", task: "same", membership: "member", quality: "accepted", metering: "recounted", counting: "counts" });
    expect(r.chainReceiptStatus.verdict).to.equal("not-verified");
    expect(r.dimensions.membership).to.include({ member: true, fixture: "dev-001", commitmentMatches: true, retired: false });
    expect(r.dimensions.metering.counts).to.deep.equal({ input_tokens: usage.input_tokens.count, canonical_delivery_tokens: usage.canonical_delivery_tokens.count, counter: { name: "stand-in", revision: "0", standIn: true }, serialization: "default/1" });
    expect(r.units).to.equal(measure.units(rule, { inputTokens: usage.input_tokens.count, canonicalDeliveryTokens: usage.canonical_delivery_tokens.count, accepted: true, counts: true }));
    expect([r.localQualification, r.undecided]).to.deep.equal(["qualified", []]);
    expect(r.reading.some((l) => l.includes("not a model's tokenizer"))).to.equal(true);
    // the key counted before: a duplicate contribution, no units, the facts kept
    const dup = recount({ envelope: env, content: { document: f1.document, reference: f1.reference }, spec, rule, set: devSet, counters, countedBefore: new Set([f1.contentKey.toLowerCase()]) });
    expect([dup.dimensions.counting.verdict, dup.dimensions.counting.reason, dup.units, dup.localQualification]).to.deep.equal(["counted-before", "duplicate-contribution", null, "not qualified"]);
    // a retired fixture; a document that is no member of the set
    const ret = recount({ envelope: env, content: { document: f1.document, reference: f1.reference }, spec, rule, set: devSet, counters, countedBefore: none, retired: new Set([f1.contentKey.toLowerCase()]) });
    expect([ret.dimensions.membership.verdict, ret.dimensions.counting.reason, ret.findings.map((f) => f.what), ret.localQualification]).to.deep.equal(["retired", "retired-fixture", ["retired"], "not qualified"]);
    const stranger = make({ document: "Another document entirely", input: measure.inputSerialization(spec, "Another document entirely") });
    const notMember = recount({ envelope: stranger, content: { document: "Another document entirely" }, spec, rule, set: devSet, counters, countedBefore: none });
    expect([notMember.dimensions.membership.verdict, notMember.dimensions.counting.reason, notMember.localQualification]).to.deep.equal(["not-a-member", "not-a-task-unit", "not qualified"]);
    expect(notMember.findings.map((f) => f.what)).to.include("membership");
    // the content differs from what the envelope names: the key, the verdict and the counts are findings
    const other = recount({ envelope: env, content: { document: devSet.fixtures[1].document, reference: f1.reference }, spec, rule, set: devSet, counters, countedBefore: none });
    expect(other.findings.map((f) => f.what)).to.include.members(["contentKey from the document", "taskDescription.document", "verdict", "binding: input serialization"]);
    expect([other.dimensions.task.verdict, other.localQualification]).to.deep.equal(["differs", "not qualified"]);
    // the counter the envelope names is not at hand, or the document: not decided, qualification withheld and the reason named
    const noCounter = recount({ envelope: env, content: { document: f1.document, reference: f1.reference }, spec, rule, set: devSet, counters: {}, countedBefore: none });
    expect([noCounter.dimensions.metering.verdict, noCounter.undecided, noCounter.localQualification]).to.deep.equal(["undecided", ["binding: counter", "counter stand-in@0"], "withheld"]);
    const noDocument = recount({ envelope: env, content: {}, spec, rule, set: devSet, counters, countedBefore: none });
    expect(noDocument.undecided).to.include("document");
    expect([noDocument.dimensions.quality.verdict, noDocument.dimensions.task.verdict, noDocument.localQualification]).to.deep.equal(["undecided", "undecided", "withheld"]);
    // a reference the set did not commit to
    const wrongRef = recount({ envelope: env, content: { document: f1.document, reference: { ...f1.reference, amount: 1 } }, spec, rule, set: devSet, counters, countedBefore: none });
    expect(wrongRef.dimensions.membership.commitmentMatches).to.equal(false);
    expect(wrongRef.findings.map((f) => f.what)).to.include("reference commitment of dev-001");
    expect(wrongRef.localQualification).to.equal("not qualified");
  });

  it("decides each dimension of a recount on its own, binds the rule, the evaluator, the limits, the counter and the input by content, and lets nothing missing become a yes (L82, V026-05)", () => {
    const chainId = 31337n; const contract = "0x00000000000000000000000000000000000000a1";
    const delivered = answer(f1.reference);
    const evaluation = evaluate(spec, { delivered, document: f1.document, reference: f1.reference });
    const input = measure.inputSerialization(spec, f1.document);
    const usage = measure.usage(rule, measure.standInCounter, { inputText: input.text, canonicalText: evaluation.canonical });
    const env = envelope.build({
      chainId, ledger: "0x00000000000000000000000000000000000000d1", rule, spec, requestId: ethers.id("request 2"), input,
      tender: { contract, tokenId: 7n, submissionId: 1n }, worker: "0x00000000000000000000000000000000000000b1", demander: "0x00000000000000000000000000000000000000c1", operators: { worker: 2, demander: 1 }, document: f1.document,
      supply: { form: "stand-in" }, usage, delivered, evaluation, requestedAt: "2026-12-01T00:00:00Z", deliveredAt: "2026-12-01T00:00:05Z",
      settlementPath: "demander-acceptance", funding: { modelServiceFundedBy: "Holder", route: "by hand" },
      payment: { bounty: { asset: "native", amount: "1", payer: "demander", recipient: "worker", state: "unpaid" } }, availability: { access: "public" },
    });
    const counters = { "stand-in@0": measure.standInCounter };
    const none = new Set();
    const base = { envelope: env, content: { document: f1.document, reference: f1.reference }, spec, rule, set: devSet, counters, countedBefore: none };
    const verdicts = (r) => Object.fromEntries(Object.entries(r.dimensions).map(([k, d]) => [k, d.verdict]));
    const control = recount(base);
    expect([control.localQualification, String(control.units)]).to.deep.equal(["qualified", "244"]);
    // the advisor's cases on 0.2.6, now: no fixture set - membership not decided, withheld
    const noSet = recount({ ...base, set: null });
    expect([noSet.dimensions.membership.verdict, noSet.dimensions.counting.verdict, noSet.localQualification, noSet.units]).to.deep.equal(["undecided", "undecided", "withheld", null]);
    expect(noSet.because).to.include("fixture set");
    // no history of what was counted before: the counting once not decided
    const noHistory = recount({ ...base, countedBefore: null });
    expect([noHistory.dimensions.counting.verdict, noHistory.localQualification]).to.deep.equal(["undecided", "withheld"]);
    // the counts taken out of the envelope and its hash made again: inconsistent, metering not decided
    const reseal = (change) => { const e = JSON.parse(JSON.stringify(env)); change(e); e.envelopeHash = envelope.envelopeHash(e); return e; };
    const noCounts = recount({ ...base, envelope: reseal((e) => { delete e.usage.input_tokens; delete e.usage.canonical_delivery_tokens; }) });
    expect([noCounts.dimensions.integrity.verdict, noCounts.dimensions.metering.verdict, noCounts.units, noCounts.localQualification]).to.deep.equal(["inconsistent", "undecided", null, "not qualified"]);
    expect(noCounts.findings.map((f) => f.what)).to.include("envelope: usage.input_tokens");
    // the envelope claims another rule, evaluator and limits under other names: the binding mismatches
    const claimed = recount({ ...base, envelope: reseal((e) => {
      e.domain.measurementRule = { schema: "wrong-rule", version: 999, sha256: "0".repeat(64) }; e.usage.rule = { schema: "wrong-rule", version: 999 };
      e.domain.evaluator = { name: "not-the-evaluator", version: "999" }; e.verification.evaluator = { name: "not-the-evaluator", version: "999" };
      e.specification.limits = { inputLimit: 1, outputLimit: 1, outputLimitBytes: 1 };
    }) });
    expect(claimed.dimensions.binding.verdict).to.equal("mismatch");
    expect(claimed.dimensions.binding.checks.filter((c) => c.ok === false).map((c) => c.what)).to.deep.equal(["measurement rule (schema, version, content hash)", "evaluator", "limits"]);
    expect([claimed.units, claimed.localQualification]).to.deep.equal([null, "not qualified"]);
    // the same rule name and version with another weight: told by the content hash, and no 829 units
    const heavier = recount({ ...base, rule: { ...rule, inputWeight: 1000000 } });
    expect(heavier.dimensions.binding.checks[0].ok).to.equal(false);
    expect(heavier.dimensions.binding.checks[0].stated).to.include(measure.ruleHash(rule));
    expect([heavier.units, heavier.localQualification]).to.deep.equal([null, "not qualified"]);
    // a text given to the recount is never what is counted: the committed serialization is rebuilt, and the units stay 244
    const free = recount({ ...base, content: { ...base.content, inputText: "x".repeat(32000) } });
    expect(free.dimensions.metering.ignoredInput).to.include({ bytes: 32000 });
    expect([free.dimensions.metering.counts.input_tokens, String(free.units), free.localQualification]).to.deep.equal([usage.input_tokens.count, "244", "qualified"]);
    // the advisor's case on 0.2.7 (V027-05): the envelope keeps the task's content key and
    // description, the recount is given another document, and the serialization, the counts and
    // the envelope's hash are made consistent with that document - the task differs, which decides
    const otherDoc = devSet.fixtures[1].document;
    const otherInput = measure.inputSerialization(spec, otherDoc);
    const otherUsage = measure.usage(rule, measure.standInCounter, { inputText: otherInput.text, canonicalText: evaluation.canonical });
    const swapped = reseal((e) => { e.specification.inputSerialization = { template: otherInput.template, hash: otherInput.hash }; e.usage.input_tokens = otherUsage.input_tokens; e.usage.canonical_delivery_tokens = otherUsage.canonical_delivery_tokens; });
    const swappedRecount = recount({ ...base, envelope: swapped, content: { document: otherDoc, reference: f1.reference } });
    expect(swappedRecount.findings.map((f) => f.what)).to.include.members(["contentKey from the document", "taskDescription.document"]);
    expect([swappedRecount.dimensions.integrity.verdict, swappedRecount.dimensions.binding.verdict, swappedRecount.dimensions.task.verdict]).to.deep.equal(["consistent", "bound", "differs"]);
    expect([swappedRecount.units, swappedRecount.localQualification, swappedRecount.because.startsWith("decided against in task")]).to.deep.equal([null, "not qualified", true]);
    expect(swappedRecount.dimensions.metering.verdict).to.equal("recounted"); // the diagnostic values stay in the dimensions
    // the task description alone changed in the envelope, the document the same and the delivery
    // accepted: the task differs, and no units are awarded however the other dimensions hold
    const described = reseal((e) => { e.specification.taskDescription.document = `0x${"11".repeat(32)}`; });
    const describedRecount = recount({ ...base, envelope: described });
    expect([describedRecount.dimensions.task.verdict, describedRecount.dimensions.quality.verdict, describedRecount.dimensions.metering.verdict, describedRecount.units, describedRecount.localQualification]).to.deep.equal(["differs", "accepted", "recounted", null, "not qualified"]);
    // the advisor's case on 0.2.7 (V027-06): a serialization the profile does not allow, with a
    // text, a hash and counts all consistent with each other - not an input of the profile, no units
    const arbitraryText = "x".repeat(32000);
    const arbitrary = reseal((e) => { e.specification.inputSerialization = { template: "arbitrary-template/999", hash: task.keccak(arbitraryText) }; e.usage.input_tokens = measure.usage(rule, measure.standInCounter, { inputText: arbitraryText, canonicalText: evaluation.canonical }).input_tokens; });
    const arbitraryRecount = recount({ ...base, envelope: arbitrary, content: { ...base.content, inputText: arbitraryText } });
    expect(arbitraryRecount.dimensions.integrity.verdict).to.equal("inconsistent"); // the envelope's own check names the serialization
    expect(arbitraryRecount.dimensions.binding.checks.find((c) => c.what === "input serialization")).to.include({ ok: false });
    expect(arbitraryRecount.dimensions.binding.checks.find((c) => c.what === "input serialization").recount).to.include("not one profile version 1 allows (default/1)");
    expect([arbitraryRecount.dimensions.metering.verdict, arbitraryRecount.units, arbitraryRecount.localQualification]).to.deep.equal(["undecided", null, "not qualified"]);
    expect(() => measure.inputSerialization(spec, f1.document, "arbitrary-template/999")).to.throw("not one profile version 1 allows");
    expect(() => envelope.build({ chainId, ledger: "0x00000000000000000000000000000000000000d1", rule, spec, requestId: ethers.id("request 3"), input: { template: "arbitrary-template/999", hash: task.keccak(arbitraryText) },
      tender: { contract, tokenId: 8n, submissionId: 1n }, worker: "0x00000000000000000000000000000000000000b1", demander: "0x00000000000000000000000000000000000000c1", document: f1.document,
      supply: { form: "stand-in" }, usage, delivered, evaluation, requestedAt: "2026-12-01T00:00:00Z", deliveredAt: "2026-12-01T00:00:05Z",
      settlementPath: "demander-acceptance", funding: { modelServiceFundedBy: "Holder", route: "by hand" },
      payment: { bounty: { asset: "native", amount: "1", payer: "demander", recipient: "worker", state: "unpaid" } }, availability: { access: "public" } })).to.throw("the envelope is not built");
    expect(rule.inputSerializations).to.deep.equal(["default/1"]);
    // the receipt on chain is a status of its own (V027-07): not read here and said so; what the audit
    // read is carried; neither way does it enter the local qualification
    expect(control.chainReceiptStatus.statement).to.include("did not read the ledger");
    const withReceipt = recount({ ...base, receipt: { verdict: "read", receiptId: "12", status: "accepted" } });
    expect(withReceipt.chainReceiptStatus).to.deep.equal({ verdict: "read", receiptId: "12", status: "accepted" });
    const rejectedOnChain = recount({ ...base, receipt: { verdict: "rejected", reason: "duplicate-contribution" } });
    expect([rejectedOnChain.localQualification, rejectedOnChain.chainReceiptStatus.verdict, "receipt" in rejectedOnChain.dimensions]).to.deep.equal(["qualified", "rejected", false]);
    expect(rejectedOnChain.reading.some((l) => l.includes("a receipt on chain does not make a delivery qualified here"))).to.equal(true);
    // the counting decided only from the history given, and the units only when every dimension holds
    expect(verdicts(control)).to.deep.equal({ integrity: "consistent", binding: "bound", task: "same", membership: "member", quality: "accepted", metering: "recounted", counting: "counts" });
    const pending = recount({ ...base, content: { document: f1.document } });
    expect([pending.dimensions.quality.verdict, pending.localQualification, pending.units]).to.deep.equal(["pending-reference", "withheld", null]);
  });

  it("reads a result strictly and enforces the schema's every keyword: a member twice, a number no double holds, a lone surrogate, an inherited name, an empty slot (L83, V026-06)", () => {
    const { parseStrict, JsonFault } = require("../client/lib/json");
    const jsonschema = require("../client/lib/jsonschema");
    const delivered = answer(f1.reference);
    // a member twice: JSON.parse keeps the last; here the text is not JSON, C1 says so
    const dup = delivered.replace("\"amount\":1250", "\"amount\":999999,\"amount\":1250");
    const r1 = evaluate(spec, { delivered: dup, document: f1.document, reference: f1.reference });
    expect([r1.verdict, r1.reason]).to.deep.equal(["rejected", "invalid-json"]);
    expect(r1.checks.C1.detail).to.include("twice in one object");
    // a number no double holds: C1 rejects, nothing is thrown
    const huge = delivered.replace("\"amount\":1250", "\"amount\":1e400");
    const r2 = evaluate(spec, { delivered: huge, document: f1.document, reference: f1.reference });
    expect([r2.verdict, r2.reason, r2.checks.C1.detail.includes("not one a double holds")]).to.deep.equal(["rejected", "invalid-json", true]);
    // an inherited name is the object's own member, and not a field of the schema
    const proto = evaluate(spec, { delivered: delivered.slice(0, -1) + ",\"constructor\":42}", document: f1.document, reference: f1.reference });
    expect([proto.verdict, proto.reason, proto.checks.C1.detail]).to.deep.equal(["rejected", "schema-violation", "the object: constructor is not a field of the schema"]);
    expect(jsonschema.violations(jsonschema.compile({ type: "object", required: ["toString"], properties: { toString: { type: "string" } } }), {})).to.deep.equal(["the object: toString is missing"]);
    // 0 and 1e-13 are two values: C3 compares doubles exactly
    const zero = { ...f1.reference, amount: 0 };
    const tiny = evaluate(spec, { delivered: JSON.stringify({ ...zero, amount: 1e-13 }), document: f1.document.replaceAll("1,250.00", "0.00"), reference: zero });
    expect([tiny.verdict, tiny.reason, tiny.checks.C3.detail]).to.deep.equal(["rejected", "reference-mismatch", "differs from the reference in amount"]);
    // the strict reader itself
    expect(parseStrict("{\"a\":[1,2.5,-0,\"\\u00e9\"],\"b\":null}")).to.deep.equal({ a: [1, 2.5, -0, "\u00e9"], b: null });
    for (const [text, why] of [["{\"a\":1,\"a\":2}", "twice"], ["[1e400]", "double"], ["\"\\ud800\"", "lone surrogate"], ["\"\\udc00x\"", "lone surrogate"], ["[1,,2]", "not a value"], ["{\"a\":1} x", "text after"], ["01", "text after"], ["{\"a\":}", "not a value"], ["\"\\x\"", "escape"]]) {
      let fault = null;
      try { parseStrict(text); } catch (e) { fault = e; }
      expect(fault, text).to.be.instanceOf(JsonFault);
      expect(fault.message, text).to.include(why);
    }
    // the result canonicalizer: an empty slot and a value that is not JSON's are refused, never written around
    expect(() => task.canonicalJson(new Array(1))).to.throw("an array with an empty slot");
    expect(() => task.canonicalJson([1, , 2])).to.throw("[1]: an array with an empty slot"); // eslint-disable-line no-sparse-arrays
    expect(() => task.canonicalJson({ a: Infinity })).to.throw("not finite");
    expect(() => task.canonicalJson({ a: "\ud800" })).to.throw("lone surrogate");
    expect(() => task.canonicalJson(new Map())).to.throw("not a plain object");
    expect(task.canonicalJson({ b: 14.5, a: [1, 1e21, 1e-7], c: -0 })).to.equal("{\"a\":[1,1e+21,1e-7],\"b\":14.5,\"c\":0}");
    // the validator: const, anyOf and pattern enforced; a keyword outside the subset refuses the schema
    const schema = jsonschema.compile({ type: "object", properties: { s: { const: "x" }, p: { anyOf: [{ type: "null" }, { type: "object", required: ["a"], additionalProperties: false, properties: { a: { type: "integer", minimum: 0 } } }] }, m: { type: "string", pattern: "^-?\\d+(\\.\\d+)?$" } } });
    expect(jsonschema.violations(schema, { s: "x", p: null, m: "12.50" })).to.deep.equal([]);
    expect(jsonschema.violations(schema, { s: "y", p: { a: -1 }, m: "not-money" })).to.deep.equal([
      "s: \"y\" is not the constant \"x\"",
      "p: matches none of the 2 alternatives (0: p: type object, expected null | 1: p.a: -1 is below 0)",
      "m: \"not-money\" does not match ^-?\\d+(\\.\\d+)?$",
    ]);
    expect(jsonschema.violations(schema, { p: "not-a-party" })[0]).to.include("matches none of the 2 alternatives");
    expect(() => jsonschema.compile({ type: "object", oneOf: [] })).to.throw("oneOf is a non-empty array");
    expect(() => jsonschema.compile({ type: "object", dependentRequired: {} })).to.throw("the keyword dependentRequired is not one this validator enforces");
    // release 0.2.9: local references, $defs, allOf, oneOf, if/then/else (the ERC-8506 schemas use them); a reference
    // outside the document is refused, exactly one of oneOf holds, a condition's branch is applied
    const withRefs = jsonschema.compile({
      type: "object", required: ["k", "who"], additionalProperties: false,
      properties: { k: { $ref: "#/$defs/kind" }, who: { oneOf: [{ const: "undisclosed" }, { type: "array", items: { $ref: "#/$defs/hex" }, minItems: 1 }] }, n: { type: "integer" } },
      allOf: [{ if: { properties: { k: { const: "counted" } }, required: ["k"] }, then: { required: ["n"] } }],
      $defs: { kind: { enum: ["counted", "declared"] }, hex: { type: "string", pattern: "^0x[0-9a-f]{4}$" } },
    });
    expect(jsonschema.violations(withRefs, { k: "declared", who: "undisclosed" })).to.deep.equal([]);
    expect(jsonschema.violations(withRefs, { k: "counted", who: ["0xabcd"], n: 2 })).to.deep.equal([]);
    expect(jsonschema.violations(withRefs, { k: "counted", who: ["0xabcd"] })).to.deep.equal(["the object: n is missing (then) (allOf[0])"]);
    expect(jsonschema.violations(withRefs, { k: "other", who: [] })[0]).to.include("is not one of");
    expect(jsonschema.violations(withRefs, { k: "declared", who: [] })[0]).to.include("matches 0 of the 2 alternatives of oneOf");
    const both = jsonschema.compile({ oneOf: [{ type: "string" }, { const: "undisclosed" }] });
    expect(jsonschema.violations(both, "undisclosed")[0]).to.include("matches 2 of the 2 alternatives of oneOf"); // exactly one, not at least one
    expect(jsonschema.violations(both, "other")).to.deep.equal([]);
    expect(() => jsonschema.compile({ $ref: "https://example.org/schema.json" })).to.throw("not a reference local to the document");
    expect(() => jsonschema.compile({ $ref: "#/$defs/missing", $defs: {} })).to.throw("names nothing in the document");
    expect(() => jsonschema.compile({ then: { type: "object" } })).to.throw("then or else without if");
    expect(() => jsonschema.compile({ type: "object", properties: { a: { format: "date" } } })).to.throw("properties.a: the keyword format");
    expect(() => jsonschema.compile({ type: "thing" })).to.throw("not a JSON Schema type");
    // the published schemas compile: every keyword they use is enforced
    for (const file of ["specs/g1.inference/1/output.schema.json", "specs/economics/1/work-record.schema.json", "specs/economics/1/operating-report.schema.json"]) {
      expect(() => jsonschema.compile(parseStrict(fs.readFileSync(path.join(__dirname, "..", file), "utf8")), file)).to.not.throw();
    }
    // an array with an empty slot against a schema: found, not passed over
    expect(jsonschema.violations(jsonschema.compile({ type: "array", items: { type: "integer" } }), [1, , 2])).to.deep.equal(["the object[1]: an empty slot"]); // eslint-disable-line no-sparse-arrays
  });
});

describe("g1.inference: an open way to put a model behind the worker (release 0.3.1, L101)", () => {
  const provider = require("../client/lib/inference/provider");
  const { evaluate: evaluateL101 } = require("../client/lib/inference/evaluate");
  const taskL101 = require("../client/lib/inference/task");
  it("reads a chat-completions answer with the provider's reported usage, labels the stand-in, refuses a key written in a configuration, and judges the answer by the published checks (L101)", async () => {
    const spec = taskL101.loadSpec();
    const set = taskL101.loadFixtureSet(require("path").join(taskL101.SPEC_DIR, "fixtures-dev.json"), spec);
    const f = set.fixtures[0];
    const answer = JSON.stringify(f.reference);
    const seen = [];
    const fake = (body) => async (url, init) => { seen.push({ url, headers: init.headers, body: JSON.parse(init.body) }); return { ok: true, status: 200, json: async () => body }; };
    process.env.L101_KEY = "test-key";
    const cc = { schema: provider.SCHEMA, name: "cc", kind: "chat-completions", endpoint: "https://cc.example/v1/", model: "m1", apiKeyEnv: "L101_KEY", price: { inputPerMillion: 1, outputPerMillion: 2, currency: "USD" } };
    const r1 = await provider.infer(cc, spec, f.document, { fetchImpl: fake({ model: "m1-2026", choices: [{ message: { content: answer } }], usage: { prompt_tokens: 300, completion_tokens: 60, prompt_tokens_details: { cached_tokens: 100 } } }) });
    expect(seen[0].url).to.equal("https://cc.example/v1/chat/completions");
    expect(seen[0].headers.authorization).to.equal("Bearer test-key");
    expect(seen[0].body.messages[0].content).to.equal(require("../client/lib/inference/measure").inputSerialization(spec, f.document).text);
    expect(seen[0].body.temperature).to.equal(0);
    expect(r1.usage).to.deep.equal({ inputTokens: 300, outputTokens: 60, cachedInputTokens: 100 });
    expect(r1.model).to.equal("m1-2026");
    const ex = { ...cc, requestExtras: { reasoning_split: true, max_completion_tokens: 4000 } };
    const r3 = await provider.infer(ex, spec, f.document, { fetchImpl: fake({ choices: [{ message: { content: answer }, finish_reason: "stop" }] }) });
    expect(seen.at(-1).body.reasoning_split).to.equal(true);
    expect(seen.at(-1).body.max_completion_tokens).to.equal(4000);
    expect(seen.at(-1).body.model).to.equal("m1");
    expect(r3.finishReason).to.equal("stop");
    expect(() => provider.check({ ...cc, requestExtras: { model: "other" } })).to.throw("requestExtras may not set model");
    expect(() => provider.check({ ...cc, requestExtras: [] })).to.throw("requestExtras is an object");
    expect(provider.costOf(cc, r1.usage).amount).to.equal("0.00042");
    expect(evaluateL101(spec, { delivered: r1.text, document: f.document, reference: f.reference }).verdict).to.equal("accepted");
    const r2 = await provider.infer({ ...cc, price: undefined }, spec, f.document, { fetchImpl: fake({ choices: [{ message: { content: "not json" } }] }) });
    expect(r2.usage).to.deep.equal({ inputTokens: null, outputTokens: null, cachedInputTokens: null });
    expect(provider.costOf({ ...cc, price: undefined }, r2.usage)).to.equal(null);
    expect(evaluateL101(spec, { delivered: r2.text, document: f.document, reference: f.reference }).verdict).to.equal("rejected");
    const s = await provider.infer({ schema: provider.SCHEMA, name: "s", kind: "stand-in" }, spec, f.document, { standInAnswer: answer });
    expect(s.standIn).to.equal(true);
    expect(() => provider.check({ ...cc, apiKey: "sk-123" })).to.throw("a key is never written in a configuration");
    expect(() => provider.check({ ...cc, apiKeyEnv: "sk-123" })).to.throw("NAME of an environment variable");
    expect(() => provider.check({ ...cc, kind: "other" })).to.throw("kind is one of");
    for (const file of require("fs").readdirSync(require("path").join(taskL101.SPEC_DIR, "providers"))) expect(() => provider.check(JSON.parse(require("fs").readFileSync(require("path").join(taskL101.SPEC_DIR, "providers", file), "utf8")))).to.not.throw();
    delete process.env.L101_KEY;
    await provider.infer(cc, spec, f.document, { fetchImpl: fake({}) }).then(() => { throw new Error("should refuse"); }, (e) => expect(e.message).to.include("L101_KEY is not set"));
    const bad = async () => ({ ok: false, status: 429, json: async () => ({ error: { message: "rate limited" } }) });
    await provider.infer({ ...cc, apiKeyEnv: undefined }, spec, f.document, { fetchImpl: bad }).then(() => { throw new Error("should refuse"); }, (e) => expect(e.message).to.include("HTTP 429 rate limited"));
  });
});
