// The pin of ERC-8506 (P59) and the mapping of production-service.md 4.2 (release 0.2.9): the
// copies are the pinned bytes, they compile under the validator, the records written for the
// profile are conformant and deterministic, a record that breaks a rule of the schemas is refused,
// and the two Receipt members built from an envelope have the standard's format.
"use strict";

const { expect } = require("chai");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { spawnSync } = require("child_process");
const erc8506 = require("../client/lib/inference/erc8506");
const jsonschema = require("../client/lib/jsonschema");
const task = require("../client/lib/inference/task");
const measure = require("../client/lib/inference/measure");
const { canonicalize } = require("../client/lib/canonical");

const root = path.join(__dirname, "..");
const PIN_DIR = path.join(root, "specs", "erc-8506", "2b62b617");

describe("ERC-8506: the pinned schemas and the mapping of the profile's records (L97-L99)", () => {
  it("holds the four copies to the pin: bytes, SHA256SUMS, the hashes in the client, the NOTICE; each compiles with every keyword enforced (L97)", () => {
    const sums = Object.fromEntries(fs.readFileSync(path.join(PIN_DIR, "SHA256SUMS"), "utf8").trim().split("\n").map((l) => l.split(/\s+/).reverse()));
    for (const [file, want] of Object.entries(erc8506.PIN.sha256)) {
      const have = crypto.createHash("sha256").update(fs.readFileSync(path.join(PIN_DIR, file))).digest("hex");
      expect(have, file).to.equal(want);
      expect(sums[file], `SHA256SUMS ${file}`).to.equal(want);
    }
    expect(erc8506.checkPin().every((p) => p.ok)).to.equal(true);
    const notice = fs.readFileSync(path.join(PIN_DIR, "NOTICE"), "utf8");
    expect(notice).to.include(erc8506.PIN.commit).and.to.include("CC0-1.0");
    // the ERC-8506 schemas use $defs, $ref, allOf, oneOf and if/then: all enforced now, none passed over
    for (const kind of ["unit", "grade", "source", "receipt"]) expect(() => erc8506.schemaOf(kind)).to.not.throw();
    // a copy that differs from the pin by one byte is refused before it is read: the client holds the hashes
    const os = require("os");
    const tampered = fs.mkdtempSync(path.join(os.tmpdir(), "erc8506-pin-"));
    for (const file of Object.keys(erc8506.PIN.sha256)) fs.copyFileSync(path.join(PIN_DIR, file), path.join(tampered, file));
    fs.appendFileSync(path.join(tampered, "grade.schema.json"), "\n");
    const directory = erc8506.PIN.directory;
    try {
      erc8506.PIN.directory = tampered;
      expect(() => erc8506.schemaOf("source")).to.not.throw(); // a kind read before keeps its compiled schema; a fresh one is read from the directory
      expect(erc8506.checkPin().find((p) => p.file === "grade.schema.json").ok).to.equal(false);
      expect(erc8506.checkPin().find((p) => p.file === "grade.schema.json").detail).to.include("pinned");
    } finally { erc8506.PIN.directory = directory; fs.rmSync(tampered, { recursive: true, force: true }); }
    const unit = erc8506.schemaOf("unit");
    expect(unit.allOf).to.have.length(3);
    expect(jsonschema.violations(unit, { aito: "1", kind: "unit", quantityKind: "inference-usage", basis: "b", denomination: "token", components: [{ id: "a", description: "x" }], boundary: { scope: "s" }, precision: "1", rounding: "down" }))
      .to.deep.equal(["the object: modality is missing (then) (allOf[0])"]);
  });

  it("writes the two Units and the Grade of the profile for the stand-in, conformant and identified by the canonical hash, and the committed file is what the script writes (L98)", () => {
    const spec = task.loadSpec();
    const rule = measure.loadRule();
    const execution = JSON.parse(fs.readFileSync(path.join(root, "specs/g1.inference/1/erc-8506/execution-stand-in.json"), "utf8"));
    const r = erc8506.recordsOf({ spec, rule, counter: measure.standInCounter, execution, settlement: "commit-reveal-verifier" });
    expect(r.units).to.have.length(2);
    for (const u of r.units) {
      expect(erc8506.validate("unit", u.record).ok).to.equal(true);
      expect(u.id).to.equal(require("ethers").ethers.keccak256(Buffer.from(canonicalize(u.record), "utf8")));
      expect(u.record.counterRef.name).to.equal("stand-in:stand-in");
    }
    expect(r.units[0].record.quantityKind).to.equal("inference-usage");
    expect(r.units[0].record.components.map((x) => x.id)).to.deep.equal(["input", "cache_read", "output"]);
    expect(r.units[0].record.relations).to.deep.include({ a: "input", b: "cache_read", relation: "includes" });
    expect(r.units[1].record.quantityKind).to.equal("finchain-pouw:canonical-delivery-length");
    expect(r.units[1].record.relations).to.equal(undefined); // no relation between the two Units is claimed
    expect(erc8506.validate("grade", r.grade.record).ok).to.equal(true);
    expect(r.grade.record.unit).to.equal(r.units[0].id);
    expect(r.grade.record.executionObject.kind).to.equal("stand-in");
    expect(r.grade.record.requirements.map((q) => q.id)).to.deep.equal(["C1", "C2", "C3"]);
    expect(r.grade.record.requirements.every((q) => q.compensable === false && q.scope === "per-request")).to.equal(true);
    expect(r.grade.record.verificationPolicy.quality.evidence).to.equal("onchain");
    expect(r.claims.some((l) => l.includes("stand-in"))).to.equal(true);
    // the committed records are those the script writes from the same inputs, byte for byte
    const committed = fs.readFileSync(path.join(root, "specs/g1.inference/1/erc-8506/records-stand-in.json"), "utf8");
    const run = spawnSync(process.execPath, [path.join(root, "scripts/erc8506-records.js"), "--execution", "specs/g1.inference/1/erc-8506/execution-stand-in.json", "--settlement", "commit-reveal-verifier"], { cwd: root, encoding: "utf8" });
    expect(run.status, run.stderr).to.equal(0);
    expect(run.stdout).to.equal(committed);
    const parsed = JSON.parse(committed);
    expect(parsed.grade.id).to.equal(r.grade.id);
    expect(parsed.pin.commit).to.equal(erc8506.PIN.commit);
    // the manual path's Grade differs only where the policy says how quality is shown
    const manual = erc8506.recordsOf({ spec, rule, counter: measure.standInCounter, execution, settlement: "demander-acceptance" });
    expect(manual.units.map((u) => u.id)).to.deep.equal(r.units.map((u) => u.id));
    expect(manual.grade.id).to.not.equal(r.grade.id);
    expect(manual.grade.record.verificationPolicy.quality.evidence).to.equal("counterparty-signed");
  });

  it("refuses what the schemas refuse: a Unit of text inference without a counter, a precision that is no decimal, a Grade without a verification policy, a requirement without its scope; and the Receipt members have the format of the standard (L99)", () => {
    const spec = task.loadSpec();
    const rule = measure.loadRule();
    const unit = erc8506.usageUnit(rule, measure.standInCounter);
    const without = { ...unit }; delete without.counterRef;
    expect(erc8506.validate("unit", without).violations).to.deep.equal(["the object: counterRef is missing (then) (allOf[1])"]);
    expect(erc8506.validate("unit", { ...unit, precision: "1.0.0" }).violations[0]).to.include("precision");
    expect(erc8506.validate("unit", { ...unit, rounding: "nearest" }).violations[0]).to.include("rounding");
    const grade = erc8506.grade({ unitId: erc8506.recordId(unit), spec, rule, execution: { kind: "stand-in", identity: {}, config: "undeclared" }, settlement: "commit-reveal-verifier" });
    const noPolicy = { ...grade }; delete noPolicy.verificationPolicy;
    expect(erc8506.validate("grade", noPolicy).violations).to.deep.equal(["the object: verificationPolicy is missing"]);
    const noScope = { ...grade, requirements: [{ id: "C1", statement: "s", compensable: false }] };
    expect(erc8506.validate("grade", noScope).violations).to.deep.equal(["requirements[0]: scope is missing"]);
    expect(erc8506.validate("grade", { ...grade, unit: "not-a-hash" }).violations[0]).to.include("unit");
    // the vocabularies taken from the Source record are the pinned schema's words
    const source = erc8506.schemaOf("source");
    for (const origin of erc8506.SOURCE_ORIGINS) expect(source.properties.issuanceBases.items.properties.origin.description).to.include(origin);
    expect(jsonschema.violations(source.properties.fulfillers, "undisclosed")).to.deep.equal([]);
    expect(jsonschema.violations(source.properties.fulfillers, ["eip155:1:0x0000000000000000000000000000000000000001"])).to.deep.equal([]);
    expect(jsonschema.violations(source.properties.fulfillers, "somebody")[0]).to.include("oneOf");
    // the two Receipt members from an envelope of the rehearsal's shape
    const receipt = erc8506.schemaOf("receipt");
    const env = {
      envelopeHash: "0x" + "ab".repeat(32), supply: { form: "stand-in" }, delivery: { outcome: "completed" },
      work: { worker: "0x0000000000000000000000000000000000000ab1", tender: { contract: "0x0000000000000000000000000000000000000ab2", tokenId: "7", submissionId: "1" } },
      usage: { input_tokens: { count: 780 }, cached_input_tokens: null, generated_tokens: null, canonical_delivery_tokens: { count: 61 } },
    };
    const m = erc8506.receiptMembers(env, { chainId: 85422, verified: "0xtx" });
    expect(m.claim).to.deep.equal({ by: "eip155:85422:0x0000000000000000000000000000000000000AB1", usage: ["780", "0", "0"], outcome: "completed", executionObject: "undisclosed" });
    expect(jsonschema.violations(receipt.properties.claim, m.claim)).to.deep.equal([]);
    expect(jsonschema.violations(receipt.properties.evidence, m.evidence)).to.deep.equal([]);
    expect(m.evidence.map((e) => e.proposition)).to.deep.equal(erc8506.PROPOSITIONS);
    expect(m.evidence.find((e) => e.proposition === "metering").doesNotShow).to.equal("any model's token count");
    // and they are members only: a Receipt record needs request, acceptance and effect, which the increment does not have
    expect(erc8506.validate("receipt", { aito: "1", kind: "receipt", ...m }).violations).to.deep.equal(["the object: request is missing", "the object: acceptance is missing", "the object: effect is missing"]);
  });
});

describe("The acceptance set for a public round (release 0.3.1, L100)", () => {
  it("makes a set whose references pass the checks against their own documents, written outside the repository with mode 0600 and never over a file (L100)", () => {
    const os = require("os");
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "acc-set-"));
    const out = path.join(dir, "set.json");
    try {
      const run = (args) => spawnSync(process.execPath, [path.join(root, "scripts/make-acceptance-set.js"), ...args], { cwd: root, encoding: "utf8" });
      const ok = run(["--count", "4", "--name", "t", "--out", out]);
      expect(ok.status, ok.stderr).to.equal(0);
      expect(fs.statSync(out).mode & 0o777).to.equal(0o600);
      expect(ok.stdout).to.not.match(/0x[0-9a-f]{64}"/); // no salt printed
      const spec = task.loadSpec();
      const set = task.loadFixtureSet(out, spec);
      expect(set.fixtures).to.have.length(4);
      expect(set.kind).to.equal("acceptance");
      const { evaluate } = require("../client/lib/inference/evaluate");
      for (const f of set.fixtures) expect(evaluate(spec, { delivered: JSON.stringify(f.reference), document: f.document, reference: f.reference }).verdict).to.equal("accepted");
      expect(new Set(set.fixtures.map((f) => f.salt)).size).to.equal(4);
      expect(run(["--count", "1", "--name", "t", "--out", out]).status).to.equal(1); // never over a file
      const inside = run(["--count", "1", "--name", "t", "--out", path.join(root, "set.json")]);
      expect(inside.status).to.equal(1);
      expect(inside.stderr).to.include("inside the repository");
      expect(fs.existsSync(path.join(root, "set.json"))).to.equal(false);
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  });
});
