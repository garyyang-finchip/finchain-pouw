// Disclosure of the provider (release 0.4.0, docs/decisions.md 41.3): a provider configuration
// may withhold its provider's name, its endpoint's host and its model from the records meant for
// publication. The public record then says "withheld" and carries a commitment; the named record
// stays on the host. A configuration that says nothing writes what every earlier release wrote.
"use strict";

const fs = require("fs");
const os = require("os");
const path = require("path");
const http = require("http");
const crypto = require("crypto");
const { execFile } = require("child_process");
const { expect } = require("chai");
const provider = require("../client/lib/inference/provider");

const root = path.join(__dirname, "..");
const PUBLISHED_SET = path.join(root, "evidence", "p1", "inference", "published-set.json");
const SALT = `0x${"5a".repeat(32)}`;

const base = (endpoint) => ({
  schema: "finchain-pouw.provider/1", name: "acme-models", kind: "chat-completions", endpoint, model: "acme-extract-7",
  apiKeyEnv: "PQ_TEST_MODEL_KEY",
});

/// A local endpoint of the chat-completions shape that answers every request with `answer`.
async function endpoint(answer) {
  const server = http.createServer((req, res) => {
    let body = "";
    req.on("data", (d) => { body += d; });
    req.on("end", () => {
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify({ model: `${JSON.parse(body).model}-2026-11`, choices: [{ message: { content: answer }, finish_reason: "stop" }],
        usage: { prompt_tokens: 812, completion_tokens: 40 } }));
    });
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  return { url: `http://127.0.0.1:${server.address().port}/v1`, close: () => new Promise((r) => server.close(r)) };
}

const run = (args, env) => new Promise((resolve) => {
  execFile(process.execPath, [path.join(root, "scripts", "model-answer.js"), ...args], { env: { ...process.env, ...env }, cwd: root },
    (error, stdout, stderr) => resolve({ code: error ? error.code : 0, stdout, stderr }));
});

describe("Disclosure of the provider", () => {
  it("checks the setting: public by default, withheld only with a salt of 32 bytes, nothing to withhold for a stand-in", () => {
    const cfg = base("https://api.acme.example/v1");
    expect(provider.check(cfg).disclosure).to.equal(undefined);
    expect(() => provider.check({ ...cfg, disclosure: "withheld" })).to.throw(/commitmentSalt/);
    expect(() => provider.check({ ...cfg, disclosure: "withheld", commitmentSalt: "0x1234" })).to.throw(/commitmentSalt/);
    expect(() => provider.check({ ...cfg, disclosure: "secret", commitmentSalt: SALT })).to.throw(/disclosure is one of/);
    expect(() => provider.check({ ...cfg, commitmentSalt: SALT })).to.throw(/goes with disclosure withheld/);
    expect(() => provider.check({ schema: cfg.schema, name: "s", kind: "stand-in", disclosure: "withheld", commitmentSalt: SALT })).to.throw(/nothing to withhold/);
    expect(provider.check({ ...cfg, disclosure: "withheld", commitmentSalt: SALT }).disclosure).to.equal("withheld");
  });

  it("commits to the name, the endpoint's host and the model with the salt, recomputable from the opening alone", () => {
    const cfg = { ...base("https://api.acme.example/v1/"), disclosure: "withheld", commitmentSalt: SALT };
    const opening = provider.opening(cfg);
    expect(opening).to.deep.equal({ schema: "finchain-pouw.provider-commitment/1", name: "acme-models", endpointHost: "api.acme.example", model: "acme-extract-7", salt: SALT });
    // RFC 8785 of this object is its members sorted by name, without white space
    const text = `{"endpointHost":"api.acme.example","model":"acme-extract-7","name":"acme-models","salt":"${SALT}","schema":"finchain-pouw.provider-commitment/1"}`;
    const commitment = `0x${crypto.createHash("sha256").update(text).digest("hex")}`;
    const view = provider.publicView(cfg, "acme-extract-7-2026-11");
    expect(view).to.deep.equal({ disclosure: "withheld", name: "withheld", endpointHost: "withheld", model: "withheld", reportedModel: "withheld", commitment });
    // another salt, another commitment: the commitment cannot be found by trying names and models
    expect(provider.publicView({ ...cfg, commitmentSalt: `0x${"a5".repeat(32)}` }).commitment).to.not.equal(commitment);
    // a public configuration names everything, as before
    expect(provider.publicView(base("https://api.acme.example/v1"), "r")).to.deep.equal({ disclosure: "public", name: "acme-models", endpointHost: "api.acme.example", model: "acme-extract-7", reportedModel: "r" });
    expect(() => provider.opening(base("https://api.acme.example/v1"))).to.throw(/withholds nothing/);
  });

  it("writes a supply file that names nothing it withholds, and keeps the named supply and the opening on the host", async () => {
    const fixture = JSON.parse(fs.readFileSync(PUBLISHED_SET, "utf8")).fixtures[0].id;
    const server = await endpoint('{"not":"an answer"}');
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "disclosure-"));
    try {
      const write = (name, cfg) => { const f = path.join(dir, name); fs.writeFileSync(f, JSON.stringify(cfg)); return f; };
      const env = { PQ_TEST_MODEL_KEY: "test-key-not-a-secret" };
      const pub = await run(["--provider", write("public.json", base(server.url)), "--published-set", PUBLISHED_SET, "--fixture", fixture, "--out-dir", path.join(dir, "public")], env);
      const hid = await run(["--provider", write("withheld.json", { ...base(server.url), disclosure: "withheld", commitmentSalt: SALT }),
        "--published-set", PUBLISHED_SET, "--fixture", fixture, "--out-dir", path.join(dir, "withheld")], env);
      // the answer is no answer to the task: written, exit status 2, both times
      expect([pub.code, hid.code], `${pub.stderr}${hid.stderr}`).to.deep.equal([2, 2]);
      const read = (rel) => JSON.parse(fs.readFileSync(path.join(dir, rel), "utf8"));
      const publicSupply = read(`public/supply-${fixture}.json`);
      const withheldSupply = read(`withheld/supply-${fixture}.json`);
      const host = new URL(server.url).host;

      // public: as every earlier release wrote it
      expect(publicSupply.supply.provider).to.deep.equal({ class: "hosted-model-service", name: "acme-models", endpointHost: host });
      expect(publicSupply.model).to.deep.equal({ requested: "acme-extract-7", reported: "acme-extract-7-2026-11" });
      expect(fs.existsSync(path.join(dir, "public", "private"))).to.equal(false);

      // withheld: no name, host or model anywhere in the public file, the class stated, the commitment carried
      const text = JSON.stringify(withheldSupply);
      for (const secret of ["acme-models", "acme-extract-7", host, "127.0.0.1"]) expect(text.includes(secret), secret).to.equal(false);
      const commitment = provider.publicView({ ...base(server.url), disclosure: "withheld", commitmentSalt: SALT }).commitment;
      expect(withheldSupply.supply.provider).to.deep.equal({ class: "hosted-model-service", name: "withheld", endpointHost: "withheld", disclosure: "withheld", commitment });
      expect(withheldSupply.model).to.deep.equal({ requested: "withheld", reported: "withheld" });
      expect(withheldSupply.serving.endpointHost).to.equal("withheld");
      expect(withheldSupply.supply.facts.map((f) => f.what)).to.deep.equal(["the model requested: withheld", "the model the provider's reply names: withheld", "the provider's finish reason: stop"]);
      // the measured facts are the same either way
      for (const k of ["generatedTokens", "reportedInputTokens", "funding", "availability"]) {
        expect(JSON.stringify(withheldSupply[k]).replaceAll("withheld", "acme-models")).to.equal(JSON.stringify(publicSupply[k]));
      }
      // on the host: the supply as a public configuration would have written it, and the opening
      const privateFile = path.join(dir, "withheld", "private", `supply-${fixture}.json`);
      expect(fs.statSync(privateFile).mode & 0o777).to.equal(0o600);
      const named = JSON.parse(fs.readFileSync(privateFile, "utf8"));
      const { opening, ...rest } = named;
      expect(rest.supply).to.deep.equal(publicSupply.supply);
      expect(rest.model).to.deep.equal(publicSupply.model);
      expect(provider.commitmentOf(opening)).to.equal(commitment);
      expect(hid.stdout).to.include("the provider (withheld) answered");
      expect(hid.stdout.includes("acme-models")).to.equal(false);
      // the API key is in no file written
      for (const f of [`public/supply-${fixture}.json`, `withheld/supply-${fixture}.json`, `withheld/private/supply-${fixture}.json`]) {
        expect(fs.readFileSync(path.join(dir, f), "utf8").includes("test-key-not-a-secret")).to.equal(false);
      }
    } finally {
      await server.close();
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
