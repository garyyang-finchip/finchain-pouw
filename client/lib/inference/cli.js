// The `pouw inference` steps (release 0.2.9, P101): each one call of chain.js with what the command
// line gave, and a record of the run. The record of a commit holds the worker's salt and the
// envelope: it is the worker's to keep, and the reveal is made from it.
"use strict";

const fs = require("fs");
const path = require("path");
const { ethers } = require("ethers");
const crypto = require("crypto");
const g = require("../genesis");
const { sealed } = require("../canonical");
const { CLIENT } = require("../report");
const task = require("./task");
const chain = require("./chain");
const envelope = require("./envelope");
const measure = require("./measure");
const { evaluate } = require("./evaluate");
const commit = require("./commit");
const v2 = require("../ledger2");
const taskUri = require("./task-uri");

const UNIT_NAME = ["none", "whole", "not-a-member", "part", "wrong-issuer"];

const RUN_SCHEMA = "finchain-pouw.inference-run/1";
const READ_SCHEMA = "finchain-pouw.inference-read/1";
const TASK_SCHEMA = "finchain-pouw.inference-task/1";
const endpointHost = (rpc) => { try { return new URL(rpc).host; } catch { return "unknown"; } };
const whole = (v, what) => { if (!/^\d+$/.test(v ?? "")) throw new Error(`${what} is a whole number`); return BigInt(v); };
const eth = (v, name) => { if (!/^\d+(\.\d+)?$/.test(v ?? "")) throw new Error(`--${name} is an amount in ETH, such as 0.002`); return ethers.parseEther(v); };
const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));
// a file is named in a record by its name and its SHA-256, never by where it lay on the machine that ran
const fileRef = (file) => ({ name: path.basename(file), sha256: crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex") });

function record(ctx, rpc, host, body) {
  const d = ctx.deployment ?? {};
  return sealed(g.jsonable({
    schema: RUN_SCHEMA, environment: d.environment ?? "unspecified", labels: d.labels ?? [], deployment: d.name ?? "unnamed",
    chainId: ctx.chainId, ledger: ctx.address, endpointHost: endpointHost(rpc), recordedAt: new Date().toISOString(), client: CLIENT, ...(host ? { host } : {}),
    profile: chain.PROFILE, ...body,
    reading: [
      "This run sent the transactions listed. The order of the path - commit before the commit deadline, reveal after it and before the reveal deadline, the reference after the reveal deadline - is enforced by the verifier, not by this client.",
      "The answer committed to came from whatever the worker ran; this client did not produce it, and the envelope states what did. A stand-in's delivery is evidence of the path and of nothing a model did.",
      "Whoever holds the sending key started this run; the record does not say which program decided to do so.",
    ],
  }));
}

const txLine = (t) => `${t.step}: tx ${t.txHash} in block ${t.block}, gas ${t.gasUsed}`;

async function run(step, opts, { ctx, signer, rpc, host, need }) {
  const inf = chain.contractsOf(ctx);
  const spec = task.loadSpec();
  if (step === "demand") {
    const set = task.loadFixtureSet(need(opts.set, "--set"), spec);
    if (set.kind !== "acceptance") throw new Error("--set is the demander's acceptance set (kind acceptance), with the references and the salts");
    // --publish data | <https base URL>: the tender's URI carries the task payload (task-uri.js)
    let publish = null;
    if (opts.publish !== undefined) {
      const pub = String(opts.publish);
      publish = pub === "data" ? { mode: "data" } : { mode: "https", base: pub };
      if (opts["data-cap"] !== undefined) publish.cap = Number(whole(opts["data-cap"], "--data-cap"));
      if (opts["set-url"] !== undefined) publish.setUrl = String(opts["set-url"]);
      if (opts["published-set"] !== undefined) publish.setSha256 = fileRef(opts["published-set"]).sha256;
    } else if (opts["publish-out"] !== undefined) throw new Error("--publish-out writes the payload --publish builds: give --publish data, or --publish <https base URL>");
    const r = await chain.demand(ctx, signer, {
      verifier: inf.verifier, tender: inf.tender, set, fixtureId: need(opts.fixture, "--fixture"), bounty: eth(need(opts["bounty-eth"], "--bounty-eth"), "bounty-eth"),
      commitAfter: Number(whole(need(opts["commit-after"], "--commit-after"), "--commit-after")), revealAfter: Number(whole(need(opts["reveal-after"], "--reveal-after"), "--reveal-after")),
      completions: opts.completions === undefined ? 1 : Number(whole(opts.completions, "--completions")),
      judgmentWindow: opts["judgment-window"] === undefined ? null : Number(whole(opts["judgment-window"], "--judgment-window")), taskURI: opts["task-uri"] ?? null, publish,
    });
    if (opts["publish-out"] !== undefined && r.payload) fs.writeFileSync(opts["publish-out"], taskUri.canonical(r.payload).text + "\n", { flag: "wx" });
    const where = r.taskURIKind === "data" ? `the task payload is in the tender's URI (${r.taskURI.length} bytes)` : r.taskURIKind === "https" ? `the task payload is to be served at ${r.taskURI}${opts["publish-out"] !== undefined ? ` (written to ${opts["publish-out"]})` : ""}` : `task URI ${r.taskURI} (a label; the task document travels by hand)`;
    return {
      record: record(ctx, rpc, host, { command: "inference-demand", ...r, set: { ...fileRef(opts.set), name: set.name, root: set.root } }),
      text: `demanded: tender ${r.tokenId} of fixture ${r.fixtureId} (content key ${r.contentKey}), commit by ${r.commitDeadline}, reveal by ${r.revealDeadline}, bounty ${ethers.formatEther(r.bounty)} ETH, ${r.completions} commitment(s) at once (escrow ${ethers.formatEther(r.escrow)} ETH)\n  ${where}\n  ${r.transactions.map(txLine).join("\n  ")}`,
    };
  }
  if (step === "task") {
    // what a worker elsewhere reads of a tender: its payload, checked against the chain (M6, P168)
    const tokenId = whole(need(opts._[2], "tokenId"), "tokenId");
    const pin = ctx.pin;
    const r = await chain.readTask(ctx, { ...inf, tokenId, at: pin.number, fetchImpl: opts["no-fetch"] ? null : undefined });
    await g.recheck(ctx.provider, pin);
    const d = ctx.deployment ?? {};
    const rec = g.withHashes(g.jsonable({
      schema: TASK_SCHEMA, environment: d.environment ?? "unspecified", labels: d.labels ?? [], deployment: d.name ?? "unnamed", chainId: ctx.chainId, ledger: ctx.address,
      snapshot: g.snapshotOf(pin), snapshotTag: pin.tag, snapshotFinality: pin.finality, observedAt: pin.observedAt, endpointHost: endpointHost(rpc), recordedAt: new Date().toISOString(), client: CLIENT, profile: chain.PROFILE, ...r,
    }));
    const ok = r.payload !== null && r.findings.length === 0 && r.verifierIsAuthority;
    const text = [
      `tender ${tokenId} at block ${pin.number}: ${ok ? "a task a worker may act on" : "not a task a worker may act on"}`,
      `  URI: ${r.taskURIKind} (${r.taskURI.length} bytes); task hash ${r.taskHash}; root ${r.unitSetRoot}; commit by ${r.commitDeadline}, reveal by ${r.revealDeadline}; bounty ${ethers.formatEther(r.bounty)} ETH`,
      `  acceptance authority ${r.acceptanceAuthority}${r.verifierIsAuthority ? " (the profile's verifier)" : " (NOT the profile's verifier)"}`,
      r.payload ? `  payload: fixture ${r.payload.fixture.id}, content key ${r.payload.fixture.contentKey}, request id ${r.payload.taskDocument.requestId}, document ${Buffer.byteLength(r.payload.fixture.document, "utf8")} bytes, proof of ${r.payload.fixture.proof.siblings.length} sibling(s)` : "  payload: none",
      ...r.findings.map((f) => `  finding: ${f.what}: expected ${f.expected}, found ${f.found}`),
    ].join("\n");
    return { record: rec, text, code: ok ? 0 : 2 };
  }
  if (step === "commit") {
    const tokenId = whole(need(opts._[2], "tokenId"), "tokenId");
    const published = chain.loadPublishedSet(need(opts["published-set"], "--published-set"), spec);
    const fixture = published.fixtures.find((f) => f.id === need(opts.fixture, "--fixture"));
    if (!fixture) throw new Error(`no fixture ${opts.fixture} in the published set`);
    const delivered = fs.readFileSync(need(opts["answer-file"], "--answer-file"), "utf8");
    let answer;
    try { answer = JSON.parse(delivered); } catch { throw new Error("the answer file is not one JSON object - C1 would reject it, and a commitment is made to an object: nothing committed"); }
    if (answer === null || typeof answer !== "object" || Array.isArray(answer)) throw new Error("the answer file is not one JSON object - C1 would reject it: nothing committed");
    const supply = opts.supply !== undefined ? readJson(opts.supply) : null;
    if (!supply && !opts["stand-in"]) throw new Error("say what produced the answer: --stand-in for a deterministic stand-in (no model ran), or --supply <file> with the envelope's supply, funding and payment");
    if (supply && opts["stand-in"]) throw new Error("--stand-in and --supply say two things about what produced the answer: give one");
    if (supply && supply.schema !== "finchain-pouw.supply/1") throw new Error(`--supply: schema is ${supply.schema}, expected finchain-pouw.supply/1 (scripts/model-answer.js writes it)`);
    if (supply?.counter !== undefined) throw new Error("--supply names a counter: the public counter is one this client carries, not one a file can name");
    if (supply?.requestId !== undefined) throw new Error("--supply names a request id: the request id is the demander's, read from the task document given with --task");
    // the request id the envelope names is the one the tender binds through its task document (0.3.4)
    const taskDoc = await chain.boundTaskDocument(inf.tender, tokenId, readJson(need(opts.task, "--task")), { contentKey: fixture.contentKey });
    const rule = measure.loadRule();
    const requestedAt = new Date().toISOString();
    const evaluation = evaluate(spec, { delivered, document: fixture.document, reference: null });
    const input = measure.inputSerialization(spec, fixture.document);
    const counter = measure.standInCounter;
    const usage = measure.usage(rule, counter, { inputText: input.text, canonicalText: evaluation.canonical, generatedTokens: supply?.generatedTokens ?? null, cachedInputTokens: supply?.cachedInputTokens ?? null });
    const demander = await inf.tender.ownerOf(tokenId);
    const bounty = String((await inf.tender.tenderTermsOf(tokenId)).rewardPerCompletion);
    const salt = commit.newSalt();
    // everything after the transaction is built once before it, with the next submission id, so that
    // nothing found wrong afterwards can leave a commitment whose salt was never kept
    const envelopeFor = (submissionId) => envelope.build({
      chainId: ctx.chainId, ledger: ctx.address, rule, spec, requestId: taskDoc.requestId, input,
      tender: { contract: inf.tender.target, tokenId, submissionId }, worker: signer.address, demander,
      operators: { worker: opts.operator === undefined ? null : Number(opts.operator), demander: opts["demander-operator"] === undefined ? null : Number(opts["demander-operator"]) },
      document: fixture.document, model: supply?.model ?? null, tokenizer: supply?.tokenizer ?? null, serving: supply?.serving ?? null,
      supply: supply?.supply ?? { form: "stand-in", provider: { class: "none" }, facts: [{ what: "a deterministic stand-in produced the output; no model ran", status: "declared" }] },
      usage, delivered, evaluation, requestedAt, deliveredAt: new Date().toISOString(),
      settlementPath: chain.SETTLEMENT_PATH, funding: supply?.funding ?? { modelServiceFundedBy: "nobody: a stand-in", route: "none" },
      payment: supply?.payment ?? { bounty: { asset: "native", amount: bounty, payer: demander, recipient: signer.address, state: "unpaid" }, modelCost: supply?.cost ?? null, gas: null },
      availability: supply?.availability ?? { access: "public", kept: { where: "the worker's record", until: "unspecified" } },
    });
    const recordFor = (cm, env) => record(ctx, rpc, host, { command: "inference-commit", tokenId, submissionId: cm.submissionId, worker: cm.worker, contentKey: cm.contentKey, fixtureId: fixture.id, requestId: taskDoc.requestId, task: fileRef(opts.task), commitment: cm.commitment, salt: cm.salt, answerHash: cm.answerHash, canonicalAnswer: commit.canonicalBytes(answer).text, envelope: env, publishedSet: { ...fileRef(opts["published-set"]), root: published.root }, transactions: [cm.transaction] });
    const nextId = (await inf.tender.submissionCountOf(tokenId)) + 1n;
    recordFor({ submissionId: nextId, worker: signer.address, contentKey: fixture.contentKey, commitment: ethers.ZeroHash, salt, answerHash: ethers.ZeroHash, transaction: {} }, envelopeFor(nextId));
    const cm = await chain.commitAnswer(ctx, signer, { tender: inf.tender, tokenId, contentKey: fixture.contentKey, answer, salt });
    let env;
    try { env = envelopeFor(cm.submissionId); } catch (e) {
      throw new Error(`committed (tx ${cm.transaction.txHash}, submission ${cm.submissionId}) but the envelope could not be built: ${e.message}. Keep for the reveal: salt ${cm.salt}, answer hash ${cm.answerHash}`);
    }
    if (opts["envelope-out"] !== undefined) {
      fs.writeFileSync(opts["envelope-out"], JSON.stringify(g.jsonable(env), null, 2) + "\n", { flag: "wx" });
    }
    return {
      record: recordFor(cm, env),
      text: `committed: tender ${tokenId} submission ${cm.submissionId}, commitment ${cm.commitment}, envelope ${env.envelopeHash}\n  keep this record: the reveal needs its salt and its envelope${opts["envelope-out"] !== undefined ? `; the envelope alone is in ${opts["envelope-out"]}` : ""}\n  ${txLine(cm.transaction)}`,
    };
  }
  if (step === "reveal") {
    const from = readJson(need(opts.from, "--from"));
    if (from.schema !== RUN_SCHEMA || from.command !== "inference-commit") throw new Error("--from is the record of pouw inference commit");
    const published = chain.loadPublishedSet(need(opts["published-set"], "--published-set (the record names the set by name and SHA-256, not by a path)"), spec);
    const have = crypto.createHash("sha256").update(fs.readFileSync(opts["published-set"])).digest("hex");
    if (have !== from.publishedSet.sha256) throw new Error(`--published-set is not the set the commit was made from (SHA-256 ${have}, the record's ${from.publishedSet.sha256})`);
    const r = await chain.reveal(ctx, signer, { verifier: inf.verifier, tender: inf.tender, set: published, tokenId: BigInt(from.tokenId), submissionId: BigInt(from.submissionId), contentKey: from.contentKey, answer: JSON.parse(from.canonicalAnswer), salt: from.salt, envelopeHash: from.envelope.envelopeHash });
    return { record: record(ctx, rpc, host, { command: "inference-reveal", ...r, transactions: [r.transaction] }), text: `revealed: tender ${r.tokenId} submission ${r.submissionId}, answer ${r.answerHash}, envelope ${r.envelopeHash}\n  ${txLine(r.transaction)}` };
  }
  if (step === "decide") {
    const tokenId = whole(need(opts._[2], "tokenId"), "tokenId"); const submissionId = whole(need(opts._[3], "submissionId"), "submissionId");
    const set = task.loadFixtureSet(need(opts.set, "--set"), spec);
    const fixture = set.fixtures.find((f) => f.id === need(opts.fixture, "--fixture"));
    if (!fixture || fixture.reference === undefined || !fixture.salt) throw new Error(`--set must hold the fixture ${opts.fixture} with its reference and its salt`);
    const r = await chain.decide(ctx, signer, { verifier: inf.verifier, tender: inf.tender, tokenId, submissionId, reference: fixture.reference, salt: fixture.salt });
    return { record: record(ctx, rpc, host, { command: "inference-decide", ...r, fixtureId: fixture.id, transactions: [r.transaction] }), text: `${r.outcome}${r.reason ? ` (${r.reason})` : ""}: tender ${tokenId} submission ${submissionId}\n  ${txLine(r.transaction)}` };
  }
  if (step === "confirm") {
    const tokenId = whole(need(opts._[2], "tokenId"), "tokenId"); const submissionId = whole(need(opts._[3], "submissionId"), "submissionId");
    const published = chain.loadPublishedSet(need(opts["published-set"], "--published-set"), spec);
    if ((opts.envelope === undefined) === (opts["envelope-url"] === undefined)) throw new Error("the worker's envelope: --envelope <file>, or --envelope-url <https URL> where the worker serves it (M6)");
    const env = opts.envelope !== undefined ? readJson(opts.envelope) : await envelope.fetchEnvelope(opts["envelope-url"]);
    const findings = envelope.checkEnvelope(env);
    if (findings.length > 0) throw new Error(`the envelope does not agree with itself: ${findings.map((f) => `${f.what} expected ${f.expected}, found ${f.found}`).join("; ")}`);
    // the envelope confirmed is the one the worker revealed: its hash is on chain
    const rev = await inf.verifier.revealOf(inf.tender.target, tokenId, submissionId);
    if (rev.revealedAt === 0n) throw new Error(`tender ${tokenId} submission ${submissionId} is not revealed: nothing to confirm`);
    if (rev.envelopeHash !== env.envelopeHash) throw new Error(`the envelope's hash ${env.envelopeHash} is not the one revealed on chain, ${rev.envelopeHash}: not the worker's envelope of this delivery`);
    if (String(env.work?.tender?.tokenId) !== String(tokenId) || String(env.work?.tender?.submissionId) !== String(submissionId)) throw new Error("the envelope names another tender or submission");
    const issuers = ctx.manifest?.profiles?.[chain.PROFILE]?.issuers;
    if (!Array.isArray(issuers)) throw new Error("the manifest names no issuers of the g1.inference profile version");
    const r = await chain.confirm(ctx, signer, { module: inf.module, set: published, issuers: require("./commit").issuerSet(issuers), tokenId, submissionId, contentKey: env.work.contentKey, envelopeHash: env.envelopeHash });
    return {
      record: record(ctx, rpc, host, { command: "inference-confirm", ...r, transactions: [r.transaction] }),
      text: `confirmed: tender ${tokenId} submission ${submissionId}, receipt ${r.receiptId}, ${v2.INELIGIBLE_NAME[r.ineligible] ?? r.ineligible}, unit ${UNIT_NAME[r.unit] ?? r.unit}\n  ${txLine(r.transaction)}`,
    };
  }
  if (step === "recover") {
    const tokenId = whole(need(opts._[2], "tokenId"), "tokenId");
    const r = await chain.recover(ctx, signer, { tender: inf.tender, tokenId });
    const amount = (v) => (v === null || v === undefined ? "none" : `${ethers.formatEther(v)} ETH`);
    const text = r.nothing
      ? `tender ${tokenId}: nothing to recover (${r.nothing}); nothing sent`
      : [`tender ${tokenId}: released ${r.released.length ? r.released.join(", ") : "none"}${r.cancelled ? ", cancelled" : ""}, reclaimed ${amount(r.reclaimed)}${r.reclaimRefused ? ` (reclaim refused: ${r.reclaimRefused})` : ""}; escrow ${amount(r.escrowBefore)} before, ${amount(r.escrowAfter)} after`, ...r.transactions.map((t) => `  ${txLine(t)}`)].join("\n");
    return { record: record(ctx, rpc, host, { command: "inference-recover", ...r }), text, code: r.reclaimRefused ? 2 : 0 };
  }
  // read
  const tokenId = whole(need(opts._[2], "tokenId"), "tokenId"); const submissionId = whole(need(opts._[3], "submissionId"), "submissionId");
  const pin = ctx.pin;
  const r = await chain.readDelivery(ctx, { ...inf, tokenId, submissionId, at: pin.number });
  await g.recheck(ctx.provider, pin);
  const d = ctx.deployment ?? {};
  const rec = g.withHashes(g.jsonable({
    schema: READ_SCHEMA, environment: d.environment ?? "unspecified", labels: d.labels ?? [], deployment: d.name ?? "unnamed", chainId: ctx.chainId, ledger: ctx.address,
    snapshot: g.snapshotOf(pin), snapshotTag: pin.tag, snapshotFinality: pin.finality, observedAt: pin.observedAt, endpointHost: endpointHost(rpc), recordedAt: new Date().toISOString(), client: CLIENT, profile: chain.PROFILE, ...r,
  }));
  const text = [
    `tender ${tokenId} submission ${submissionId} at block ${pin.number}: ${r.outcome.name}${r.outcome.kind === 2 ? (r.reveal ? " (the reference differs from the answer)" : " (never revealed)") : ""}`,
    `  demander ${r.demander}, worker ${r.worker}, commit by ${r.config.commitDeadline}, reveal by ${r.config.revealDeadline}, root ${r.config.unitSetRoot}`,
    `  submission: result hash ${r.submission.resultHash} at ${r.submission.submittedAt}, machine-settled ${r.submission.machineSettled}, status ${["pending", "accepted", "rejected"][r.submission.status]}`,
    r.reveal ? `  reveal: content key ${r.reveal.contentKey}, answer ${r.reveal.answerHash}, envelope ${r.reveal.envelopeHash}, at ${r.reveal.revealedAt} by ${r.reveal.revealer}` : "  reveal: none",
    r.outcome.kind !== 0 ? `  decided at ${r.outcome.decidedAt}, reference ${r.outcome.referenceHash}` : "  not decided",
    r.receipt ? `  receipt ${r.receipt.id}: ${g.VERDICT_NAME[r.receipt.status.verdict] ?? r.receipt.status.verdict}, ${v2.INELIGIBLE_NAME[r.receipt.status.ineligible] ?? r.receipt.status.ineligible}, unit ${UNIT_NAME[r.receipt.receipt.unit] ?? r.receipt.receipt.unit}, GMU ${r.receipt.status.gmuSubsidized}/${r.receipt.status.gmuMeasured} subsidized/measured` : "  no receipt on the ledger",
  ].join("\n");
  return { record: rec, text, code: r.outcome.kind === 0 ? 3 : 0 };
}

module.exports = { RUN_SCHEMA, READ_SCHEMA, TASK_SCHEMA, run };
