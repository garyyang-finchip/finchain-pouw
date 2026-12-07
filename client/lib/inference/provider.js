// An open, provider-neutral way to put a model behind the g1.inference worker (release 0.3.1).
// A provider is a small JSON configuration; the request is the profile's published input (the
// instruction, the output schema, the document), and what comes back is the delivered text with
// the provider's own report of usage, recorded as reported. Nothing here ranks models: the market
// is young and models differ widely, so this is an opening any model can come through, not a
// benchmark. Two kinds: "chat-completions" (the chat-completions request shape that most hosted
// providers and local model servers accept), and "stand-in" (no model; labelled). Another request
// shape is added as a kind of its own, beside these, when a provider needs one.
// API keys are read from the environment variable the configuration names, never from a file
// in the repository, and never written into a record.
//
// Disclosure (release 0.4.0). A configuration says whether the records meant for publication name
// its provider, its endpoint's host and its model: "public", the default and what every earlier
// release wrote, or "withheld". Withheld, each of them reads "withheld" in a public record, which
// carries instead a commitment: the SHA-256 of the canonical form (RFC 8785) of the name, the
// endpoint's host, the model and a salt of 32 bytes that the configuration holds. The configuration
// stays on the host; showing it to someone lets them recompute the commitment, and nobody else
// learns what it hides. What produced the output - a hosted service, an operated model, a stand-in -
// is stated either way.
"use strict";

const crypto = require("crypto");
const { canonicalize } = require("../canonical");
const measure = require("./measure");

const KINDS = ["chat-completions", "stand-in"];
const SCHEMA = "finchain-pouw.provider/1";
const DISCLOSURES = ["public", "withheld"];
const COMMITMENT_SCHEMA = "finchain-pouw.provider-commitment/1";
const WITHHELD = "withheld";

/// Check a provider configuration: { schema, name, kind, endpoint?, model?, apiKeyEnv?,
/// maxOutputTokens?, temperature?, requestExtras?, price? { inputPerMillion, outputPerMillion, currency },
/// disclosure? ("public" or "withheld"), commitmentSalt? (32 bytes of hex, with "withheld") }.
/// `requestExtras` is an object of further request members a provider takes (a field for where its
/// reasoning goes, another name for the output limit); they are sent as given, and may not replace
/// the model, the messages or the stream setting.
const RESERVED = ["model", "messages", "stream"];
function check(config) {
  const problems = [];
  if (config?.schema !== SCHEMA) problems.push(`schema is ${config?.schema}, expected ${SCHEMA}`);
  if (typeof config?.name !== "string" || !config.name) problems.push("name is a non-empty text");
  if (!KINDS.includes(config?.kind)) problems.push(`kind is one of ${KINDS.join(", ")}`);
  if (config?.kind !== "stand-in") {
    if (!/^https?:\/\//.test(config?.endpoint ?? "")) problems.push("endpoint is an http(s) URL");
    if (typeof config?.model !== "string" || !config.model) problems.push("model names the model as the provider knows it");
    if (config?.apiKeyEnv !== undefined && !/^[A-Z_][A-Z0-9_]*$/.test(config.apiKeyEnv)) problems.push("apiKeyEnv is the NAME of an environment variable, not a key");
  }
  if (config?.requestExtras !== undefined) {
    if (config.requestExtras === null || typeof config.requestExtras !== "object" || Array.isArray(config.requestExtras)) problems.push("requestExtras is an object of request members");
    else for (const k of RESERVED) if (k in config.requestExtras) problems.push(`requestExtras may not set ${k}`);
  }
  if (config?.apiKey !== undefined) problems.push("a key is never written in a configuration: name its environment variable in apiKeyEnv");
  if (config?.disclosure !== undefined && !DISCLOSURES.includes(config.disclosure)) problems.push(`disclosure is one of ${DISCLOSURES.join(", ")}`);
  if (config?.disclosure === WITHHELD) {
    if (config.kind === "stand-in") problems.push("a stand-in has nothing to withhold");
    if (!/^0x[0-9a-f]{64}$/.test(config.commitmentSalt ?? "")) problems.push("commitmentSalt is 32 bytes as 0x and 64 lower-case hex digits (node -e \"console.log('0x'+require('crypto').randomBytes(32).toString('hex'))\"), kept with the configuration");
  } else if (config?.commitmentSalt !== undefined) problems.push("commitmentSalt goes with disclosure withheld");
  if (problems.length) throw new Error(`provider ${config?.name ?? "?"}: ${problems.join("; ")}`);
  return config;
}

const keyOf = (config) => {
  if (!config.apiKeyEnv) return null;
  const k = process.env[config.apiKeyEnv];
  if (!k) throw new Error(`provider ${config.name}: the environment variable ${config.apiKeyEnv} is not set`);
  return k;
};

/// Ask the provider for one delivery. Returns { text, usage: { inputTokens, outputTokens,
/// cachedInputTokens } as the provider reports them (null where it reports none), latencyMs,
/// model, standIn }. `standInAnswer` is what the stand-in returns (the caller decides it).
async function infer(config, spec, document, { standInAnswer = null, fetchImpl = globalThis.fetch, timeoutMs = 120000 } = {}) {
  check(config);
  const input = measure.inputSerialization(spec, document);
  const started = Date.now();
  if (config.kind === "stand-in") {
    if (standInAnswer === null) throw new Error("the stand-in returns what its caller gives it; none was given");
    return { text: standInAnswer, finishReason: null, usage: { inputTokens: null, outputTokens: null, cachedInputTokens: null }, latencyMs: 0, model: "stand-in", standIn: true, inputHash: input.hash };
  }
  const key = keyOf(config);
  const signal = AbortSignal.timeout(timeoutMs);
  const res = await fetchImpl(config.endpoint.replace(/\/+$/, "") + "/chat/completions", {
    method: "POST", signal,
    headers: { "content-type": "application/json", ...(key ? { authorization: `Bearer ${key}` } : {}) },
    body: JSON.stringify({ temperature: config.temperature ?? 0, max_tokens: config.maxOutputTokens ?? 1024, ...(config.requestExtras ?? {}), model: config.model, messages: [{ role: "user", content: input.text }] }),
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(`provider ${config.name}: HTTP ${res.status} ${body?.error?.message ?? ""}`.trim());
  const u = body?.usage ?? {};
  return {
    text: body?.choices?.[0]?.message?.content ?? "", finishReason: body?.choices?.[0]?.finish_reason ?? null, latencyMs: Date.now() - started, model: body?.model ?? config.model, standIn: false, inputHash: input.hash,
    usage: { inputTokens: u.prompt_tokens ?? null, outputTokens: u.completion_tokens ?? null, cachedInputTokens: u.prompt_tokens_details?.cached_tokens ?? null },
  };
}

/// The cost of one delivery at the configuration's stated price, or null when either is missing.
function costOf(config, usage) {
  const p = config.price;
  if (!p || usage.inputTokens === null || usage.outputTokens === null) return null;
  // a decimal string: a record carries no fraction as a number (RFC 8785 with integers only)
  const amount = ((usage.inputTokens * p.inputPerMillion + usage.outputTokens * p.outputPerMillion) / 1e6).toFixed(12).replace(/0+$/, "").replace(/\.$/, "");
  return { amount, currency: p.currency ?? "USD", basis: "the configuration's stated price, not an invoice" };
}

const hostOf = (endpoint) => { try { return new URL(endpoint).host; } catch { return "unknown"; } };
const withheld = (config) => check(config).disclosure === WITHHELD;

/// What the commitment of a withheld configuration is over, salt included: the opening a holder of
/// the configuration can show, from which anyone recomputes the commitment.
function opening(config) {
  check(config);
  if (config.disclosure !== WITHHELD) throw new Error(`provider ${config.name}: its configuration withholds nothing`);
  return { schema: COMMITMENT_SCHEMA, name: config.name, endpointHost: hostOf(config.endpoint), model: config.model, salt: config.commitmentSalt };
}

/// The commitment of an opening: 0x and the SHA-256 of its canonical form.
const commitmentOf = (o) => `0x${crypto.createHash("sha256").update(canonicalize(o)).digest("hex")}`;

/// What a public record says of the provider: its name, its endpoint's host and its model - the one
/// it was asked for and the one its reply names - or, withheld, "withheld" for each and the commitment.
function publicView(config, reportedModel = null) {
  if (!withheld(config)) {
    return { disclosure: "public", name: config.name, endpointHost: config.endpoint ? hostOf(config.endpoint) : null, model: config.model ?? null, reportedModel };
  }
  return { disclosure: WITHHELD, name: WITHHELD, endpointHost: WITHHELD, model: WITHHELD, reportedModel: reportedModel === null ? null : WITHHELD, commitment: commitmentOf(opening(config)) };
}

module.exports = { KINDS, SCHEMA, DISCLOSURES, WITHHELD, COMMITMENT_SCHEMA, check, infer, costOf, opening, commitmentOf, publicView };
