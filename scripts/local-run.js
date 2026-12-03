// The rehearsal of round R2 on a development network.
//
//   npm run local-run
//
// What an operator does on a public chain is done here with the same commands, each run as a
// process of its own: scripts/keys.js, scripts/identity-check.js, scripts/deploy.js (from the
// committed builds and the round's own configuration, deployments/finchain-sepolia-r2.config.json),
// client/pouw.js verify, scripts/round.js, client/pouw.js audit. The script itself does only what
// the chain and the world around the protocol do: it starts a development node, puts in place the
// two things an OP Stack chain with agents on it has (the L1Block predeploy, an ERC-8414 contract),
// funds the steward, moves the node's clock, and stands in front of the node as an endpoint whose
// `finalized` block lags the way a rollup's does. The node mines a block at intervals, not one per
// transaction.
//
// Three deployments are made, because three things are accepted separately:
//   1. operator wallets  - two wallets of one operator work two epochs: a controlled self-test,
//                          then a standard epoch. This is round R2a as it is configured.
//   2. contract accounts - two agents whose on-chain identity is a contract account take part as
//                          themselves, through their accounts; their keys alone are somebody else.
//   3. ledger v2         - deployed by scripts/deploy-v2.js from the builds of build/v2, superseding
//                          deployment 1, with the cell guard bound to a stand-in for a FOGA cell, and
//                          checked from the outside against its manifest; then worked with the
//                          client's commands: the cell's audit job through a delegate under a permit
//                          that scripts/sign-permit.js signed with the cell owner's key, a wallet for
//                          itself, and a tender confirmed through the delegate under its owner's
//                          permit; then audited and checked by the commands.
//
// Keys are made by scripts/keys.js in a temporary directory outside the repository and deleted at
// the end. One evidence record is written under evidence/.
//
// What a run shows: that the commands work end to end and that an independent recomputation agrees
// with the ledger. Every party belongs to whoever runs it; it shows nothing about independent
// participation, demand, or an amount of computation.
"use strict";

const { spawn, spawnSync } = require("child_process");
const fs = require("fs");
const http = require("http");
const os = require("os");
const path = require("path");
const { ethers } = require("ethers");
const g = require("../client/lib/genesis");
const a2 = require("../client/lib/audit2");
const m2 = require("../client/lib/manifest2");
const canonical = require("../client/lib/canonical");
const c = require("./lib/common");
const { TENDER_ABI, eventIn, stageTender } = require("./lib/tender");
const { GAS_PRICE_ORACLE } = require("./lib/reading");

const root = c.root;
const NODE_PORT = Number(process.env.POUW_LOCAL_PORT ?? 18545);
const NODE = `http://127.0.0.1:${NODE_PORT}`;
const RPC = `http://127.0.0.1:${NODE_PORT + 1}`; // the endpoint the commands see
const OUT = path.join(root, "out", "local-run");
const BLOCK_MS = Number(process.env.POUW_LOCAL_BLOCK_MS ?? 250); // the development node's block interval
const R2_CONFIG = "deployments/finchain-sepolia-r2.config.json";
const L1_BLOCK = "0x4200000000000000000000000000000000000015";
const versionOf = (name) => require(`${name}/package.json`).version;
const artifact = (rel) => c.readJson(path.join(root, "artifacts", "contracts", rel));

function filesUnder(dir) {
  const out = [];
  for (const entry of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    const rel = `${dir}/${entry.name}`;
    if (entry.isDirectory()) out.push(...filesUnder(rel));
    else out.push(rel);
  }
  return out.sort();
}

/// A command as a process of its own. Never blocks this process: the endpoint lives in it.
function run(script, args, env = {}, onOutput = () => {}) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [path.join(root, script), ...args.map(String)],
      { cwd: root, env: { PATH: process.env.PATH, HOME: os.homedir(), POUW_POLL_MS: "50", ...env } });
    let stdout = ""; let stderr = "";
    child.stdout.on("data", (d) => { stdout += d; onOutput(stdout); });
    child.stderr.on("data", (d) => { stderr += d; });
    child.on("close", (status) => {
      let json = null;
      try { json = JSON.parse(stdout); } catch { json = null; }
      resolve({ status, stdout, stderr: stderr.trim(), json });
    });
  });
}

async function main() {
  // ---------------------------------------------------------------- build, node, endpoint
  const hardhat = require.resolve("hardhat/internal/cli/bootstrap");
  const build = spawnSync(process.execPath, [hardhat, "compile", "--quiet"], { cwd: root, encoding: "utf8" });
  if (build.status !== 0) throw new Error(`compile failed:\n${build.stdout}${build.stderr}`);
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  const KEYS = fs.mkdtempSync(path.join(os.tmpdir(), "pouw-rehearsal-"));
  const nodeLog = fs.openSync(path.join(OUT, "node.log"), "w");
  const node = spawn(process.execPath, [hardhat, "node", "--port", String(NODE_PORT), "--hostname", "127.0.0.1"], { cwd: root, stdio: ["ignore", nodeLog, nodeLog] });

  // The endpoint: everything goes to the node unchanged, except that `finalized` is a block this
  // script chooses - the latest one, or one held back, as on a rollup whose batches settle later.
  let heldAt = null;
  const post = async (body) => (await fetch(NODE, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })).json();
  const settle = (call) => (call && call.method === "eth_getBlockByNumber" && call.params?.[0] === "finalized"
    ? { ...call, params: [heldAt === null ? "latest" : ethers.toQuantity(heldAt), ...call.params.slice(1)] } : call);
  const endpoint = http.createServer((req, res) => {
    let text = "";
    req.on("data", (d) => { text += d; });
    req.on("end", async () => {
      try {
        const body = JSON.parse(text);
        const answer = await post(Array.isArray(body) ? body.map(settle) : settle(body));
        res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(answer));
      } catch (e) { res.writeHead(500).end(String(e.message)); }
    });
  });
  await new Promise((resolve) => endpoint.listen(NODE_PORT + 1, "127.0.0.1", resolve));
  const cleanup = () => {
    try { node.kill("SIGTERM"); } catch { /* already gone */ }
    fs.rmSync(KEYS, { recursive: true, force: true });
  };
  process.on("exit", cleanup);

  for (let i = 0; ; i++) {
    try { if ((await post({ jsonrpc: "2.0", id: 1, method: "eth_chainId", params: [] })).result) break; } catch { /* not listening yet */ }
    if (i > 150 || node.exitCode !== null) throw new Error(`the development node did not start on ${NODE} (see out/local-run/node.log)`);
    await c.sleep(200);
  }
  const provider = new ethers.JsonRpcProvider(NODE, undefined, { cacheTimeout: -1, batchMaxCount: 1 });
  provider.pollingInterval = 50;
  const chainId = Number((await provider.getNetwork()).chainId);
  // blocks come at intervals, as on a public chain, and not one per transaction: a transaction waits
  // in the pool, and a command that read the chain too early, or reused a nonce, would show it here
  await provider.send("evm_setAutomine", [false]);
  await provider.send("evm_setIntervalMining", [BLOCK_MS]);
  const head = async () => provider.getBlock("latest");
  const setTime = async (t) => { await provider.send("evm_setNextBlockTimestamp", [Number(t)]); await provider.send("evm_mine", []); };
  const sent = async (txPromise) => (await txPromise).wait();
  console.log(`development network on ${NODE}, chain ${chainId}; the commands use ${RPC}`);

  const transcript = [];
  const log = (step, detail = {}) => { transcript.push({ step, ...g.jsonable(detail) }); console.log(`  ${step}`); };
  const checks = [];
  const check = (what, ok) => { checks.push({ check: what, ok: Boolean(ok) }); console.log(`  ${ok ? "ok  " : "FAIL"} ${what}`); return Boolean(ok); };
  const must = (r, what) => { if (r.status !== 0) throw new Error(`${what} failed (exit ${r.status}): ${r.stderr || r.stdout}`); return r; };
  const recordOf = (r) => c.readJson(/^record (.+)$/m.exec(r.stdout)[1]);
  // what the operator sees on the terminal, shown under the step that produced it
  const show = (r) => { for (const line of r.stdout.trimEnd().split("\n")) console.log(`      | ${line}`); return r; };
  const P = (v) => ethers.parseUnits(String(v), 18).toString();

  // ---------------------------------------------------------------- the chain as an operator finds it
  // an OP Stack chain has the L1Block predeploy; its values move with the L1 origin
  const [chainOperator] = await provider.listAccounts();
  const mock = artifact("testing/MockL1Block.sol/MockL1Block.json");
  await provider.send("hardhat_setCode", [L1_BLOCK, mock.deployedBytecode]);
  // and the GasPriceOracle predeploy: a stand-in that prices the data of any transaction at 10^12 wei
  await provider.send("hardhat_setCode", [GAS_PRICE_ORACLE, `0x7f${(10n ** 12n).toString(16).padStart(64, "0")}60005260206000f3`]);
  const l1 = new ethers.Contract(L1_BLOCK, mock.abi, chainOperator);
  let l1Number = 9000000n;
  const l1Origin = async () => { l1Number += 600n; await sent(l1.set(l1Number, ethers.id(`l1 block ${l1Number}`))); };
  await l1Origin();
  // and an ERC-8414 contract that was there before this protocol: the standard's reference contract
  const tt = artifact("vendor/erc8414/TaskToken.sol/TaskToken.json");
  const taskTokenDeploy = await new ethers.ContractFactory(tt.abi, tt.bytecode, chainOperator).deploy("Task Tenders", "TASK");
  const taskTokenBlock = (await taskTokenDeploy.deploymentTransaction().wait()).blockNumber;
  const taskToken = new ethers.Contract(await taskTokenDeploy.getAddress(), TENDER_ABI, provider);

  // ---------------------------------------------------------------- keys
  console.log("keys");
  const refusedInside = await run("scripts/keys.js", [path.join(OUT, "keys"), "steward"]);
  check("keys are not made inside the repository's checkout", refusedInside.status === 1 && refusedInside.stderr.includes("inside this repository") && !fs.existsSync(path.join(OUT, "keys")));
  const names = ["steward", "wallet-a", "wallet-b", "agent-x", "agent-y", "delegate"];
  const made = must(await run("scripts/keys.js", [KEYS, ...names, "--json"]), "scripts/keys.js").json;
  const address = Object.fromEntries(made.keys.map((k) => [k.name, k.address]));
  const again = must(await run("scripts/keys.js", [KEYS, ...names, "--json"]), "scripts/keys.js").json;
  check("a key file is its owner's alone, and a second run keeps every key",
    names.every((n) => (fs.statSync(c.keyFileOf(KEYS, n)).mode & 0o777) === 0o600) && again.keys.every((k) => k.key === "kept" && k.address === address[k.name]));
  const keyFile = (name) => c.keyFileOf(KEYS, name);
  // the chain's operator funds the steward, as on a public chain; the agents' keys hold their own gas
  await sent(chainOperator.sendTransaction({ to: address.steward, value: ethers.parseEther("1") }));
  for (const n of ["agent-x", "agent-y"]) await sent(chainOperator.sendTransaction({ to: address[n], value: ethers.parseEther("1") }));
  log("keys made by scripts/keys.js outside the repository; the steward funded by the chain's operator", { addresses: address });

  // ================================================================ 1. operator wallets (round R2a)
  console.log("1. operator wallets");
  const r2 = c.readJson(path.join(root, R2_CONFIG));
  const config = { ...r2, name: "local-run", environment: "local-devnet", chainId, rpc: RPC, logChunk: 40,
    taskToken8414: { address: taskToken.target, deployBlock: taskTokenBlock },
    notes: [`The parameters, profiles, parties and round of ${R2_CONFIG}, on a development network.`] };
  const configPath = path.join(OUT, "config.json");
  c.writeJson(configPath, config);
  const manifestPath = path.join(OUT, "manifest.json");
  const deployArgs = ["--config", configPath, "--keys", KEYS, "--genesis", "+15m", "--out", OUT];

  const nonceBefore = await provider.getTransactionCount(address.steward);
  const planned = show(must(await run("scripts/deploy.js", deployArgs), "scripts/deploy.js (plan)"));
  check("without --yes the deployment is planned and nothing is sent",
    planned.stdout.includes("plan only") && (await provider.getTransactionCount(address.steward)) === nonceBefore && !fs.existsSync(manifestPath));
  const deployed = await run("scripts/deploy.js", [...deployArgs, "--yes"]);
  must(deployed, "scripts/deploy.js");
  console.log(`      | ${deployed.stdout.trimEnd().split("\n").slice(-6).join("\n      | ")}`);
  const manifest = c.readJson(manifestPath);
  const deployment = c.readJson(/record +(\S+)/.exec(deployed.stdout)[1]);
  check("the kernel is deployed from the committed builds and read back as configured",
    deployed.stdout.includes("DEPLOYED:") && deployment.ok === true && deployment.verification.code.every((x) => x.ok) && deployment.verification.policy.every((x) => x.ok));
  const second = await run("scripts/deploy.js", [...deployArgs, "--yes"]);
  check("a second deployment over an existing manifest is refused", second.status === 1 && second.stderr.includes("exists"));
  log("deployed by scripts/deploy.js: policy, seed source, ledger, audit function, adapter; two profiles; two parameter versions; two wallets admitted, declared under one operator, funded",
    { manifest: "out/local-run/manifest.json", ledger: manifest.contracts.GenesisLedger, transactions: deployment.transactions.length, gasUsed: deployment.gasUsed });

  const pouw = (args, key, extra = []) => run("client/pouw.js", [...args, "--manifest", manifestPath, "--json", ...(key ? ["--key-file", keyFile(key)] : []), ...extra]);
  const verified = await pouw(["verify"]);
  check("pouw verify: the code on chain is the committed builds, wired as the manifest says", verified.status === 0 && verified.json?.ok === true);
  const tampered = path.join(OUT, "manifest-tampered.json");
  c.writeJson(tampered, { ...manifest, code: { ...manifest.code, GenesisLedger: { ...manifest.code.GenesisLedger, codeHash: ethers.id("another code") } } });
  const refusedCode = await run("client/pouw.js", ["verify", "--manifest", tampered, "--json"]);
  check("pouw verify differs (exit status 2) when the manifest records another code hash", refusedCode.status === 2 && refusedCode.json?.ok === false);

  const genesis = BigInt(manifest.clock.genesisTime);
  const EPOCH = BigInt(manifest.clock.epochDuration);
  const round = (extra = [], env = {}, onOutput = undefined) => run("scripts/round.js", ["--config", configPath, "--keys", KEYS, "--out", OUT, ...extra], env, onOutput);
  const before = await round();
  check("before genesis the round does nothing and says when to come back (exit status 3)", before.status === 3 && before.stdout.includes("not started"));

  // ---------------------------------------------------------------- epoch 0: controlled self-test
  await setTime(genesis + 5n);
  console.log("epoch 0");
  const rounds = [];
  const r0 = show(must(await round(), "scripts/round.js in epoch 0"));
  rounds.push(recordOf(r0));
  const tendersOf = (rec) => rec.did.filter((s) => s.step === "tender");
  const worksOf = (rec) => rec.did.filter((s) => s.step === "work");
  check("epoch 0 (controlled self-test): a test tender in each direction is settled and confirmed, and both wallets do the audit job",
    rounds[0].mode === "controlled-self-test" && tendersOf(rounds[0]).length === 2 && worksOf(rounds[0]).length === 2
    && tendersOf(rounds[0]).every((t) => t.bridge.relation === "declared-related" && t.bridge.eligibility === "eligible" && t.bridge.gmuSubsidized === "50")
    && worksOf(rounds[0]).every((w) => w.verdict === "accepted" && w.gmuSubsidized === "10" && w.audited === null));
  log("epoch 0: scripts/round.js - two test tenders (mint, fund, deliver, accept, pouw bridge), two audit jobs (pouw work)", { receipts: rounds[0].summary.receipts });
  const r0again = show(must(await round(), "scripts/round.js in epoch 0, again"));
  rounds.push(recordOf(r0again));
  check("run again in the same epoch, the round finds its work on chain and does nothing twice",
    rounds[1].did.length === 0 && rounds[1].found.length === 4 && rounds[1].summary.receipts === "4");

  const t0 = tendersOf(rounds[0])[0]; // owned by wallet-a
  const pushed = await pouw(["bridge", t0.tokenId, t0.submissionId], "wallet-b");
  check("a key that does not own a tender cannot confirm it: refused with NotDemander", pushed.status === 1 && pushed.stderr.includes("NotDemander"));
  const twice = await pouw(["work"], "wallet-a");
  check("a second pouw work for the same instance finds its receipt by the contribution id and sends nothing",
    twice.status === 0 && twice.json?.alreadyRecorded === true && twice.json.txHash === null
    && worksOf(rounds[0]).some((w) => w.worker === address["wallet-a"] && w.receiptId === twice.json.receiptId));
  const early = await pouw(["audit", 0]);
  check("an audit of an epoch that has not ended is refused (exit status 3)", early.status === 3);
  const tooEarly = await pouw(["seal", 0], "wallet-a");
  check("a close record for a running epoch is refused with EpochNotEnded", tooEarly.status === 1 && tooEarly.stderr.includes("EpochNotEnded"));
  fs.chmodSync(keyFile("wallet-b"), 0o644);
  const loose = await pouw(["work"], "wallet-b");
  fs.chmodSync(keyFile("wallet-b"), 0o600);
  check("a key file that others can read is refused before anything is sent", loose.status === 1 && loose.stderr.includes("can be read by others"));

  // ---------------------------------------------------------------- epoch 1: standard
  heldAt = (await head()).number; // the settled block stays inside epoch 0 for now
  await l1Origin();
  await setTime(genesis + EPOCH + 5n);
  console.log("epoch 1");
  const unsettled = await pouw(["audit", 0]);
  check("epoch 0 has ended but is not settled: an audit waits (exit status 3)", unsettled.status === 3 && unsettled.stderr.includes("not settled yet"));
  const r1 = show(await round());
  rounds.push(recordOf(r1));
  check("epoch 1 before epoch 0 is settled: the tenders are done, the audit jobs wait (exit status 3)",
    r1.status === 3 && tendersOf(rounds[2]).length === 2 && worksOf(rounds[2]).length === 0 && rounds[2].waiting.length === 2
    && rounds[2].did.some((s) => s.step === "close" && s.epoch === "0"));
  // the batches settle once the round has been seen waiting for them
  const r1wait = show(must(await round(["--wait"], { POUW_WAIT_MS: "300" }, (text) => { if (text.includes("waiting:")) heldAt = null; }), "scripts/round.js --wait in epoch 1"));
  rounds.push(recordOf(r1wait));
  check("with --wait the round waits for the settled block and then does the audit jobs: each recomputes epoch 0 in full",
    r1wait.stdout.includes("waiting:") && rounds[3].mode === "standard" && worksOf(rounds[3]).length === 2
    && worksOf(rounds[3]).every((w) => w.audited === "0" && w.receiptsAudited === 4 && w.gmuSubsidized === "10") && rounds[3].found.length === 2);
  check("epoch 1 (standard): the tenders between declared-related wallets are measured and not subsidized",
    tendersOf(rounds[2]).every((t) => t.bridge.eligibility === "declared-related-not-subsidized" && t.bridge.gmuMeasured === "50" && t.bridge.gmuSubsidized === "0"));
  log("epoch 1: scripts/round.js, first while epoch 0 was not settled, then with --wait", { receipts: rounds[3].summary.receipts });

  // ---------------------------------------------------------------- after epoch 1: close record, audits
  await l1Origin();
  await setTime(genesis + 2n * EPOCH + 5n);
  console.log("after epoch 1");
  const r2run = show(must(await round(), "scripts/round.js after the round"));
  rounds.push(recordOf(r2run));
  const reader = new ethers.Contract(manifest.contracts.GenesisLedger, g.abi.ledger, provider);
  check("after the round's last epoch the round writes its close record and starts no new work",
    rounds[4].did.length === 1 && rounds[4].did[0].step === "close" && rounds[4].did[0].epoch === "1"
    && (await reader.epochSummary(0)).isSealed && (await reader.epochSummary(1)).isSealed && (await reader.receiptCount()) === 8n);

  const audits = [];
  for (const e of [0, 1]) {
    const a = await pouw(["audit", e]);
    check(`epoch ${e}: the audit - a process with the manifest and the endpoint, no key - agrees with the ledger on every figure`,
      a.status === 0 && a.json?.ok === true && a.json.findings.length === 0);
    if (!a.json) throw new Error(`the audit of epoch ${e} produced no record: ${a.stderr}`);
    let same = a.json.table.length === 2;
    for (const row of a.json.table) same = same && (await reader.allocation(e, row.worker)).toString() === row.allocation;
    check(`epoch ${e}: every row of the audit's table equals the ledger's view`, same);
    // one block for everything: named in the record with its hash and its time, the close record within it
    const snap = a.json.snapshot ?? {};
    check(`epoch ${e}: the audit read one block and names it; the epoch's close record lies within that block`,
      a.json.schema === "finchain-pouw.audit/2" && a.json.snapshotTag === "finalized" && /^0x[0-9a-f]{64}$/.test(snap.hash ?? "") && Number(snap.timestamp) > 0
      && a.json.sealed === true && a.json.closeRecord.present === true && a.json.closeRecord.block <= snap.number
      && !Number.isNaN(Date.parse(a.json.observedAt)));
    // the same block again, by its number: what was found is the same, the report is another, and both hashes recompute
    const again = await pouw(["audit", e], null, ["--tag", snap.number]);
    check(`epoch ${e}: an audit repeated at that block has the same result hash; the hashes of both records are those of their canonical form`,
      again.status === 0 && again.json?.snapshot.hash === snap.hash && again.json.resultHash === a.json.resultHash
      && [a.json, again.json].every((r) => canonical.reportHash(r) === r.reportHash && canonical.resultHash(r) === r.resultHash));
    audits.push(a.json);
  }
  const rowOf = (e, who) => audits[e].table.find((r) => r.worker === address[who]);
  check("epoch 0 is a controlled self-test: budget 1000 as 100 / 900, each wallet 25 + 225 test points - the capped share of either pool - and half the budget unallocated",
    audits[0].mode === "controlled-self-test" && audits[0].pools.g0 === P(100) && audits[0].pools.g1 === P(900)
    && ["wallet-a", "wallet-b"].every((w) => rowOf(0, w).allocation === P(250) && rowOf(0, w).allocationG0 === P(25) && rowOf(0, w).allocationG1 === P(225))
    && audits[0].unallocated === P(500));
  check("epoch 1 is standard: each wallet 25 test points from the audit job; the tenders count 100 GMU measured and none subsidized",
    audits[1].mode === "standard" && ["wallet-a", "wallet-b"].every((w) => rowOf(1, w).allocation === P(25))
    && audits[1].measured.g1 === "100" && audits[1].subsidized.g1 === "0" && audits[1].g1.byRelation["declared-related"] === 2);
  check("the audit adds the table up per declared operator: one operator, two addresses, twice the share an address can have",
    audits[0].operators.length === 1 && audits[0].operators[0].addresses.length === 2 && audits[0].operators[0].allocation === P(500) && audits[0].undeclaredAddresses === 0);
  check("every record carries the deployment's labels", [...audits, verified.json].every((r) => r.labels.join() === config.labels.join()) && rounds.every((r) => r.labels.join() === config.labels.join()));
  let held = 0n;
  for (const a of Object.values(manifest.contracts)) held += await provider.getBalance(a);
  check("no contract of the kernel holds funds; the bounties were paid by the tenders' own vaults", held === 0n);

  console.log("");
  console.log((await run("client/pouw.js", ["status", "--manifest", manifestPath, "--address", address["wallet-a"]])).stdout.trimEnd());
  for (const e of [0, 1]) { console.log(""); console.log((await run("client/pouw.js", ["audit", e, "--manifest", manifestPath])).stdout.trimEnd()); }

  // ================================================================ 2. contract accounts
  console.log("\n2. contract accounts");
  const acct = artifact("testing/TestAccount.sol/TestAccount.json");
  const agents = {};
  for (const n of ["agent-x", "agent-y"]) {
    const key = c.walletOf(KEYS, n, provider);
    const account = await new ethers.ContractFactory(acct.abi, acct.bytecode, chainOperator).deploy(key.address);
    await account.deploymentTransaction().wait();
    const accountAddress = await account.getAddress();
    await sent(chainOperator.sendTransaction({ to: accountAddress, value: ethers.parseEther("0.1") })); // an account holds its own funds
    const act = async (data, value = 0n) => sent(new ethers.Contract(accountAddress, acct.abi, key).execute(taskToken.target, value, data));
    agents[n] = { key, account: accountAddress, act };
  }
  const X = agents["agent-x"]; const Y = agents["agent-y"];
  const REWARD = ethers.parseEther(String(r2.round.rewardEth));
  // one tender the way an agent's own software makes it: every ERC-8414 call is the account's, through execute
  const accountTender = async (label) => {
    const terms = { asset: ethers.ZeroAddress, rewardPerCompletion: REWARD, maxCompletions: 1, submitBy: 0, settleBy: 0, epochLength: 0, maxCompletionsPerEpoch: 0, judgmentWindow: 3600 };
    const minted = await X.act(taskToken.interface.encodeFunctionData("mintTask", [X.account, X.account, X.account, ethers.id(`${label}:description`), ethers.id(`${label}:task`), `urn:finchain-pouw:rehearsal:${label}`, terms]));
    const tokenId = eventIn(minted, taskToken, "Transfer", (a) => a.to === X.account).args.tokenId;
    await X.act(taskToken.interface.encodeFunctionData("fundTask", [tokenId, REWARD]), REWARD);
    const delivered = await Y.act(taskToken.interface.encodeFunctionData("submitFulfillment", [tokenId, ethers.id(`${label}:result`), `urn:finchain-pouw:rehearsal:${label}:result`]));
    const submissionId = eventIn(delivered, taskToken, "FulfillmentSubmitted").args.submissionId;
    await X.act(taskToken.interface.encodeFunctionData("acceptFulfillment", [tokenId, submissionId]));
    return { tokenId: tokenId.toString(), submissionId: submissionId.toString() };
  };
  const old = await accountTender("before-this-deployment"); // a tender that exists before the deployment below

  // the check that comes before a deployment on a chain where agents are contract accounts
  const identitiesPath = path.join(OUT, "identities.json");
  c.writeJson(identitiesPath, { schema: "finchain-pouw.identity-config/1", name: "local-run", chainId, rpc: RPC, taskToken8414: { address: taskToken.target },
    parties: [{ name: "agent-x", account: X.account, wallet: X.key.address }, { name: "agent-y", account: Y.account, wallet: Y.key.address }],
    tenders: [{ tokenId: old.tokenId, submissionId: old.submissionId }] });
  const identities = must(await run("scripts/identity-check.js", ["--config", identitiesPath, "--json"]), "scripts/identity-check.js").json;
  show(await run("scripts/identity-check.js", ["--config", identitiesPath]));
  check("the identity check reads that the agents are contract accounts, that the tender is the account's and that a key alone would not be accepted",
    identities.accountsAreKeys === false && identities.parties.every((p) => p.accountIsContract && p.walletIsOwner)
    && identities.tenders[0].ownerIs === "the account of agent-x" && identities.tenders[0].submissions[0].fulfillerIs === "the account of agent-y"
    && identities.tenders[0].bridge.aKeySendingByItselfIsAccepted === false);
  log("scripts/identity-check.js: accounts, keys and the owner and worker of a tender, read from the chain", { conclusions: identities.conclusions });

  // a deployment of their own: the accounts are the admitted parties
  const OUT2 = path.join(OUT, "accounts");
  const config2 = { ...r2, name: "local-run-accounts", environment: "local-devnet", labels: ["controlled-self-test", "contract-account-integration"], chainId, rpc: RPC, logChunk: 40,
    taskToken8414: { address: taskToken.target, deployBlock: taskTokenBlock }, params: [r2.params[0]],
    parties: [{ name: "the account of agent-x", address: X.account, admitted: true, operator: 1 }, { name: "the account of agent-y", address: Y.account, admitted: true, operator: 1 }],
    notes: ["Two contract accounts of one operator, admitted as themselves. The accounts stand in for agents whose identity on chain is a contract account; they are the test account of contracts/testing."] };
  delete config2.round;
  const config2Path = path.join(OUT2, "config.json");
  c.writeJson(config2Path, config2);
  const deployed2 = must(await run("scripts/deploy.js", ["--config", config2Path, "--keys", KEYS, "--genesis", "+15m", "--out", OUT2, "--yes"]), "scripts/deploy.js (accounts)");
  const manifest2Path = path.join(OUT2, "manifest.json");
  const manifest2 = c.readJson(manifest2Path);
  const deployment2 = c.readJson(/record +(\S+)/.exec(deployed2.stdout)[1]);
  await l1Origin();
  await setTime(BigInt(manifest2.clock.genesisTime) + 5n);
  const pouw2 = (args, key, extra = []) => run("client/pouw.js", [...args, "--manifest", manifest2Path, "--json", ...(key ? ["--key-file", keyFile(key)] : []), ...extra]);

  const steps = [];
  const wx = must(await pouw2(["work"], "agent-x", ["--account", X.account]), "pouw work --account (agent-x)").json;
  const wy = must(await pouw2(["work"], "agent-y", ["--account", Y.account]), "pouw work --account (agent-y)").json;
  check("pouw work --account: the worker of record is the account, driven by its key, and the admitted account is subsidized",
    wx.worker === X.account && wx.key === X.key.address && wx.status.gmuSubsidized === "10" && wy.worker === Y.account && wy.status.gmuSubsidized === "10");
  const alone = must(await pouw2(["work"], "agent-x"), "pouw work (the key of agent-x alone)").json;
  check("the same key sending by itself is another worker: recorded under the key's own address, measured, not admitted, not subsidized",
    alone.worker === X.key.address && alone.worker !== wx.worker && alone.instance !== wx.instance && alone.status.gmuMeasured === "10" && alone.status.gmuSubsidized === "0"
    && g.INELIGIBLE_NAME[alone.status.ineligible] === "worker-not-admitted");
  const wrongKey = await pouw2(["work"], "agent-y", ["--account", X.account]);
  check("a key the account does not obey is refused before anything is sent", wrongKey.status === 1 && wrongKey.stderr.includes("neither the owner nor the operator"));
  steps.push({ step: "pouw work --account (agent-x)", ...wx }, { step: "pouw work --account (agent-y)", ...wy }, { step: "pouw work, the key of agent-x alone", ...alone });

  const fresh = await accountTender("in-epoch-0");
  const byKey = await pouw2(["bridge", fresh.tokenId, fresh.submissionId], "agent-x");
  check("a tender owned by an account is not confirmed by the account's key sending by itself: refused with NotDemander", byKey.status === 1 && byKey.stderr.includes("NotDemander"));
  const bx = must(await pouw2(["bridge", fresh.tokenId, fresh.submissionId], "agent-x", ["--account", X.account]), "pouw bridge --account").json;
  check("pouw bridge --account: confirmed by the owning account for the delivering account; declared-related, subsidized under the controlled self-test",
    bx.demander === X.account && bx.worker === Y.account && g.RELATION_NAME[bx.status.relation] === "declared-related" && bx.status.gmuSubsidized === "50");
  const bo = must(await pouw2(["bridge", old.tokenId, old.submissionId], "agent-x", ["--account", X.account]), "pouw bridge --account (the older tender)").json;
  check("a tender delivered before the deployment's first epoch is recorded and measured, and earns nothing",
    g.INELIGIBLE_NAME[bo.status.ineligible] === "delivered-before-genesis" && bo.status.gmuMeasured === "50" && bo.status.gmuSubsidized === "0");
  steps.push({ step: "pouw bridge --account", ...bx }, { step: "pouw bridge --account, the tender from before the deployment", ...bo });
  log("the accounts take part as themselves: pouw work --account, pouw bridge --account", { receipts: steps.length });

  await setTime(BigInt(manifest2.clock.genesisTime) + EPOCH + 5n);
  must(await pouw2(["seal", 0], "agent-x"), "pouw seal 0 (accounts)");
  const audit2 = await pouw2(["audit", 0]);
  check("the audit of the accounts' epoch agrees with the ledger: three workers of record - two accounts and one key",
    audit2.status === 0 && audit2.json?.ok === true && audit2.json.table.length === 3 && audit2.json.receiptCount === "5"
    && audit2.json.table.find((r) => r.worker === Y.account).allocation === P(250) && audit2.json.table.find((r) => r.worker === X.key.address).allocation === "0");
  console.log("");
  console.log((await run("client/pouw.js", ["audit", 0, "--manifest", manifest2Path])).stdout.trimEnd());

  // ================================================================ 3. ledger v2
  console.log("\n3. ledger v2");
  // a stand-in for a FOGA cell: the views the cell guard reads, and the owner's signature rule
  const cellArtifact = artifact("v2/testing/MockFogaCell.sol/MockFogaCell.json");
  const cellDeploy = await new ethers.ContractFactory(cellArtifact.abi, cellArtifact.bytecode, chainOperator).deploy(X.key.address);
  await cellDeploy.deploymentTransaction().wait();
  const cell = await cellDeploy.getAddress();
  const OUT3 = path.join(OUT, "v2");
  const config3 = {
    schema: "finchain-pouw.deploy-config/2", name: "local-run-v2", environment: "local-devnet", labels: ["controlled-self-test", "cell-account-integration"],
    chainId, rpc: RPC, logChunk: 40, epochDuration: r2.epochDuration, seedSource: r2.seedSource,
    taskToken8414: { address: taskToken.target, deployBlock: taskTokenBlock },
    supersedes: { manifest: path.relative(OUT3, manifestPath) },
    params: r2.params.map((v) => ({ ...v, operatorCapBps: 5000 })),
    profiles: r2.profiles,
    parties: [
      { name: "a stand-in for a FOGA cell", address: cell, admitted: true, operator: 1, guard: "FogaCellGuard" },
      { key: "wallet-a", admitted: true, operator: 1 },
      { key: "wallet-b", admitted: true, operator: 2 },
      { key: "delegate", fundEth: "0.005" },
    ],
    notes: ["The parameters and profiles of round R2a with an operator cap, on ledger v2. One cell stand-in behind the cell guard, one wallet and a delegate key funded for gas, all of one operator; and a second wallet under another operator, the worker of part 4's round."],
  };
  const config3Path = path.join(OUT3, "config.json");
  c.writeJson(config3Path, config3);
  const manifest3Path = path.join(OUT3, "manifest.json");
  const deploy3Args = ["--config", config3Path, "--keys", KEYS, "--genesis", "+15m", "--out", OUT3];
  const nonce3 = await provider.getTransactionCount(address.steward);
  const planned3 = show(must(await run("scripts/deploy-v2.js", deploy3Args), "scripts/deploy-v2.js (plan)"));
  check("v2: without --yes the deployment is planned and nothing is sent; the plan names what it supersedes and what the cell guard would answer",
    planned3.stdout.includes("plan only") && planned3.stdout.includes("replaces  local-run, ledger") && planned3.stdout.includes("the cell guard would allow it now")
    && planned3.stdout.includes("fees      the endpoint's present fee cap") && (await provider.getTransactionCount(address.steward)) === nonce3 && !fs.existsSync(manifest3Path));
  // a delegate's funds held against its budget at the fee cap read now, with the data fee and a margin
  const readingArgs = ["--rpc", RPC, "--chain-id", chainId, "--address", address.delegate, "--gas", 2000000, "--txs", 3, "--json"];
  const short3 = await run("scripts/chain-reading.js", [...readingArgs, "--funds", "0.000001"]);
  const ample3 = await run("scripts/chain-reading.js", [...readingArgs, "--funds", "10"]);
  check("chain-reading: the finalized block's lag, the fee cap and the data fee of the chain read; a delegate's budget not covered (exit status 2) and covered",
    short3.status === 2 && short3.json?.coverage?.covered === false && ample3.status === 0 && ample3.json?.coverage?.covered === true
    && ample3.json.dataFee.perTransaction === String(10n ** 12n) && ample3.json.finalityLagSeconds !== null && BigInt(ample3.json.fees.feeCap) > 0n);
  const deployed3 = must(await run("scripts/deploy-v2.js", [...deploy3Args, "--yes"]), "scripts/deploy-v2.js");
  console.log(`      | ${deployed3.stdout.trimEnd().split("\n").slice(-6).join("\n      | ")}`);
  const manifest3Bytes = fs.readFileSync(manifest3Path);
  const manifest3 = JSON.parse(manifest3Bytes.toString("utf8"));
  const deployment3 = c.readJson(/record +(\S+)/.exec(deployed3.stdout)[1]);
  check("v2: deployed from build/v2 and read back as configured - code, wiring, log starts, the guard and its code hash, the policy",
    deployed3.stdout.includes("DEPLOYED:") && deployment3.ok === true && deployment3.verification.deployment.every((x) => x.ok) && deployment3.verification.policy.every((x) => x.ok)
    && Object.keys(deployment3.builds).every((f) => f.startsWith("build/v2/")));
  check("v2: the manifest names the deployment it supersedes by name, ledger and the SHA-256 of its manifest, and the guard bound to the cell",
    manifest3.supersedes.name === "local-run" && manifest3.supersedes.ledger === manifest.contracts.GenesisLedger
    && manifest3.supersedes.manifestSha256 === c.sha256File(path.relative(root, manifestPath))
    && manifest3.guards[cell]?.contract === "FogaCellGuard" && manifest3.guards[cell].guard === manifest3.contracts.FogaCellGuard && manifest3.guards[cell].bindingVersion === 1);
  // the journal: created before anything was sent, each transaction written down when taken and again when confirmed
  const journal3 = fs.readFileSync(/journal +(\S+)/.exec(deployed3.stdout)[1], "utf8").trimEnd().split("\n").map((l) => JSON.parse(l));
  const journalTaken3 = journal3.filter((e) => e.event === "submitted");
  const journalConfirmed3 = journal3.filter((e) => e.event === "confirmed");
  check("v2: the journal holds every transaction of the deployment, written down when taken and again when confirmed, and ends with the manifest",
    journal3[0]?.event === "planned" && journal3[0].transactions === journalTaken3.length && journalTaken3.length === deployment3.transactions.length && journalTaken3.length === journalConfirmed3.length
    && journalTaken3.every((e, i) => e.txHash === journalConfirmed3[i].txHash && e.status === "submitted" && journalConfirmed3[i].status === "confirmed")
    && journal3.at(-1)?.event === "finished" && journal3.at(-1).manifest?.contracts?.GenesisLedgerV2 === manifest3.contracts.GenesisLedgerV2);
  const second3 = await run("scripts/deploy-v2.js", [...deploy3Args, "--yes"]);
  check("v2: a second deployment over an existing manifest is refused, and the manifest is left as it was",
    second3.status === 1 && second3.stderr.includes("exists") && Buffer.compare(fs.readFileSync(manifest3Path), manifest3Bytes) === 0);
  // the check from the outside: the manifest and the endpoint, at the endpoint's finalized block
  const endpointProvider = c.connectRpc(RPC);
  const check3 = await m2.verifyDeployment(await a2.connect(manifest3, endpointProvider, { tag: "finalized" }));
  check("v2: the deployment checked from the outside against its manifest, at the finalized block", check3.ok === true);
  log("deployed by scripts/deploy-v2.js from build/v2: policy, seed source, ledger, audit function, adapter, cell guard; two profiles; two parameter versions; a cell stand-in bound to the cell guard; superseding deployment 1",
    { manifest: "out/local-run/v2/manifest.json", ledger: manifest3.contracts.GenesisLedgerV2, transactions: deployment3.transactions.length, gasUsed: deployment3.gasUsed });

  // worked with the commands. The permits are signed by scripts/sign-permit.js with the account's key
  // (the cell's owner key is agent-x's here, as the stand-in was made for it); the delegate key sends
  const ledger3 = manifest3.contracts.GenesisLedgerV2;
  const EPOCH3 = BigInt(manifest3.clock.epochDuration);
  await l1Origin();
  const sign3 = (out, account, keyName, scope, extra = []) => run("scripts/sign-permit.js", ["permit", "--chain-id", chainId, "--ledger", ledger3, "--account", account,
    "--delegate", address.delegate, "--scope", scope, "--not-before-epoch", 0, "--not-after-epoch", 10, "--nonce", 1, ...extra, "--key-file", keyFile(keyName), "--out", path.join(OUT3, out)]);
  must(await sign3("permit-cell.json", cell, "agent-x", "submit-g0", ["--guard", manifest3.contracts.FogaCellGuard, "--guard-binding-version", 1]), "scripts/sign-permit.js (the cell)");
  must(await sign3("permit-wallet-a.json", address["wallet-a"], "wallet-a", "confirm-tender"), "scripts/sign-permit.js (wallet-a)");
  const pouw3 = (args, key, extra = []) => run("client/pouw.js", [...args, "--manifest", manifest3Path, "--json", ...(key ? ["--key-file", keyFile(key)] : []), ...extra]);
  const permitCell = path.join(OUT3, "permit-cell.json");
  const runs3 = [];
  // the owner's key named by its address only, before anything is signed with it
  const shown3 = await run("scripts/sign-permit.js", ["address", "--key-file", keyFile("agent-x")]);
  // before the genesis the check decides nothing: it waits, and records nothing
  const earlyOut3 = path.join(OUT3, "permit-check-before-genesis.json");
  const early3 = await pouw3(["check-permit"], null, ["--permit", permitCell, "--operation", "submit-g0", "--tag", "latest", "--out", earlyOut3]);
  check("v2: sign-permit address prints the key's address only; pouw check-permit before the genesis waits (exit status 3) and records nothing",
    shown3.status === 0 && shown3.stdout.trim() === address["agent-x"] && early3.status === 3 && early3.stderr.includes("is before the genesis") && !fs.existsSync(earlyOut3));
  await setTime(BigInt(manifest3.clock.genesisTime) + 5n);
  // the signed permit checked read-only before the first work, as the operation package of round R2b does it
  const nonceD3 = await provider.getTransactionCount(address.delegate);
  const pc3 = await pouw3(["check-permit"], null, ["--permit", permitCell, "--operation", "submit-g0", "--tag", "latest", "--out", path.join(OUT3, "permit-check-cell.json")]);
  const pcOut3 = await pouw3(["check-permit"], null, ["--permit", permitCell, "--operation", "confirm-tender", "--tag", "latest"]);
  check("v2: pouw check-permit: the cell's signed permit accepted read-only at one block, the cell guard allowing it, no key read and nothing sent; an operation outside its scope refused",
    pc3.status === 0 && pc3.json?.schema === "finchain-pouw.ledger-v2.permit-check/2" && pc3.json.accepted === true && pc3.json.guard?.allows === true
    && pc3.json.block.hashRechecked === true && pc3.json.beforeGenesis === false && pc3.json.gasEstimateUnavailable === null && BigInt(pc3.json.gasEstimate) > 21000n && pcOut3.status === 2 && pcOut3.json?.refused?.startsWith("OutOfScope")
    && (await provider.getTransactionCount(address.delegate)) === nonceD3 && fs.existsSync(path.join(OUT3, "permit-check-cell.json")));
  // work meant for another epoch than the chain's is not done, and nothing is sent
  const wrongEpoch3 = await pouw3(["work"], "delegate", ["--permit", permitCell, "--epoch", "1", "--out", path.join(OUT3, "run-work-cell-wrong-epoch.json")]);
  check("v2: pouw work --epoch 1 in epoch 0 sends nothing and keeps no output",
    wrongEpoch3.status === 1 && wrongEpoch3.stderr.includes("meant for epoch 1; the chain is in epoch 0") && (await provider.getTransactionCount(address.delegate)) === nonceD3
    && !fs.existsSync(path.join(OUT3, "run-work-cell-wrong-epoch.json")));
  const wc = must(await pouw3(["work"], "delegate", ["--permit", permitCell, "--epoch", "0", "--out", path.join(OUT3, "run-work-cell-0.json")]), "pouw work --permit (the cell)").json;
  check("v2: pouw work --permit: the cell's audit job, sent by the delegate under the cell's permit; the cell is the worker of record, the run record says delegated-by-owner-permit and lists the opening of the epoch and the entry",
    wc.label === "delegated-by-owner-permit" && wc.participant === cell && wc.sender === address.delegate && wc.origin === address.delegate
    && wc.receipt.worker === cell && wc.status.verdict === "accepted" && wc.differences.length === 0
    && wc.transactions.map((x) => `${x.step} ${x.status}`).join(", ") === "openEpoch confirmed, submitG0For confirmed"
    && c.readJson(path.join(OUT3, "run-work-cell-0.json")).reportHash === wc.reportHash);
  const wa = must(await pouw3(["work"], "wallet-a"), "pouw work (wallet-a, for itself)").json;
  check("v2: pouw work without a permit: a wallet for itself, labelled direct-by-key", wa.label === "direct-by-key" && wa.participant === address["wallet-a"] && wa.sender === address["wallet-a"]);
  // round R2b's acceptance row B5: the same job again in the same epoch, to a new output
  const again3 = must(await pouw3(["work"], "delegate", ["--permit", permitCell, "--epoch", "0", "--out", path.join(OUT3, "run-work-cell-0-repeat.json")]), "pouw work --permit (again)").json;
  check("v2: a second pouw work --permit in the same epoch, to a new output, finds the cell's receipt by its contribution id and sends nothing",
    again3.alreadyRecorded === true && again3.receiptId === wc.receiptId && again3.contributionId === wc.contributionId && again3.transactions.length === 0
    && c.readJson(path.join(OUT3, "run-work-cell-0-repeat.json")).reportHash === again3.reportHash);
  const nonceB3 = await provider.getTransactionCount(address["wallet-b"]);
  const absent3 = await pouw3(["work"], "wallet-b", ["--out", path.join(OUT3, "absent", "run.json")]);
  check("v2: an --out in a directory that does not exist is refused before anything is read or sent",
    absent3.status === 1 && absent3.stderr.includes("does not exist; nothing was sent") && (await provider.getTransactionCount(address["wallet-b"])) === nonceB3);
  const wrongKey3 = await pouw3(["work"], "wallet-b", ["--permit", permitCell]);
  check("v2: a key that is not the permit's delegate is refused before anything is sent", wrongKey3.status === 1 && wrongKey3.stderr.includes("is not the permit's delegate"));
  // a tender of wallet-a's, delivered by agent-y's key and accepted by wallet-a, confirmed by the delegate under wallet-a's permit
  await sent(chainOperator.sendTransaction({ to: address["wallet-a"], value: ethers.parseEther("0.1") }));
  const staged = await stageTender({ tenderAddress: taskToken.target, demander: c.walletOf(KEYS, "wallet-a", provider), worker: Y.key,
    reward: ethers.parseEther(String(r2.round.rewardEth)), label: "local-run-v2" });
  const wb = must(await pouw3(["bridge", staged.tokenId, staged.submissionId], "delegate", ["--permit", path.join(OUT3, "permit-wallet-a.json"), "--epoch", "0", "--out", path.join(OUT3, "run-bridge.json")]), "pouw bridge --permit").json;
  check("v2: pouw bridge --permit: wallet-a's tender confirmed by the delegate under wallet-a's permit, for the delivering key",
    wb.label === "delegated-by-owner-permit" && wb.participant === address["wallet-a"] && wb.receipt.counterparty === address["wallet-a"] && wb.receipt.worker === Y.key.address
    && wb.receipt.sender === address.delegate);
  runs3.push(wc, wa, wb);
  const taken3 = await pouw3(["work"], "delegate", ["--permit", permitCell, "--out", path.join(OUT3, "run-work-cell-0.json")]);
  check("v2: an --out that exists is refused, and the file stays as it was", taken3.status === 1 && taken3.stderr.includes("exists already")
    && c.readJson(path.join(OUT3, "run-work-cell-0.json")).reportHash === wc.reportHash);

  await l1Origin();
  await setTime(BigInt(manifest3.clock.genesisTime) + EPOCH3 + 5n);
  const seal3 = must(await pouw3(["seal", 0], "delegate"), "pouw seal 0 (v2)").json;
  const audit3 = await pouw3(["audit", 0, "--out", path.join(OUT3, "audit-epoch-0.json")]);
  check("v2: pouw audit: the epoch agrees with the ledger and is complete; both delegated receipts read from the delegate's own transactions",
    audit3.status === 0 && audit3.json?.ok === true && audit3.json.complete === true && audit3.json.receiptCount === "3" && audit3.json.entries.delegated === 2
    && audit3.json.entries.byPermitEvidence["permit-in-the-transaction"] === 2 && audit3.json.sealed === true
    && seal3.sealed === true && Number.isInteger(seal3.block) && seal3.block <= Number(audit3.json.snapshot.number));
  const wc1 = must(await pouw3(["work"], "delegate", ["--permit", permitCell, "--epoch", "1"]), "pouw work --permit (epoch 1)").json;
  check("v2: in epoch 1 the cell's audit job recomputes epoch 0 in full through its delegate and is accepted",
    wc1.epoch === "1" && wc1.work.audited === "0" && wc1.work.receipts === 3 && wc1.status.verdict === "accepted");
  runs3.push(wc1);
  const verified3 = await pouw3(["verify"]);
  check("v2: pouw verify: the deployment as its manifest says, once started", verified3.status === 0 && verified3.json?.ok === true && verified3.json.schema === "finchain-pouw.ledger-v2.deployment-check/1");
  console.log("");
  console.log((await run("client/pouw.js", ["status", "--manifest", manifest3Path, "--address", cell])).stdout.trimEnd());
  console.log("");
  console.log((await run("client/pouw.js", ["audit", 0, "--manifest", manifest3Path])).stdout.trimEnd());
  log("ledger v2 worked with the commands: the cell's audit job through its delegate, a wallet for itself, a tender through the delegate; audited and checked",
    { runs: runs3.length, audit: audit3.json?.resultHash, verify: verified3.json?.resultHash });

  // ================================================================ 4. a round of R3's shape on the v2 deployment (0.2.7)
  // A round file binds the v2 manifest: wallet-a the demander under operator 1, wallet-b the worker
  // under operator 2, epoch 1 the round's one epoch. The client's R3 paths at the command line: the
  // check before the work, a work the round does not allow (nothing sent), the worker's work under
  // the round, the tender from either side under the round with its recovery, the bridge; then,
  // after the epoch, the review of the round and the audit under it, in the order of the hosted
  // workflow (.github/workflows/ci.yml).
  console.log("");
  console.log("4. a round of R3's shape on the v2 deployment");
  const roundLib = require("../client/lib/round");
  const status3 = must(await pouw3(["status"]), "pouw status (v2)").json;
  const values3 = roundLib.normalParams(status3.epoch.params);
  // the round file and the manifest are named by their paths under the repository, as the committed
  // round file names its manifest: the records carry no path of the machine
  const relative = (p) => path.relative(root, p);
  const round3 = {
    schema: roundLib.ROUND_SCHEMA, name: "local-run-r3", environment: "local-devnet", labels: ["third-party-pilot", "controlled-self-test"],
    deployment: { name: manifest3.name, manifest: relative(manifest3Path), manifestSha256: roundLib.fileSha256(manifest3Path), chainId: Number(chainId), ledger: ledger3, tenderContract: taskToken.target },
    epochs: { first: 1, last: 1 }, params: { version: Number(status3.epoch.paramsVersion), values: values3, sha256: roundLib.paramsSha256(values3) },
    parties: { demander: { address: address["wallet-a"], operator: 1, kind: "wallet" }, worker: { address: address["wallet-b"], operator: 2, kind: "wallet" }, steward: { address: address.steward } },
    operatorsDiffer: [["demander", "worker"]],
    tender: { acceptance: "demander", verifier: null, asset: "native", minBountyWei: values3.minBountyWei, tokenId: null },
  };
  const round3File = path.join(OUT3, "round.json");
  const round3Path = relative(round3File);
  c.writeJson(round3File, round3);
  const pouw4 = (args, key, extra = []) => pouw3(args, key, ["--round", round3Path, ...extra]);
  const ready4 = await pouw4(["round-check", "--phase", "ready", "--out", path.join(OUT3, "round-check-ready.json")]);
  check("round: pouw round-check --phase ready in the round's epoch: the parties admitted and under their operators, the parameter values hashed, the steward's, no epoch ended (exit status 0)",
    ready4.status === 0 && ready4.json?.ok === true && ready4.json.phase === "ready" && ready4.json.checks.every((x) => x.ok !== false) && ready4.json.round.sha256 === roundLib.readRound(round3File).sha256);
  const receipts4 = async () => (await pouw3(["status"])).json.epoch.receipts;
  const before4 = await receipts4();
  const nonceA4 = await provider.getTransactionCount(address["wallet-a"]);
  const notWorker4 = await pouw4(["work"], "wallet-a", ["--epoch", "1"]);
  check("round: pouw work --round by a key that is not the round's worker is refused at the round's constraints (S2), with nothing sent and no output kept",
    notWorker4.status === 1 && notWorker4.stderr.includes("S2 the participant is the round's worker") && notWorker4.stderr.includes("nothing was sent")
    && (await receipts4()) === before4 && (await provider.getTransactionCount(address["wallet-a"])) === nonceA4);
  const outside4 = await pouw4(["work"], "wallet-b", ["--epoch", "0"]);
  check("round: pouw work --round --epoch outside the round's epochs is refused before anything is read", outside4.status === 1 && outside4.stderr.includes("is not one of the round local-run-r3's epochs (1 to 1)"));
  const work4 = await pouw4(["work"], "wallet-b", ["--epoch", "1", "--out", path.join(OUT3, "work-round.json")]);
  check("round: pouw work --round by the round's worker in its epoch: sent, and the record carries the round's name and SHA-256, its labels and the constraints checked before the first transaction",
    work4.status === 0 && work4.json?.round?.name === "local-run-r3" && work4.json.labels.join() === round3.labels.join() && work4.json.roundConstraints.ok === true
    && work4.json.roundConstraints.checks.map((x) => x.id).join() === "S1,S2,S3,S3e,S4,S5a,S5b" && work4.json.label === "direct-by-key" && work4.json.participant === address["wallet-b"]
    && work4.json.status.verdict === "accepted" && work4.json.work.audited === "0");
  // the tender under the round, from either side
  const mint4 = must(await pouw4(["tender", "mint", "--bounty-eth", "0.002", "--label", "local-run-r3"], "wallet-a"), "pouw tender mint --round").json;
  const mintAgain4 = await pouw4(["tender", "mint", "--bounty-eth", "0.002", "--label", "local-run-r3"], "wallet-a");
  c.writeJson(round3File, { ...round3, tender: { ...round3.tender, tokenId: Number(mint4.tokenId) } });
  const mintFixed4 = await pouw4(["tender", "mint", "--bounty-eth", "0.002", "--label", "local-run-r3-2"], "wallet-a");
  check("round: pouw tender mint --round by the demander mints the round's tender; a second mint under the same label is refused before sending, and once the round file fixes the tender no mint is allowed under the round (S6b)",
    mint4.command === "tender-mint" && mint4.roundConstraints.ok === true && mintAgain4.status === 1 && mintAgain4.stderr.includes("under the label local-run-r3 already")
    && mintFixed4.status === 1 && mintFixed4.stderr.includes("S6b the round fixes no tender yet"));
  const fund4 = must(await pouw4(["tender", "fund", mint4.tokenId, "--amount-eth", "0.002"], "wallet-a"), "pouw tender fund --round").json;
  const fundAgain4 = must(await pouw4(["tender", "fund", mint4.tokenId, "--amount-eth", "0.002"], "wallet-a"), "pouw tender fund --round (again)").json;
  const fundWrong4 = await pouw4(["tender", "fund", String(BigInt(mint4.tokenId) + 1n), "--amount-eth", "0.002"], "wallet-a");
  check("round: pouw tender fund deposits once: run again it finds this key's deposit in the contract's events and sends nothing; a tender the round does not fix is refused (S6b)",
    fund4.alreadyDone === false && fundAgain4.alreadyDone === true && fundAgain4.done.txHash === fund4.txHash && fundAgain4.transactions.length === 0
    && fundWrong4.status === 1 && fundWrong4.stderr.includes("S6b the tender is the one the round fixes"));
  const tenderPhase4 = await pouw4(["round-check", "--phase", "tender", "--out", path.join(OUT3, "round-check-tender.json")]);
  check("round: pouw round-check --phase tender against the tender the round file fixes: owned by the demander, the escrow holding the bounty, no submission (exit status 0)",
    tenderPhase4.status === 0 && tenderPhase4.json?.ok === true && tenderPhase4.json.tender.tokenId === mint4.tokenId && tenderPhase4.json.checks.find((x) => x.id === "T4").ok === true);
  const submit4 = must(await pouw4(["tender", "submit", mint4.tokenId, "--result-text", "the round's result"], "wallet-b"), "pouw tender submit --round").json;
  const submitBy4 = await pouw4(["tender", "submit", mint4.tokenId, "--result-text", "somebody else's"], "wallet-a");
  const accept4 = must(await pouw4(["tender", "accept", mint4.tokenId, submit4.submissionId], "wallet-a"), "pouw tender accept --round").json;
  c.writeJson(path.join(OUT3, "accept-record.json"), accept4);
  const resume4 = must(await pouw4(["tender", "accept", "--resume", relative(path.join(OUT3, "accept-record.json"))], null), "pouw tender accept --resume").json;
  check("round: the worker submits and the demander accepts under the round, the bounty paid to the worker's address from the events of the accepting transaction; a submission by the demander's key is refused before anything is read; --resume reads the acceptance back from its record and sends nothing",
    submit4.status === "pending" && submit4.roundConstraints.ok === true && submitBy4.status === 1 && submitBy4.stderr.includes("the worker is") && accept4.payment.state === "paid"
    && accept4.payment.credited === null && resume4.alreadyDone === true && resume4.recovered.txHash === accept4.txHash && resume4.payment.state === "paid" && resume4.transactions.length === 0);
  const bridge4 = must(await pouw4(["bridge", mint4.tokenId, submit4.submissionId], "wallet-a", ["--epoch", "1", "--out", path.join(OUT3, "bridge-round.json")]), "pouw bridge --round").json;
  check("round: pouw bridge --round by the demander confirms the round's tender to the ledger: the worker of record the round's worker, the relation none-found, the receipt eligible, the constraints in the record",
    bridge4.round.name === "local-run-r3" && bridge4.roundConstraints.ok === true && bridge4.roundConstraints.checks.some((x) => x.id === "S6e" && x.ok === true)
    && bridge4.receipt.worker === address["wallet-b"] && bridge4.status.relation === "none-found" && bridge4.status.eligibility === "eligible");
  // after the round's epoch: the review, then the audit under the round, as the hosted workflow orders them
  await setTime(BigInt(manifest3.clock.genesisTime) + 2n * EPOCH3 + 5n);
  must(await pouw3(["seal", 1], "delegate"), "pouw seal 1 (v2)");
  const readyLate4 = await pouw4(["round-check", "--phase", "ready"]);
  const review4 = await pouw4(["round-check", "--phase", "review", "--out", path.join(OUT3, "round-check-review.json")]);
  check("round: after the round's epoch, pouw round-check --phase ready no longer holds (exit status 2: an epoch ended) and --phase review holds: every epoch ended, the parties' states during it, the tender accepted, paid and bridged (exit status 0)",
    readyLate4.status === 2 && readyLate4.json?.checks.find((x) => x.id === "R3b").ok === false && review4.status === 0 && review4.json?.ok === true && review4.json.phase === "review"
    && review4.json.epochs.every((e) => e.state === "passed") && review4.json.checks.find((x) => x.id === "T8").ok === true && review4.json.checks.find((x) => x.id === "T4").ok === null);
  const audit4 = await pouw4(["audit", 1, "--require-sealed", "--out", path.join(OUT3, "audit-epoch-1-round.json")]);
  check("round: pouw audit 1 --round after the review, as the workflow runs it: agrees with the ledger, complete, sealed, and the record names the round",
    audit4.status === 0 && audit4.json?.ok === true && audit4.json.complete === true && audit4.json.sealed === true && audit4.json.round?.name === "local-run-r3"
    && audit4.json.receipts.some((x) => x.pool === "g1" && x.worker === address["wallet-b"] && x.relation === "none-found"));
  console.log("");
  console.log((await run("client/pouw.js", ["round-check", "--manifest", manifest3Path, "--round", round3Path, "--phase", "review"])).stdout.trimEnd());
  const round4 = { file: round3Path, checks: { ready: ready4.json, tender: tenderPhase4.json, review: review4.json }, runs: [work4.json, mint4, fund4, fundAgain4, submit4, accept4, resume4, bridge4], refused: [notWorker4.stderr.trim(), outside4.stderr.trim(), mintAgain4.stderr.trim(), mintFixed4.stderr.trim(), fundWrong4.stderr.trim(), submitBy4.stderr.trim()], audit: audit4.json };
  log("a round of R3's shape on the v2 deployment: checked before, worked by its worker, a tender from either side with its recovery, bridged; reviewed and audited after", { tokenId: mint4.tokenId, receipts: audit4.json?.receiptCount });

  // ================================================================ 5. the g1.inference profile on the v2 deployment (0.2.9, P101)
  // The acceptance path of the first production increment, on chain: the profile's verifier and
  // module deployed beside the v2 deployment by scripts/deploy-inference.js, the profile version
  // registered with the roots of an acceptance set and of its issuers; then the reference flows of
  // the client - wallet-a the demander, wallet-b the worker, the delegate key as anyone who settles
  // or refuses - with a deterministic stand-in in the model's place: a correct answer settled and
  // confirmed, a wrong one refused on the record, a copied commitment that opens nothing, a silent
  // delivery refused once the reveals close, a judge's acceptance that the module does not take;
  // the delivery recounted from the published set; the epoch audited with the path re-decided.
  console.log("");
  console.log("5. the g1.inference profile: commit, reveal, the reference, the module, the audit");
  const task5 = require("../client/lib/inference/task");
  const commit5 = require("../client/lib/inference/commit");
  const chain5 = require("../client/lib/inference/chain");
  const envelope5 = require("../client/lib/inference/envelope");
  const measure5 = require("../client/lib/inference/measure");
  const { evaluate: evaluate5 } = require("../client/lib/inference/evaluate");
  const { recount: recount5 } = require("../client/lib/inference/recount");
  const refused5 = (e) => chain5.refusal(e)?.name ?? e.shortMessage ?? e.message;
  const OUT5 = path.join(OUT3, "inference");
  fs.mkdirSync(OUT5, { recursive: true });
  const spec5 = task5.loadSpec();
  const rule5 = measure5.loadRule();
  // the demander's acceptance set: three fixtures made from the development documents with fresh
  // salts; the references stay in this file, which is the demander's, and the committed form is
  // what deploy-inference publishes
  const dev5 = c.readJson(path.join(task5.SPEC_DIR, "fixtures-dev.json"));
  const setFile5 = path.join(OUT5, "acceptance-set.json");
  c.writeJson(setFile5, {
    schema: "finchain-pouw.fixture-set/1", name: "local-run acceptance set", profile: "g1.inference", profileVersion: 1, taskClass: task5.TASK_CLASS, kind: "acceptance",
    reading: ["Made by the rehearsal from the development documents with fresh salts: the documents are public, the references and the salts are the demander's until the reveals close."],
    fixtures: dev5.fixtures.slice(0, 3).map((f, i) => ({ id: `acc-${i + 1}`, document: f.document, reference: f.reference, salt: ethers.hexlify(ethers.randomBytes(32)) })),
  });
  const set5 = task5.loadFixtureSet(setFile5, spec5);
  const epochNow5 = Number(must(await pouw3(["status"]), "pouw status (before inference)").json.epoch.epoch);
  const deployArgs5 = ["--manifest", manifest3Path, "--keys", KEYS, "--set", setFile5, "--issuers", "wallet-a", "--active-from", String(epochNow5 + 1), "--admit", "wallet-b:2", "--fund", "delegate:0.001", "--out", OUT5];
  const planned5 = show(must(await run("scripts/deploy-inference.js", deployArgs5), "scripts/deploy-inference.js (plan)"));
  check("inference: without --yes the profile's deployment is planned and nothing is sent; the plan names the set by name and SHA-256, never by a path of this machine", planned5.stdout.includes("nothing sent") && !fs.existsSync(path.join(OUT5, "manifest.json")) && !planned5.stdout.includes(OUT5) && planned5.stdout.includes('"sha256"'));
  show(must(await run("scripts/deploy-inference.js", [...deployArgs5, "--yes"]), "scripts/deploy-inference.js"));
  const manifest5Path = path.join(OUT5, "manifest.json");
  const manifest5 = c.readJson(manifest5Path);
  const published5 = chain5.loadPublishedSet(path.join(OUT5, "published-set.json"), spec5);
  check("inference: the verifier and the module are deployed from build/v2 beside the v2 deployment, the profile version registered with the set's root and the issuers' root, the committed set published without a reference or a salt, and the new manifest names all of it while the deployment's manifest is unchanged",
    Boolean(manifest5.contracts.InferenceVerifierV1 && manifest5.contracts.InferenceModuleV1) && manifest5.profiles["g1.inference"].unitSetRoot === set5.root
    && published5.root === set5.root && published5.fixtures.every((f) => f.reference === undefined && f.salt === undefined) && manifest5.profiles["g1.inference"].issuers[0] === address["wallet-a"]
    && c.readJson(manifest3Path).contracts.InferenceModuleV1 === undefined && manifest5.extends.name === manifest3.name);
  const pouw5 = (args, key, extra = []) => run("client/pouw.js", [...args, "--manifest", manifest5Path, "--json", ...(key ? ["--key-file", keyFile(key)] : []), ...extra]);
  // the version applies from the next epoch: move there
  await setTime(BigInt(manifest3.clock.genesisTime) + BigInt(epochNow5 + 1) * EPOCH3 + 5n);
  const verified5 = await pouw5(["verify"]);
  check("inference: pouw verify with the new manifest checks the two contracts' code, their wiring and the profile version in force with its roots", verified5.status === 0 && verified5.json?.ok === true
    && verified5.json.checks.some((x) => /g1\.inference/.test(x.what) && x.ok === true));
  // the parties, in process, with the keys of the run
  const wallet5 = (name) => new ethers.Wallet(c.readKeyFile(keyFile(name)), provider);
  const demander5 = wallet5("wallet-a"); const worker5 = wallet5("wallet-b"); const anyone5 = wallet5("delegate");
  const ctx5 = await a2.connect(manifest5, provider, { tag: "latest" });
  ctx5.manifest = manifest5;
  const inf5 = chain5.contractsOf(ctx5);
  const issuers5 = commit5.issuerSet(manifest5.profiles["g1.inference"].issuers);
  // a stand-in in the model's place: deterministic, and labelled so in every envelope
  const standIn5 = (fixture, { wrong = false } = {}) => (wrong ? { ...fixture.reference, amount: Number(fixture.reference.amount) + 1 } : fixture.reference);
  // acc-1 and acc-2 are driven in process through the client's library; acc-3 is driven at the
  // command line, each step a process with a key file and a record, as an operator would
  const inProcess5 = set5.fixtures.filter((f) => f.id !== "acc-3");
  const f3 = set5.fixtures.find((f) => f.id === "acc-3");
  const tenders5 = {};
  for (const f of inProcess5) {
    // acc-1 takes two commitments at once (a second worker will copy the first's), the others one
    tenders5[f.id] = await chain5.demand(ctx5, demander5, { verifier: inf5.verifier, tender: inf5.tender, set: set5, fixtureId: f.id, bounty: ethers.parseEther("0.002"), commitAfter: 120, revealAfter: 240, completions: f.id === "acc-1" ? 2 : 1 });
  }
  const demandCli5 = must(await pouw5(["inference", "demand", "--set", setFile5, "--fixture", "acc-3", "--bounty-eth", "0.002", "--commit-after", "120", "--reveal-after", "240", "--out", path.join(OUT5, "demand-acc-3.json")], "wallet-a"), "pouw inference demand").json;
  tenders5["acc-3"] = { ...demandCli5, tokenId: BigInt(demandCli5.tokenId), commitDeadline: BigInt(demandCli5.commitDeadline), revealDeadline: BigInt(demandCli5.revealDeadline), bounty: BigInt(demandCli5.bounty), escrow: BigInt(demandCli5.escrow), requestId: demandCli5.requestId };
  check("inference: the demander mints one tender per fixture with the verifier as acceptance authority, configures the set's root and the two deadlines, and funds one bounty per commitment the tender takes at once - in process, and by pouw inference demand with its record",
    Object.values(tenders5).every((t) => t.transactions.length === 3 && t.transactions.every((x) => x.status === 1)) && tenders5["acc-1"].escrow === 2n * tenders5["acc-1"].bounty
    && demandCli5.command === "inference-demand" && demandCli5.schema === "finchain-pouw.inference-run/1" && demandCli5.contentKey === f3.contentKey && demandCli5.unitSetRoot === set5.root);
  const commits5 = {};
  const envelopes5 = {};
  for (const f of inProcess5) {
    const wrong = f.id === "acc-2";
    const answer = standIn5(f, { wrong });
    const delivered = JSON.stringify(answer);
    const t = tenders5[f.id];
    const cm = await chain5.commitAnswer(ctx5, worker5, { tender: inf5.tender, tokenId: t.tokenId, contentKey: f.contentKey, answer });
    // the envelope the worker states for the delivery, built once the submission has its id
    const evaluation = evaluate5(spec5, { delivered, document: f.document, reference: null });
    const input = measure5.inputSerialization(spec5, f.document);
    const usage = measure5.usage(rule5, measure5.standInCounter, { inputText: input.text, canonicalText: evaluation.canonical, generatedTokens: null });
    const env = envelope5.build({
      chainId, ledger: ledger3, rule: rule5, spec: spec5, requestId: t.requestId, input, tender: { contract: inf5.tender.target, tokenId: t.tokenId, submissionId: cm.submissionId },
      worker: worker5.address, demander: demander5.address, operators: { worker: 2, demander: 1 }, document: f.document,
      supply: { form: "stand-in", provider: { class: "none" }, facts: [{ what: "a deterministic stand-in produced the output; no model ran", status: "declared" }] },
      usage, delivered, evaluation, requestedAt: new Date().toISOString(), deliveredAt: new Date().toISOString(),
      settlementPath: chain5.SETTLEMENT_PATH, funding: { modelServiceFundedBy: "nobody: a stand-in", route: "none" },
      payment: { bounty: { asset: "native", amount: t.bounty, payer: demander5.address, recipient: worker5.address, state: "unpaid" }, modelCost: null, gas: null },
      availability: { access: "public", kept: { where: "the rehearsal's output", until: "the end of the run" } },
    });
    c.writeJson(path.join(OUT5, `envelope-${f.id}.json`), env);
    commits5[f.id] = { ...cm, answer, delivered, wrong }; envelopes5[f.id] = env;
  }
  // acc-3 at the command line: the answer in a file, the stand-in declared, the envelope written apart
  const answerFile5 = path.join(OUT5, "answer-acc-3.json");
  fs.writeFileSync(answerFile5, JSON.stringify(standIn5(f3)) + "\n");
  const commitRecord5 = path.join(OUT5, "commit-acc-3.json");
  // the task document of another tender (acc-1's), given for acc-3's: refused before anything is sent (0.3.4)
  const otherTask5 = path.join(OUT5, "task-acc-1.json");
  c.writeJson(otherTask5, g.jsonable(tenders5["acc-1"].taskDocument));
  const before3 = await inf5.tender.submissionCountOf(tenders5["acc-3"].tokenId);
  const wrongTask5 = await pouw5(["inference", "commit", String(tenders5["acc-3"].tokenId), "--published-set", path.join(OUT5, "published-set.json"), "--fixture", "acc-3", "--answer-file", answerFile5, "--task", otherTask5, "--stand-in", "--out", path.join(OUT5, "commit-wrong-task.json")], "wallet-b");
  const wrongTaskSent5 = (await inf5.tender.submissionCountOf(tenders5["acc-3"].tokenId)) !== before3 || fs.existsSync(path.join(OUT5, "commit-wrong-task.json"));
  const commitCli5 = must(await pouw5(["inference", "commit", String(tenders5["acc-3"].tokenId), "--published-set", path.join(OUT5, "published-set.json"), "--fixture", "acc-3", "--answer-file", answerFile5, "--task", path.join(OUT5, "demand-acc-3.json"), "--stand-in", "--operator", "2", "--demander-operator", "1", "--envelope-out", path.join(OUT5, "envelope-acc-3.json"), "--out", commitRecord5], "wallet-b"), "pouw inference commit").json;
  commits5["acc-3"] = { tokenId: tenders5["acc-3"].tokenId, submissionId: BigInt(commitCli5.submissionId), commitment: commitCli5.commitment, answerHash: commitCli5.answerHash, salt: commitCli5.salt, answer: standIn5(f3), delivered: JSON.stringify(standIn5(f3)), wrong: false, transaction: commitCli5.transactions[0] };
  envelopes5["acc-3"] = c.readJson(path.join(OUT5, "envelope-acc-3.json"));
  // the copier: the worker's commitment on acc-1, submitted as the delegate's own
  const copied5 = await inf5.tender.connect(anyone5).submitFulfillment(tenders5["acc-1"].tokenId, commits5["acc-1"].commitment, "finchain-pouw:copied").then((tx) => tx.wait());
  const copiedId5 = await inf5.tender.submissionCountOf(tenders5["acc-1"].tokenId);
  check("inference: the worker commits an answer per tender as the result hash (the answer shown to nobody), and the envelope of each delivery names the stand-in; pouw inference commit keeps the salt and the envelope in its record and writes the envelope apart, its hash the one the reveal will state; the records name the sets by name and SHA-256, never by a path of this machine",
    Object.values(commits5).every((x) => x.transaction.status === 1) && Object.values(envelopes5).every((e) => e.supply.form === "stand-in") && copied5.status === 1
    && commitCli5.envelope.envelopeHash === envelopes5["acc-3"].envelopeHash && /^0x[0-9a-f]{64}$/.test(commitCli5.salt) && envelopes5["acc-3"].work.worker === address["wallet-b"] && envelopes5["acc-3"].work.demander === address["wallet-a"]
    && commitCli5.publishedSet.name === "published-set.json" && commitCli5.publishedSet.file === undefined && demandCli5.set.file === undefined && !JSON.stringify([demandCli5, commitCli5]).includes(OUT5));
  check("inference: pouw inference commit takes the tender's task document (here the demander's record), checks it against the task hash the tender binds, and its envelope names the demander's request id; another tender's task document is refused with nothing sent and no record",
    envelopes5["acc-3"].work.requestId === demandCli5.requestId && commitCli5.requestId === demandCli5.requestId && commitCli5.task?.name === "demand-acc-3.json"
    && Object.values(envelopes5).every((e) => /^0x[0-9a-f]{64}$/.test(e.work.requestId) && e.work.requestId !== ethers.ZeroHash)
    && wrongTask5.status === 1 && wrongTask5.stderr.includes("is not the task hash") && !wrongTaskSent5);
  const f1 = set5.fixtures[0];
  const revealArgs5 = (id, by, extra = {}) => ({ verifier: inf5.verifier, tender: inf5.tender, set: published5, tokenId: tenders5[id].tokenId, submissionId: commits5[id].submissionId, contentKey: set5.fixtures.find((f) => f.id === id).contentKey, answer: commits5[id].answer, salt: commits5[id].salt, envelopeHash: envelopes5[id].envelopeHash, ...extra });
  // a reveal before the deadline is refused; then the reveals
  // each tender's deadlines were set from the block its demand read: the clock moves past the latest of them
  const latestOf5 = (name) => Object.values(tenders5).reduce((m, t) => (t[name] > m ? t[name] : m), 0n);
  const tooEarly5 = await chain5.reveal(ctx5, worker5, revealArgs5("acc-1")).then(() => null, refused5);
  await setTime(latestOf5("commitDeadline") + 1n);
  const reveals5 = {};
  for (const f of inProcess5) reveals5[f.id] = await chain5.reveal(ctx5, worker5, revealArgs5(f.id));
  const revealCli5 = must(await pouw5(["inference", "reveal", "--from", commitRecord5, "--published-set", path.join(OUT5, "published-set.json"), "--out", path.join(OUT5, "reveal-acc-3.json")], "wallet-b"), "pouw inference reveal").json;
  reveals5["acc-3"] = { ...revealCli5, transaction: revealCli5.transactions[0] };
  const copierReveal5 = await chain5.reveal(ctx5, anyone5, revealArgs5("acc-1", anyone5, { submissionId: copiedId5 })).then(() => null, refused5);
  check("inference: a reveal before the commit deadline is refused (RevealBeforeDeadline); after it each worker's reveal opens its commitment with the published set's membership proof - pouw inference reveal from the commit's record; the copied commitment opens nothing under the copier (CommitmentNotOpened)",
    tooEarly5 === "RevealBeforeDeadline" && Object.values(reveals5).every((r) => r.transaction.status === 1) && copierReveal5 === "CommitmentNotOpened" && revealCli5.envelopeHash === envelopes5["acc-3"].envelopeHash && revealCli5.answerHash === commitCli5.answerHash);
  // the reference before the reveals close is refused; after, each delivery is decided
  const decideArgs5 = (f, submissionId) => ({ verifier: inf5.verifier, tender: inf5.tender, tokenId: tenders5[f.id].tokenId, submissionId, reference: f.reference, salt: f.salt });
  const referenceEarly5 = await chain5.decide(ctx5, anyone5, decideArgs5(f1, commits5["acc-1"].submissionId)).then(() => null, refused5);
  await setTime(latestOf5("revealDeadline") + 1n);
  const decided5 = {};
  for (const f of inProcess5) decided5[f.id] = await chain5.decide(ctx5, anyone5, decideArgs5(f, commits5[f.id].submissionId));
  const decideCli5 = must(await pouw5(["inference", "decide", String(tenders5["acc-3"].tokenId), String(commits5["acc-3"].submissionId), "--set", setFile5, "--fixture", "acc-3", "--out", path.join(OUT5, "decide-acc-3.json")], "delegate"), "pouw inference decide").json;
  decided5["acc-3"] = decideCli5;
  const copierDecided5 = await chain5.decide(ctx5, anyone5, decideArgs5(f1, copiedId5));
  check("inference: the reference before the reveals close is refused (RevealWindowOpen); after, the two correct answers settle (one by pouw inference decide, by a key that is neither party's), the wrong one is refused on the record with the reference revealed, and the silent copy is refused as unrevealed",
    referenceEarly5 === "RevealWindowOpen" && decided5["acc-1"].outcome === "settled" && decided5["acc-3"].outcome === "settled" && decided5["acc-2"].outcome === "refused" && decided5["acc-2"].reason === "mismatch"
    && copierDecided5.outcome === "refused" && copierDecided5.reason === "unrevealed");
  // the confirmations: by the demander, with the worker's envelope hash and the two proofs
  const confirmArgs5 = (id, extra = {}) => ({ module: inf5.module, set: published5, issuers: issuers5, tokenId: tenders5[id].tokenId, submissionId: commits5[id].submissionId, contentKey: set5.fixtures.find((f) => f.id === id).contentKey, envelopeHash: envelopes5[id].envelopeHash, ...extra });
  const confirmed5 = {};
  confirmed5["acc-1"] = await chain5.confirm(ctx5, demander5, confirmArgs5("acc-1"));
  const confirmCli5 = must(await pouw5(["inference", "confirm", String(tenders5["acc-3"].tokenId), String(commits5["acc-3"].submissionId), "--published-set", path.join(OUT5, "published-set.json"), "--envelope", path.join(OUT5, "envelope-acc-3.json"), "--out", path.join(OUT5, "confirm-acc-3.json")], "wallet-a"), "pouw inference confirm").json;
  confirmed5["acc-3"] = { ...confirmCli5, receiptId: BigInt(confirmCli5.receiptId) };
  const wrongConfirm5 = await chain5.confirm(ctx5, demander5, confirmArgs5("acc-2")).then(() => null, refused5);
  const otherEnvelope5 = await chain5.confirm(ctx5, demander5, confirmArgs5("acc-1", { envelopeHash: ethers.id("another envelope") })).then(() => null, refused5);
  const byWorker5 = await chain5.confirm(ctx5, worker5, confirmArgs5("acc-1", { demander: demander5.address })).then(() => null, refused5);
  // the second delivery of the same pair in the epoch meets the pair cap of these parameters: a whole
  // unit, recorded and measured, not subsidized (reason 9); the ledger's caps hold for the profile too
  check("inference: the demander's confirmation of each settled delivery records a whole task unit with the content key and the worker's envelope hash - the first eligible, the second (by pouw inference confirm with the envelope the worker gave) of the same pair in the epoch measured under the pair cap (not subsidized); the refused delivery is not a settlement (NotSettled); an envelope hash the worker did not state is refused (EnvelopeNotTheWorkers); the worker cannot confirm (NotDemander)",
    confirmed5["acc-1"].unit === 1 && confirmed5["acc-1"].ineligible === 0 && confirmed5["acc-3"].unit === 1 && confirmed5["acc-3"].ineligible === 9 && wrongConfirm5 === "NotSettled" && otherEnvelope5 === "EnvelopeNotTheWorkers" && byWorker5 === "NotDemander");
  // a judged tender: accepted by its owner by hand, outside the path
  const judgedId5 = await inf5.tender.nextId();
  const terms5 = { asset: ethers.ZeroAddress, rewardPerCompletion: ethers.parseEther("0.002"), maxCompletions: 0, submitBy: 0, settleBy: 0, epochLength: 0, maxCompletionsPerEpoch: 0, judgmentWindow: 3600 };
  await inf5.tender.connect(demander5).mintTask(demander5.address, demander5.address, demander5.address, ethers.id("td"), ethers.id("task"), "finchain-pouw:judged", terms5).then((tx) => tx.wait());
  await inf5.tender.connect(demander5).fundTask(judgedId5, ethers.parseEther("0.002"), { value: ethers.parseEther("0.002") }).then((tx) => tx.wait());
  await inf5.tender.connect(worker5).submitFulfillment(judgedId5, ethers.id("an answer in the open"), "finchain-pouw:open").then((tx) => tx.wait());
  await inf5.tender.connect(demander5).acceptFulfillment(judgedId5, 1n).then((tx) => tx.wait());
  const judgedConfirm5 = await chain5.confirm(ctx5, demander5, { module: inf5.module, set: published5, issuers: issuers5, tokenId: judgedId5, submissionId: 1n, contentKey: set5.fixtures[2].contentKey, envelopeHash: ethers.id("env") }).then(() => null, refused5);
  check("inference: a tender accepted by its owner's judgment is Accepted on the tender and is not of the profile: the module refuses it (NotSettledByTheProfilePath), whatever the demander states", judgedConfirm5 === "NotSettledByTheProfilePath");
  // what anyone reads, and the recount from the published set and the content
  const read5 = await chain5.readDelivery(ctx5, { ...inf5, tokenId: tenders5["acc-1"].tokenId, submissionId: commits5["acc-1"].submissionId });
  const readCli5 = await pouw5(["inference", "read", String(tenders5["acc-3"].tokenId), String(commits5["acc-3"].submissionId), "--tag", "latest", "--out", path.join(OUT5, "read-acc-3.json")]);
  const readWrong5 = await chain5.readDelivery(ctx5, { ...inf5, tokenId: tenders5["acc-2"].tokenId, submissionId: commits5["acc-2"].submissionId });
  const recounted5 = recount5({
    envelope: envelopes5["acc-1"], content: { document: f1.document, reference: f1.reference }, spec: spec5, rule: rule5, set: set5,
    counters: { "stand-in@0": measure5.standInCounter }, countedBefore: new Set(),
    receipt: { verdict: "read", receiptId: String(read5.receipt.id), ineligible: read5.receipt.status.ineligible, unit: read5.receipt.receipt.unit, contentKey: read5.receipt.receipt.contentKey, outcome: read5.outcome.name },
  });
  c.writeJson(path.join(OUT5, "recount-acc-1.json"), g.jsonable(recounted5));
  check("inference: the delivery read back (in process, and by pouw inference read at one block) names the settled outcome and the receipt; the refused one names its reference's hash and no receipt; the recount of the settled delivery from the published set and the content qualifies it locally, with the chain's receipt reported apart",
    read5.outcome.name === "settled" && read5.receipt?.id === confirmed5["acc-1"].receiptId && read5.reveal.answerHash === read5.outcome.referenceHash
    && readCli5.status === 0 && readCli5.json?.outcome.name === "settled" && readCli5.json.receipt?.id === String(confirmed5["acc-3"].receiptId) && readCli5.json.receipt.status.ineligible === 9
    && readWrong5.outcome.name === "refused" && readWrong5.receipt === null && readWrong5.outcome.referenceHash !== readWrong5.reveal.answerHash
    && recounted5.localQualification === "qualified" && recounted5.chainReceiptStatus.outcome === "settled");
  // after the epoch: the audit re-decides the path of each receipt, from the chain alone
  const epoch5 = Number(must(await pouw5(["status"]), "pouw status (inference)").json.epoch.epoch);
  await setTime(BigInt(manifest3.clock.genesisTime) + BigInt(epoch5 + 1) * EPOCH3 + 5n);
  must(await pouw5(["seal", epoch5], "delegate"), `pouw seal ${epoch5} (inference)`);
  const audit5 = await pouw5(["audit", epoch5, "--require-sealed", "--out", path.join(OUT5, `audit-epoch-${epoch5}.json`)]);
  const auditOld5 = await pouw3(["audit", epoch5]);
  const inferenceReceipts5 = (audit5.json?.receipts ?? []).filter((x) => x.inference);
  check("inference: pouw audit of the epoch agrees with the ledger and is complete; each receipt of the profile carries the path re-decided - committed before the deadline, revealed after it, the reference after the reveals, the commitment recomputed from the reveal's transaction, the unit from the proofs - and the audit with the deployment's older manifest, which names no inference contract, reads the module the same",
    audit5.status === 0 && audit5.json?.ok === true && audit5.json.complete === true && inferenceReceipts5.length === 2
    && inferenceReceipts5.every((x) => x.inference.outcome === 1 && x.inference.commitment === a2.COMMITMENT_EVIDENCE.RECOMPUTED && x.inference.unit.expected === x.inference.unit.stated && x.facts === a2.FACTS_EVIDENCE.DERIVED && x.tender.settlement === "verified" && x.unit === "whole")
    && inferenceReceipts5.map((x) => x.eligibility).sort().join() === "eligible,pair-cap"
    && auditOld5.status === 0 && auditOld5.json?.ok === true && auditOld5.json.complete === true);
  console.log("");
  console.log((await run("client/pouw.js", ["inference", "read", String(tenders5["acc-3"].tokenId), String(commits5["acc-3"].submissionId), "--manifest", manifest5Path, "--tag", "latest"])).stdout.trimEnd());
  console.log("");
  console.log((await run("client/pouw.js", ["audit", epoch5, "--manifest", manifest5Path])).stdout.trimEnd());
  // ---------------------------------------------------------------- 5b. a new version, answered by a model (round I2's shape, 0.3.3)
  // An acceptance set is used up as its references are revealed: the profile takes a new version on
  // the same module with a new set (deploy-inference --add-version), and a worker answers with a
  // model through a provider configuration (scripts/model-answer.js) - here a model server on this
  // machine that speaks the chat-completions shape and answers from the references, standing in for
  // a hosted model; the envelope states an external service, the provider's reported generation,
  // and who funds it. Everything at the command line, as round I2 runs.
  console.log("");
  console.log("5b. a new version of the profile, answered through a model provider");
  const http5 = require("http");
  const OUT6 = path.join(OUT5, "version-2");
  fs.mkdirSync(OUT6, { recursive: true });
  const setFile6 = path.join(OUT6, "acceptance-set.json");
  c.writeJson(setFile6, {
    schema: "finchain-pouw.fixture-set/1", name: "local-run acceptance set, version 2", profile: "g1.inference", profileVersion: 1, taskClass: task5.TASK_CLASS, kind: "acceptance",
    reading: ["Made by the rehearsal from the development documents not used by the first set, with fresh salts."],
    fixtures: dev5.fixtures.slice(3, 5).map((f, i) => ({ id: `v2-${i + 1}`, document: f.document, reference: f.reference, salt: ethers.hexlify(ethers.randomBytes(32)) })),
  });
  const set6 = task5.loadFixtureSet(setFile6, spec5);
  const epochAt6 = Number(must(await pouw5(["status"]), "pouw status (version 2)").json.epoch.epoch);
  const addArgs6 = ["--manifest", manifest5Path, "--keys", KEYS, "--set", setFile6, "--issuers", "wallet-a", "--active-from", String(epochAt6 + 1), "--add-version", "--out", path.join(OUT6, "deploy")];
  const refusedFresh6 = await run("scripts/deploy-inference.js", ["--manifest", manifest3Path, "--keys", KEYS, "--set", setFile6, "--issuers", "wallet-a", "--active-from", String(epochAt6 + 1), "--add-version", "--out", path.join(OUT6, "wrong")]);
  const planned6 = show(must(await run("scripts/deploy-inference.js", addArgs6), "deploy-inference --add-version (plan)"));
  show(must(await run("scripts/deploy-inference.js", [...addArgs6, "--yes"]), "deploy-inference --add-version"));
  const manifest6Path = path.join(OUT6, "deploy", "manifest.json");
  const manifest6 = c.readJson(manifest6Path);
  check("model: --add-version on the profile's manifest registers a new version on the same module with the new set, deploys nothing, and lists the earlier version under previous; on a manifest without the profile it is refused",
    planned6.stdout.includes("nothing is deployed") && manifest6.contracts.InferenceModuleV1 === manifest5.contracts.InferenceModuleV1 && manifest6.profiles["g1.inference"].unitSetRoot === set6.root
    && manifest6.profiles["g1.inference"].version === manifest5.profiles["g1.inference"].version + 1 && manifest6.profiles["g1.inference"].previous?.[0]?.unitSetRoot === set5.root
    && refusedFresh6.status === 1 && refusedFresh6.stderr.includes("--add-version needs the manifest"));
  await setTime(BigInt(manifest3.clock.genesisTime) + BigInt(epochAt6 + 1) * EPOCH3 + 5n);
  const verified6 = await run("client/pouw.js", ["verify", "--manifest", manifest6Path, "--json"]);
  // the model server: the chat-completions shape, answering each document with its reference
  const served6 = [];
  const server6 = http5.createServer((req, res) => {
    let body = "";
    req.on("data", (d) => { body += d; });
    req.on("end", () => {
      const ask = JSON.parse(body);
      const prompt = ask.messages?.[0]?.content ?? "";
      const f = set6.fixtures.find((x) => prompt.endsWith(x.document));
      served6.push({ path: req.url, auth: req.headers.authorization === "Bearer local-model-key", model: ask.model, found: Boolean(f) });
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify({ model: `${ask.model}-served`, choices: [{ message: { content: f ? JSON.stringify(f.reference) : "{}" }, finish_reason: "stop" }], usage: { prompt_tokens: 900 + served6.length, completion_tokens: 200, prompt_tokens_details: { cached_tokens: 64 } } }));
    });
  });
  await new Promise((resolve) => server6.listen(0, "127.0.0.1", resolve));
  const providerFile6 = path.join(OUT6, "provider.json");
  c.writeJson(providerFile6, { schema: "finchain-pouw.provider/1", name: "local-model", kind: "chat-completions", endpoint: `http://127.0.0.1:${server6.address().port}/v1`, model: "local-model-1", apiKeyEnv: "LOCAL_MODEL_KEY", maxOutputTokens: 2048, price: { inputPerMillion: 0.3, outputPerMillion: 1.2, currency: "USD" } });
  const pouw6 = (args, key, extra = []) => run("client/pouw.js", [...args, "--manifest", manifest6Path, "--json", ...(key ? ["--key-file", keyFile(key)] : []), ...extra]);
  const published6File = path.join(OUT6, "deploy", "published-set.json");
  const demands6 = {}; const answers6 = {}; const commits6 = {};
  for (const f of set6.fixtures) {
    demands6[f.id] = must(await pouw6(["inference", "demand", "--set", setFile6, "--fixture", f.id, "--bounty-eth", "0.002", "--commit-after", "120", "--reveal-after", "240", "--out", path.join(OUT6, `demand-${f.id}.json`)], "wallet-a"), `pouw inference demand ${f.id}`).json;
    answers6[f.id] = must(await run("scripts/model-answer.js", ["--provider", providerFile6, "--published-set", published6File, "--fixture", f.id, "--out-dir", OUT6], { LOCAL_MODEL_KEY: "local-model-key" }), `model-answer ${f.id}`);
    commits6[f.id] = must(await pouw6(["inference", "commit", demands6[f.id].tokenId, "--published-set", published6File, "--fixture", f.id, "--answer-file", path.join(OUT6, `answer-${f.id}.json`), "--task", path.join(OUT6, `demand-${f.id}.json`), "--supply", path.join(OUT6, `supply-${f.id}.json`), "--operator", "2", "--demander-operator", "1", "--envelope-out", path.join(OUT6, `envelope-${f.id}.json`), "--out", path.join(OUT6, `commit-${f.id}.json`)], "wallet-b"), `pouw inference commit ${f.id}`).json;
  }
  server6.close();
  const env6 = Object.fromEntries(set6.fixtures.map((f) => [f.id, c.readJson(path.join(OUT6, `envelope-${f.id}.json`))]));
  const both6 = await pouw6(["inference", "commit", demands6["v2-1"].tokenId, "--published-set", published6File, "--fixture", "v2-1", "--answer-file", path.join(OUT6, "answer-v2-1.json"), "--supply", path.join(OUT6, "supply-v2-1.json"), "--stand-in", "--out", path.join(OUT6, "commit-both.json")], "wallet-b");
  fs.writeFileSync(path.join(OUT6, "not-json.txt"), "```json\n{}\n```\n");
  const notJson6 = await pouw6(["inference", "commit", demands6["v2-1"].tokenId, "--published-set", published6File, "--fixture", "v2-1", "--answer-file", path.join(OUT6, "not-json.txt"), "--stand-in", "--out", path.join(OUT6, "commit-not-json.json")], "wallet-b");
  check("model: pouw verify holds on the new version once in force; the worker's model step asks the provider with the key from its named variable and the published input only, writes the answer and a supply file, and the commit's envelope states an external service, the provider's reported generation and the model named; an amount with a fraction is committed and its record kept; an answer that is not one JSON object, or two statements of what produced it, are refused with nothing committed",
    verified6.status === 0 && verified6.json?.ok === true && served6.length === 2 && served6.every((x) => x.auth && x.found && x.path === "/v1/chat/completions" && x.model === "local-model-1")
    && Object.values(answers6).every((a) => a.stdout.includes("C1 holds, C2 holds"))
    && Object.values(env6).every((e) => e.supply.form === "external-service" && e.usage.generated_tokens?.origin === "provider-report" && e.usage.generated_tokens?.count === 200 && e.specification.model?.reported === "local-model-1-served")
    && both6.status === 1 && both6.stderr.includes("give one") && notJson6.status === 1 && notJson6.stderr.includes("not one JSON object")
    && commits6["v2-2"].canonicalAnswer.includes('"amount":3480.25') && set6.fixtures.every((f) => env6[f.id].work.requestId === demands6[f.id].requestId));
  const latest6 = (name) => Object.values(demands6).reduce((m, d) => (BigInt(d[name]) > m ? BigInt(d[name]) : m), 0n);
  await setTime(latest6("commitDeadline") + 1n);
  for (const f of set6.fixtures) must(await pouw6(["inference", "reveal", "--from", path.join(OUT6, `commit-${f.id}.json`), "--published-set", published6File, "--out", path.join(OUT6, `reveal-${f.id}.json`)], "wallet-b"), `pouw inference reveal ${f.id}`);
  await setTime(latest6("revealDeadline") + 1n);
  const decided6 = {}; const confirmed6 = {};
  for (const f of set6.fixtures) {
    decided6[f.id] = must(await pouw6(["inference", "decide", demands6[f.id].tokenId, "1", "--set", setFile6, "--fixture", f.id, "--out", path.join(OUT6, `decide-${f.id}.json`)], "delegate"), `pouw inference decide ${f.id}`).json;
    confirmed6[f.id] = must(await pouw6(["inference", "confirm", demands6[f.id].tokenId, "1", "--published-set", published6File, "--envelope", path.join(OUT6, `envelope-${f.id}.json`), "--out", path.join(OUT6, `confirm-${f.id}.json`)], "wallet-a"), `pouw inference confirm ${f.id}`).json;
  }
  check("model: both model answers settle by the reference and are confirmed under the new version as whole task units",
    Object.values(decided6).every((d) => d.outcome === "settled") && Object.values(confirmed6).every((x) => x.unit === 1));
  const epoch6 = Number(must(await pouw6(["status"]), "pouw status (version 2, after)").json.epoch.epoch);
  await setTime(BigInt(manifest3.clock.genesisTime) + BigInt(epoch6 + 1) * EPOCH3 + 5n);
  must(await pouw6(["seal", epoch6], "delegate"), `pouw seal ${epoch6} (version 2)`);
  const audit6 = await pouw6(["audit", epoch6, "--require-sealed", "--out", path.join(OUT6, `audit-epoch-${epoch6}.json`)]);
  const infReceipts6 = (audit6.json?.receipts ?? []).filter((x) => x.inference);
  check("model: the audit of that epoch agrees with the ledger and is complete; each receipt's path is re-decided and its unit derived against the new version's roots",
    audit6.status === 0 && audit6.json?.ok === true && audit6.json.complete === true && infReceipts6.length === 2
    && infReceipts6.every((x) => x.inference.commitment === a2.COMMITMENT_EVIDENCE.RECOMPUTED && x.unit === "whole" && x.inference.unit.expected === x.inference.unit.stated));
  const version2 = {
    manifest: relative(manifest6Path), version: manifest6.profiles["g1.inference"].version, unitSetRoot: set6.root, previous: manifest6.profiles["g1.inference"].previous,
    provider: { kind: "chat-completions", endpoint: "a model server on this machine, answering from the references", model: "local-model-1" },
    demands: demands6, commits: Object.fromEntries(Object.entries(commits6).map(([k, x]) => [k, { ...x, salt: "(kept in the worker's record)" }])), envelopes: env6, decided: decided6, confirmed: confirmed6,
    refused: { addVersionWithoutProfile: refusedFresh6.stderr, standInAndSupply: both6.stderr, notJson: notJson6.stderr }, audit: audit6.json,
  };
  log("a new version of the profile on the same module, two tenders answered through a model provider, settled, confirmed and audited", { receipts: infReceipts6.length });

  // ---------------------------------------------------------------- 5c. a round in one process; recovery
  // scripts/inference-round.js runs the round of 5b in one process and waits for the verifier's
  // deadlines itself (release 0.3.5); this rehearsal moves the chain's time when it says it waits.
  // Then a tender whose commitment is never revealed, and the refused one, are recovered.
  console.log("");
  console.log("5c. a round in one process, waiting for the verifier's deadlines; tenders recovered");
  const OUT7 = path.join(OUT6, "round");
  const served7 = [];
  const server7 = http5.createServer((req, res) => {
    let body = "";
    req.on("data", (d) => { body += d; });
    req.on("end", () => {
      const ask = JSON.parse(body);
      const prompt = ask.messages?.[0]?.content ?? "";
      const f = set6.fixtures.find((x) => prompt.endsWith(x.document));
      served7.push(f?.id ?? null);
      // v2-1 answered with its reference, v2-2 with its amount raised by one: one settles, one is refused
      const answer = f ? (f.id === "v2-2" ? { ...f.reference, amount: f.reference.amount + 1 } : f.reference) : {};
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify({ model: ask.model, choices: [{ message: { content: JSON.stringify(answer) }, finish_reason: "stop" }], usage: { prompt_tokens: 900, completion_tokens: 180 } }));
    });
  });
  await new Promise((resolve) => server7.listen(0, "127.0.0.1", resolve));
  const providerFile7 = path.join(OUT6, "provider-round.json");
  c.writeJson(providerFile7, { schema: "finchain-pouw.provider/1", name: "local-model", kind: "chat-completions", endpoint: `http://127.0.0.1:${server7.address().port}/v1`, model: "local-model-1", apiKeyEnv: "LOCAL_MODEL_KEY", maxOutputTokens: 2048 });
  const roundArgs7 = (out) => ["--manifest", manifest6Path, "--published-set", published6File, "--set", setFile6, "--keys", KEYS, "--provider", providerFile7,
    "--demander", "wallet-a", "--worker", "wallet-b", "--settler", "delegate", "--operator", "2", "--demander-operator", "1", "--commit-after", "120", "--reveal-after", "240", "--out", out];
  const unkeyed7 = await run("scripts/inference-round.js", roundArgs7(path.join(OUT6, "round-unkeyed")));
  const waited7 = new Set();
  const round7 = await run("scripts/inference-round.js", roundArgs7(OUT7), { LOCAL_MODEL_KEY: "local-model-key" }, (stdout) => {
    for (const m of stdout.matchAll(/waiting: chain time to pass (\d+)/g)) {
      if (waited7.has(m[1])) continue;
      waited7.add(m[1]);
      setTime(BigInt(m[1]) + 1n).catch(() => {});
    }
  });
  server7.close();
  const again7 = await run("scripts/inference-round.js", roundArgs7(OUT7), { LOCAL_MODEL_KEY: "local-model-key" });
  const summary7 = c.readJson(path.join(OUT7, "round.json"));
  const fx7 = Object.fromEntries(summary7.fixtures.map((x) => [x.fixture, x]));
  const env7 = c.readJson(path.join(OUT7, "envelope-v2-1.json"));
  check("round: scripts/inference-round.js runs a round in one process - each fixture demanded, answered by the model and committed, the reveals once the chain's time passed the commit deadlines, the decisions once it passed the reveal deadlines, the settled delivery confirmed and the wrong one refused on the record; its record names no path; without the provider's key, or with a directory that exists, nothing is sent",
    round7.status === 0 && waited7.size === 2 && served7.length === 2 && fx7["v2-1"].outcome === "settled" && fx7["v2-1"].receiptId !== undefined && fx7["v2-2"].outcome === "refused" && fx7["v2-2"].reason === "mismatch"
    && ["demand", "answer", "commit", "reveal", "decide"].every((x) => fx7["v2-1"].steps[x] === 0 && fx7["v2-2"].steps[x] === 0) && fx7["v2-1"].steps.confirm === 0 && fx7["v2-2"].steps.confirm === undefined
    && summary7.schema === "finchain-pouw.inference-round/1" && summary7.manifest.name === "manifest.json" && !JSON.stringify(summary7).includes(root) && fs.existsSync(path.join(OUT7, "round.journal.jsonl"))
    && unkeyed7.status === 1 && unkeyed7.stderr.includes("LOCAL_MODEL_KEY") && !fs.existsSync(path.join(OUT6, "round-unkeyed")) && again7.status === 1 && again7.stderr.includes("never replaced"));
  check("envelope: a model's delivery counted by the stand-in counter states that the counter is a stand-in and never that no model produced the output; a stand-in's delivery states both (0.3.5)",
    [env7, ...Object.values(env6)].every((e) => e.statements.includes(envelope5.COUNTER_STATEMENT) && !JSON.stringify(e.statements).includes("no model produced") && envelope5.checkEnvelope(e).length === 0)
    && envelopes5["acc-3"].statements.includes(envelope5.SUPPLY_STATEMENT) && envelopes5["acc-3"].statements.includes(envelope5.COUNTER_STATEMENT));
  // a tender whose commitment is never revealed: refused while it can be decided, recovered after
  const demand8 = must(await pouw6(["inference", "demand", "--set", setFile6, "--fixture", "v2-1", "--bounty-eth", "0.002", "--commit-after", "120", "--reveal-after", "240", "--out", path.join(OUT6, "demand-unrevealed.json")], "wallet-a"), "pouw inference demand (never revealed)").json;
  must(await pouw6(["inference", "commit", demand8.tokenId, "--published-set", published6File, "--fixture", "v2-1", "--answer-file", path.join(OUT7, "answer-v2-1.json"), "--task", path.join(OUT6, "demand-unrevealed.json"), "--stand-in", "--out", path.join(OUT6, "commit-unrevealed.json")], "wallet-b"), "pouw inference commit (never revealed)");
  await setTime(BigInt(demand8.revealDeadline) + 1n);
  const early8 = await pouw6(["inference", "recover", demand8.tokenId, "--out", path.join(OUT6, "recover-early.json")], "wallet-a");
  await setTime(BigInt(demand8.revealDeadline) + BigInt(demand8.judgmentWindow) + 1n);
  const recovered8 = must(await pouw6(["inference", "recover", demand8.tokenId, "--out", path.join(OUT6, "recover-unrevealed.json")], "wallet-a"), "pouw inference recover").json;
  const again8 = must(await pouw6(["inference", "recover", demand8.tokenId, "--out", path.join(OUT6, "recover-again.json")], "wallet-a"), "pouw inference recover (again)").json;
  const settled8 = must(await pouw6(["inference", "recover", fx7["v2-1"].tokenId, "--out", path.join(OUT6, "recover-settled.json")], "wallet-a"), "pouw inference recover (settled)").json;
  const byWorker8 = await pouw6(["inference", "recover", fx7["v2-2"].tokenId, "--out", path.join(OUT6, "recover-by-worker.json")], "wallet-b");
  const refused8 = must(await pouw6(["inference", "recover", fx7["v2-2"].tokenId, "--out", path.join(OUT6, "recover-refused.json")], "wallet-a"), "pouw inference recover (refused)").json;
  check("recover: pouw inference recover refuses, with nothing sent and no record, a tender whose delivery can still be decided; after the judgment window it releases the delivery, cancels the tender and reclaims the escrow; a second time, and on a settled tender, there is nothing to recover; a refused tender's escrow is reclaimed by its update authority and refused to another key",
    early8.status === 1 && early8.stderr.includes("can still be decided") && !fs.existsSync(path.join(OUT6, "recover-early.json"))
    && recovered8.released.length === 1 && recovered8.cancelled === true && recovered8.reclaimed === "2000000000000000" && recovered8.escrowAfter === "0"
    && recovered8.transactions.map((t) => t.step).join(",") === "release 1,cancel,reclaim"
    && typeof again8.nothing === "string" && again8.transactions.length === 0 && typeof settled8.nothing === "string"
    && byWorker8.status === 1 && byWorker8.stderr.includes("only its update authority") && refused8.released.length === 0 && refused8.cancelled === true && refused8.reclaimed === "2000000000000000");
  // the two read-only views for showing a chain and a PoUW deployment at work (0.3.6)
  const live7 = await run("scripts/pouw-live.js", ["--manifest", manifest6Path, "--round", path.join(OUT7, "round.json")]);
  const watch7 = await run("scripts/chain-watch.js", ["--rpc", RPC, "--count", "1", "--interval", "0.2"]);
  check("views: scripts/pouw-live.js reads the deployment from the chain - the current epoch, the profiles in force (g1.inference at version 2), every epoch with its receipts and GMU and whether it is sealed, the last round's tenders from its record; scripts/chain-watch.js prints the chain's latest block with its safe and finalized heads; both read-only",
    live7.status === 0 && /g1\.inference\s+version 2 from epoch/.test(live7.stdout) && /total: \d+ receipts in \d+ epochs/.test(live7.stdout) && /v2-1\s+tender\s+\d+\s+settled, receipt \d+ in epoch \d+/.test(live7.stdout) && /v2-2\s+tender\s+\d+\s+refused \(mismatch\)/.test(live7.stdout)
    && live7.stdout.includes("sealed") && watch7.status === 0 && /#\d[\d,]*\s+\d\d:\d\d:\d\d UTC\s+txs/.test(watch7.stdout));
  const round7Record = { views: { pouwLive: live7.stdout, chainWatch: watch7.stdout }, summary: summary7, waitedFor: [...waited7], refused: { unkeyed: unkeyed7.stderr, again: again7.stderr }, recovered: { unrevealed: recovered8, again: again8, settled: settled8, refusedTender: refused8, early: early8.stderr, byWorker: byWorker8.stderr } };
  log("a round in one process with its waits on the verifier's deadlines, one settled and confirmed, one refused; two tenders recovered", { settled: summary7.fixtures.filter((x) => x.outcome === "settled").length });

  const inference5 = {
    manifest: relative(manifest5Path), publishedSet: { file: relative(path.join(OUT5, "published-set.json")), root: set5.root }, profile: manifest5.profiles["g1.inference"],
    tenders: Object.fromEntries(Object.entries(tenders5).map(([k, t]) => [k, { tokenId: t.tokenId, contentKey: t.contentKey, commitDeadline: t.commitDeadline, revealDeadline: t.revealDeadline, transactions: t.transactions }])),
    commits: Object.fromEntries(Object.entries(commits5).map(([k, x]) => [k, { submissionId: x.submissionId, commitment: x.commitment, answerHash: x.answerHash, wrong: x.wrong, transaction: x.transaction }])),
    copied: { submissionId: copiedId5, reveal: copierReveal5, decided: copierDecided5 },
    reveals: reveals5, refusedEarly: { reveal: tooEarly5, reference: referenceEarly5 }, decided: decided5, confirmed: confirmed5,
    refusedConfirmations: { wrongAnswer: wrongConfirm5, otherEnvelope: otherEnvelope5, byWorker: byWorker5, judgedTender: judgedConfirm5 },
    read: { settled: read5, refused: readWrong5 }, recount: { file: relative(path.join(OUT5, "recount-acc-1.json")), localQualification: recounted5.localQualification, chainReceiptStatus: recounted5.chainReceiptStatus },
    commandLine: { demand: demandCli5, commit: { ...commitCli5, salt: "(kept in the worker's record)" }, reveal: revealCli5, decide: decideCli5, confirm: confirmCli5, read: readCli5.json },
    version2, round: round7Record,
    verification: verified5.json, audit: audit5.json, auditWithOlderManifest: { ok: auditOld5.json?.ok, complete: auditOld5.json?.complete, resultHash: auditOld5.json?.resultHash },
  };
  log("the g1.inference profile on the v2 deployment: deployed and registered, three tenders of a committed set worked by commit, reveal and the reference, two settled and confirmed as task units, one refused on the record, a copy and a judged acceptance kept out; recounted and audited", { receipts: inferenceReceipts5.length });

  // ================================================================ 6. mainnet phase 1
  // The sequence of docs/mainnet-operation.md on a deployment of its own (release 0.3.8, A91): keys
  // made for it; the ERC-8414 reference contract deployed from build/erc8414; ledger v2 from the
  // mainnet configuration, pointed at that contract by --task-token; the g1.inference profile from
  // epoch 0 with a fresh acceptance set; a round of five tenders at the minimum bounty, answered by a
  // model server; a G0 job in the next epoch; both epochs sealed and audited.
  console.log("");
  console.log("6. mainnet phase 1: the ERC-8414 contract deployed beside ledger v2, a round, a G0 job, two epochs audited");
  const OUTM = path.join(OUT, "mainnet-p1");
  fs.mkdirSync(OUTM, { recursive: true });
  const KEYSM = fs.mkdtempSync(path.join(os.tmpdir(), "pouw-rehearsal-mainnet-"));
  process.on("exit", () => fs.rmSync(KEYSM, { recursive: true, force: true }));
  const namesM = ["steward", "inf-demander", "inf-worker", "inf-settler"];
  const madeM = must(await run("scripts/keys.js", [KEYSM, ...namesM, "--json"]), "scripts/keys.js (mainnet)").json;
  const addrM = Object.fromEntries(madeM.keys.map((k) => [k.name, k.address]));
  const keyFileM = (name) => c.keyFileOf(KEYSM, name);
  await sent(chainOperator.sendTransaction({ to: addrM.steward, value: ethers.parseEther("1") }));
  const blockM0 = (await head()).number;

  // the ERC-8414 contract, from its committed build
  const tokenOut = path.join(OUTM, "task-token");
  const tokenArgs = ["--keys", KEYSM, "--chain-id", chainId, "--name", "Finchain PoUW Task", "--symbol", "PTASK", "--rpc", RPC, "--out", tokenOut];
  const stewardNonceM = await provider.getTransactionCount(addrM.steward);
  const tokenPlan = show(must(await run("scripts/deploy-task-token.js", tokenArgs), "deploy-task-token (plan)"));
  const tokenPlanSent = (await provider.getTransactionCount(addrM.steward)) !== stewardNonceM || fs.existsSync(path.join(tokenOut, "task-token.json"));
  show(must(await run("scripts/deploy-task-token.js", [...tokenArgs, "--yes"]), "deploy-task-token"));
  const tokenRecordPath = path.join(tokenOut, "task-token.json");
  const tokenRecord = c.readJson(tokenRecordPath);
  const tokenAgain = await run("scripts/deploy-task-token.js", [...tokenArgs, "--yes"]);
  const builtToken = require("./build-erc8414");
  check("mainnet: scripts/deploy-task-token.js plans with nothing sent, then deploys the ERC-8414 reference contract from build/erc8414 in one transaction; the code on chain is the build's - the code of the covenant World's contract on Finchain Sepolia - and the name, the symbol and the start of its history read back; a second run into the same directory is refused",
    tokenPlan.stdout.includes("plan only") && !tokenPlanSent && tokenRecord.ok === true && tokenRecord.codeHash === builtToken.REPRODUCES.codeHash
    && ethers.keccak256(await provider.getCode(tokenRecord.address)) === tokenRecord.codeHash && tokenRecord.constructor.symbol === "PTASK"
    && tokenRecord.checks.length === 3 && tokenAgain.status === 1 && tokenAgain.stderr.includes("exists"));

  // ledger v2 from the mainnet configuration, on this chain
  const configM = { ...c.readJson(path.join(root, "deployments", "finchain-mainnet-p1.config.json")), name: "local-run-mainnet-p1", chainId, rpc: RPC, logChunk: 40 };
  const configMPath = path.join(OUTM, "config.json");
  c.writeJson(configMPath, configM);
  const deployM = (extra) => ["--config", configMPath, "--keys", KEYSM, "--genesis", "+30m", "--out", path.join(OUTM, "deploy"), ...extra];
  const doubleNamed = path.join(OUTM, "config-named.json");
  c.writeJson(doubleNamed, { ...configM, taskToken8414: { address: tokenRecord.address, deployBlock: tokenRecord.deployBlock } });
  const refusedDouble = await run("scripts/deploy-v2.js", ["--config", doubleNamed, "--keys", KEYSM, "--genesis", "+30m", "--task-token", tokenRecordPath, "--out", path.join(OUTM, "wrong")]);
  const otherChain = path.join(OUTM, "task-token-other-chain.json");
  c.writeJson(otherChain, { ...tokenRecord, chainId: 8454 });
  const refusedChain = await run("scripts/deploy-v2.js", [...deployM(["--task-token", otherChain])].map((x) => (x === path.join(OUTM, "deploy") ? path.join(OUTM, "wrong") : x)));
  const withoutToken = await run("scripts/deploy-v2.js", deployM([]));
  show(must(await run("scripts/deploy-v2.js", deployM(["--task-token", tokenRecordPath])), "deploy-v2 --task-token (plan)"));
  show(must(await run("scripts/deploy-v2.js", deployM(["--task-token", tokenRecordPath, "--yes"])), "deploy-v2 --task-token"));
  const manifestMPath = path.join(OUTM, "deploy", "manifest.json");
  const manifestM = c.readJson(manifestMPath);
  const extM = manifestM.external?.taskToken8414 ?? {};
  check("mainnet: scripts/deploy-v2.js --task-token takes the record's contract, block and transaction as the deployment's ERC-8414 contract and the manifest records its code hash; no cell guard is deployed, the two keys are admitted under operators 3 and 4; refused with nothing sent when the configuration names a contract as well, when the record is of another chain, and without a contract at all",
    extM.address === tokenRecord.address && extM.deployBlock === tokenRecord.deployBlock && extM.deployTx === tokenRecord.deployTx && extM.codeHash === tokenRecord.codeHash
    && manifestM.contracts.FogaCellGuard === undefined && manifestM.environment === "mainnet" && manifestM.labels.includes("test-points")
    && refusedDouble.status === 1 && refusedDouble.stderr.includes("name it in one place") && refusedChain.status === 1 && refusedChain.stderr.includes("of chain 8454")
    && withoutToken.status === 1 && !fs.existsSync(path.join(OUTM, "wrong")));
  const genesisM = BigInt(manifestM.clock.genesisTime);
  const EPOCHM = BigInt(manifestM.clock.epochDuration);

  // the g1.inference profile from epoch 0, a fresh acceptance set of five, the parties funded
  const setFileM = path.join(KEYSM, "set.json");
  must(await run("scripts/make-acceptance-set.js", ["--count", 5, "--name", "local-run mainnet phase 1 acceptance set", "--out", setFileM]), "make-acceptance-set (mainnet)");
  const setM = task5.loadFixtureSet(setFileM, spec5);
  const infArgsM = ["--manifest", manifestMPath, "--keys", KEYSM, "--set", setFileM, "--issuers", "inf-demander", "--active-from", 0,
    "--fund", "inf-demander:0.01,inf-worker:0.005,inf-settler:0.003", "--rpc", RPC, "--out", path.join(OUTM, "inference")];
  show(must(await run("scripts/deploy-inference.js", infArgsM), "deploy-inference (mainnet, plan)"));
  show(must(await run("scripts/deploy-inference.js", [...infArgsM, "--yes"]), "deploy-inference (mainnet)"));
  const manifestInfPath = path.join(OUTM, "inference", "manifest.json");
  const publishedMPath = path.join(OUTM, "inference", "published-set.json");
  const manifestInf = c.readJson(manifestInfPath);
  await setTime(genesisM + 5n);
  const verifiedM = await run("client/pouw.js", ["verify", "--manifest", manifestInfPath, "--tag", "latest", "--json"]);
  check("mainnet: the profile is registered from epoch 0, before the genesis, with the fresh set's root on a module that reads the deployment's own ERC-8414 contract; pouw verify at the latest block holds on the manifest once epoch 0 has begun",
    manifestInf.profiles["g1.inference"].activeFromEpoch === 0 && manifestInf.profiles["g1.inference"].unitSetRoot === setM.root
    && manifestInf.external.taskToken8414.address === tokenRecord.address && verifiedM.status === 0 && verifiedM.json?.ok === true);

  // the round: five tenders at the minimum bounty, each answered by the model server with its reference
  const servedM = [];
  const serverM = http.createServer((req, res) => {
    let body = "";
    req.on("data", (d) => { body += d; });
    req.on("end", () => {
      const ask = JSON.parse(body);
      const prompt = ask.messages?.[0]?.content ?? "";
      const f = setM.fixtures.find((x) => prompt.endsWith(x.document));
      servedM.push(f?.id ?? null);
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify({ model: ask.model, choices: [{ message: { content: JSON.stringify(f ? f.reference : {}) }, finish_reason: "stop" }], usage: { prompt_tokens: 880, completion_tokens: 170 } }));
    });
  });
  await new Promise((resolve) => serverM.listen(0, "127.0.0.1", resolve));
  const providerFileM = path.join(OUTM, "provider.json");
  c.writeJson(providerFileM, { schema: "finchain-pouw.provider/1", name: "local-model", kind: "chat-completions", endpoint: `http://127.0.0.1:${serverM.address().port}/v1`, model: "local-model-1", apiKeyEnv: "LOCAL_MODEL_KEY", maxOutputTokens: 2048, temperature: 0 });
  const blockRound0 = (await head()).number;
  const waitedM = new Set();
  const roundM = await run("scripts/inference-round.js", ["--manifest", manifestInfPath, "--published-set", publishedMPath, "--set", setFileM, "--keys", KEYSM, "--provider", providerFileM, "--bounty-eth", "0.0001", "--rpc", RPC, "--out", path.join(OUTM, "round")],
    { LOCAL_MODEL_KEY: "local-model-key" }, (stdout) => {
      for (const m of stdout.matchAll(/waiting: chain time to pass (\d+)/g)) {
        if (waitedM.has(m[1])) continue;
        waitedM.add(m[1]);
        setTime(BigInt(m[1]) + 1n).catch(() => {});
      }
    });
  serverM.close();
  const blockRound1 = (await head()).number;
  const summaryM = c.readJson(path.join(OUTM, "round", "round.json"));
  const tenderM = new ethers.Contract(tokenRecord.address, c.readJson(path.join(root, "build", "erc8414", "TaskToken.json")).abi, provider);
  const rewardsM = await Promise.all(summaryM.fixtures.map(async (x) => (await tenderM.tenderTermsOf(x.tokenId)).rewardPerCompletion));
  check("mainnet: the round runner demands five tenders on the deployment's own ERC-8414 contract at the minimum bounty of 0.0001, asks the model and commits, reveals and decides when the verifier's clock allows, and confirms each settled delivery",
    roundM.status === 0 && servedM.length === 5 && summaryM.fixtures.length === 5 && summaryM.fixtures.every((x) => x.outcome === "settled" && x.receiptId !== undefined && x.steps.confirm === 0)
    && rewardsM.every((r) => r === ethers.parseEther("0.0001")));

  // a G0 job in epoch 1, by the worker: the audit job of epoch 0
  await setTime(genesisM + EPOCHM + 5n);
  const pouwM = (args, key) => run("client/pouw.js", [...args, "--manifest", manifestInfPath, "--json", ...(key ? ["--key-file", keyFileM(key)] : [])]);
  const workM = must(await pouwM(["work", "--tag", "latest"], "inf-worker"), "pouw work --tag latest (mainnet, epoch 1)").json;
  must(await pouwM(["seal", 0], "inf-settler"), "pouw seal 0 (mainnet)");
  const auditM0 = await pouwM(["audit", 0, "--require-sealed", "--out", path.join(OUTM, "audit-epoch-0.json")]);
  const infM0 = (auditM0.json?.receipts ?? []).filter((x) => x.inference);
  const envelopesM = summaryM.fixtures.map((x) => c.readJson(path.join(OUTM, "round", `envelope-${x.fixture}.json`)));
  check("mainnet: the audit of epoch 0 agrees with the ledger and is complete; the five receipts are whole task units re-decided from the chain, the first of the pair eligible and the other four held by the pair cap, as in round I2; each envelope checks clean",
    auditM0.status === 0 && auditM0.json?.ok === true && auditM0.json.complete === true && infM0.length === 5 && infM0.every((x) => x.unit === "whole" && x.inference.commitment === a2.COMMITMENT_EVIDENCE.RECOMPUTED)
    && infM0.filter((x) => x.eligibility === "eligible").length === 1 && infM0.filter((x) => x.eligibility === "pair-cap").length === 4
    && envelopesM.every((e) => envelope5.checkEnvelope(e).length === 0));
  await setTime(genesisM + 2n * EPOCHM + 5n);
  must(await pouwM(["seal", 1], "inf-settler"), "pouw seal 1 (mainnet)");
  const auditM1 = await pouwM(["audit", 1, "--require-sealed", "--out", path.join(OUTM, "audit-epoch-1.json")]);
  const g0M1 = (auditM1.json?.receipts ?? []).filter((x) => x.pool === "g0");
  const verifiedM1 = await pouwM(["verify"]);
  check("mainnet: the worker's G0 job in epoch 1, read at the latest block, recomputes epoch 0 and is recorded; the audit of epoch 1 agrees, is complete and holds that one G0 receipt; pouw verify holds at the finalized block",
    auditM1.status === 0 && auditM1.json?.ok === true && auditM1.json.complete === true && g0M1.length === 1 && g0M1[0].worker === addrM["inf-worker"] && workM.receiptId !== undefined && workM.alreadyRecorded === false && verifiedM1.status === 0 && verifiedM1.json?.ok === true);

  // the gas each key used, from the receipts of every block of the part: the figures of the package's cost table
  // and the size of each key's largest transaction, signed: the --tx-bytes of its funds check
  const gasBySender = async (from, to) => {
    const out = {};
    for (let n = from; n <= to; n++) {
      const b = await provider.getBlock(n, true);
      for (const tx of b.prefetchedTransactions) {
        const rc = await provider.getTransactionReceipt(tx.hash);
        const size = (ethers.Transaction.from(tx).serialized.length - 2) / 2;
        const was = out[tx.from] ?? { gas: 0n, transactions: 0, largest: 0 };
        out[tx.from] = { gas: was.gas + rc.gasUsed, transactions: was.transactions + 1, largest: Math.max(was.largest, size) };
      }
    }
    return out;
  };
  const byAddress = await gasBySender(blockM0 + 1, (await head()).number);
  const roundGas = await gasBySender(blockRound0 + 1, blockRound1);
  const named = (table) => Object.fromEntries(namesM.map((n) => [n, table[addrM[n]] ? { ...table[addrM[n]], gas: String(table[addrM[n]].gas) } : null]));
  const mainnetP1 = {
    keys: addrM, taskToken: tokenRecord, configuration: configM, manifest: relative(manifestMPath), inferenceManifest: relative(manifestInfPath),
    refused: { configNamesContract: refusedDouble.stderr, recordOfOtherChain: refusedChain.stderr, noContract: withoutToken.stderr, secondTokenRun: tokenAgain.stderr },
    round: summaryM, waitedFor: [...waitedM], work: workM, audits: { epoch0: auditM0.json, epoch1: auditM1.json },
    gas: { part: named(byAddress), round: named(roundGas), taskToken: String(tokenRecord.gasUsed) },
  };
  log("mainnet phase 1 on the development network: the ERC-8414 contract from its build, ledger v2 from the mainnet configuration pointed at it, the profile from epoch 0, a round of five at the minimum bounty, a G0 job, two epochs sealed and audited", { gas: mainnetP1.gas });

  // ---------------------------------------------------------------- evidence
  const ok = checks.every((x) => x.ok);
  const recordedAt = new Date().toISOString();
  const sources = [...filesUnder("contracts"), ...filesUnder("build"), ...filesUnder("client"), ...filesUnder("scripts"), R2_CONFIG, "deployments/finchain-mainnet-p1.config.json", "hardhat.config.js", "package.json", "package-lock.json"];
  const gasOf = (list, step) => list.filter((s) => s.step === step);
  const record = {
    schema: "finchain-pouw.local-run/7",
    environment: "local-devnet",
    recordedAt,
    what: "Rehearsal of round R2 with the commands of a public deployment: keys, deployment from the committed builds, verification, an operator's round over two epochs (controlled self-test, then standard) with a settled block that lags, close records, audits; then two contract accounts taking part as themselves on a deployment of their own; then ledger v2 deployed from its own builds, superseding the first deployment, checked against its manifest, worked through a delegate under its participants' permits, and audited; then a round of R3's shape on that deployment: checked before, worked under it by its worker only, its tender driven from either side with its recovery, bridged, reviewed and audited after; then the g1.inference profile added to that deployment: its verifier and module deployed and the version registered with a committed set, the commit-reveal-reference path worked with a stand-in in the model's place, the module's receipts, the refusals on the record, the recount and the audit that re-decides the path",
    ok,
    host: c.hostInfo(),
    tools: { hardhat: versionOf("hardhat"), ethers: ethers.version, solc: versionOf("solc") },
    client: { name: "finchain-pouw", version: c.version() },
    sources: Object.fromEntries(sources.map((f) => [f, c.sha256File(f)])),
    checks,
    operatorWallets: { configuration: config, deployment, verification: verified.json, rounds, audits },
    contractAccounts: { identities, configuration: config2, deployment: deployment2, steps: g.jsonable(steps), audits: [audit2.json] },
    ledgerV2: { configuration: config3, deployment: deployment3, verification: g.jsonable({ ok: check3.ok, block: check3.pin.number, checks: check3.checks }),
      runs: runs3, audits: [audit3.json], check: verified3.json, round: round4, inference: inference5 },
    mainnetPhase1: mainnetP1,
    gasUsed: {
      deployment: deployment.gasUsed,
      work: rounds.flatMap((r) => gasOf(r.did, "work").map((s) => s.gasUsed)),
      tender: rounds.flatMap((r) => gasOf(r.did, "tender").map((s) => Object.fromEntries([...s.tender.map((t) => [t.step, t.gasUsed]), ["bridge", s.bridge.gasUsed]]))),
      close: rounds.flatMap((r) => gasOf(r.did, "close").map((s) => s.gasUsed)),
      workThroughAccount: [wx.gasUsed, wy.gasUsed],
      bridgeThroughAccount: [bx.gasUsed, bo.gasUsed],
      deploymentV2: deployment3.gasUsed,
      workThroughDelegate: [wc.gasUsed, wc1.gasUsed],
      bridgeThroughDelegate: [wb.gasUsed],
    },
    transcript,
    notes: [
      "Every key was made for this run by scripts/keys.js in a temporary directory and deleted after it. All parties belong to whoever ran the script, and are declared under one operator for that reason.",
      "The record is evidence that the commands of a public deployment work end to end and that an independent recomputation agrees with the ledger. It is not evidence of independent participation, of demand, or of any amount of computation.",
      "Keys, deployment, verification, rounds, audits and the identity check ran as separate processes against an endpoint, as on a public chain. The script moved the node's clock, set the stand-in for the L1Block predeploy, deployed the ERC-8414 reference contract, funded the steward, and held back the endpoint's finalized block for a while in epoch 1.",
      `Blocks were mined every ${BLOCK_MS} ms, not one per transaction: transactions waited in the pool as they do on a public chain. Epochs are the two hours of the round's configuration, on the node's clock.`,
      "The contract accounts are the test account of contracts/testing: one owner key and an execute call. They show that the kernel and the client treat an account as the party; they are not an agent's node, and nothing here was done through one.",
      "The test tenders settle a fixed result and carry no task.",
      "The v2 deployment of part 3 is made, checked and worked with the client's commands. Its cell is a stand-in from contracts/v2/testing with the views the cell guard reads and its owner's signature rule; no FOGA build product is used. The permits were signed by scripts/sign-permit.js with keys made for the run, and the delegate key sent for the accounts. The run records say how each transaction was authorized; they are no evidence of which program decided to do the work.",
      "Part 5 adds the g1.inference profile to the v2 deployment (release 0.2.9, P101): scripts/deploy-inference.js deploys InferenceVerifierV1 and InferenceModuleV1 from build/v2, publishes the committed form of an acceptance set the rehearsal made from the development documents, and registers the profile version; the demander, the worker and the settling party are this run's wallets, and the answers come from a deterministic stand-in - no model ran, no count is a model's, and every envelope says so. The path's order is enforced by the verifier and re-decided by the audit from the chain; the recount reads the published set and the content.",
      "Part 6 rehearses the sequence of docs/mainnet-operation.md (release 0.3.8) on a deployment of its own, with keys made for it: the ERC-8414 reference contract deployed from build/erc8414, ledger v2 from deployments/finchain-mainnet-p1.config.json with the development chain's id and endpoint, pointed at that contract by --task-token, the profile from epoch 0 with a fresh acceptance set, a round of five tenders at the minimum bounty answered by a model server on this machine from the references, a G0 job, and two epochs sealed and audited. The chain is the development network's, a test network: the envelopes' statement for a production network is the unit tests'.",
      "Part 4 rehearses the client's paths of round R3 at the command line on the v2 deployment, with two wallets of this run as the round's parties: a round file of the committed form, the check before the work, a work and a mint the round does not allow with nothing sent, the worker's work and the tender from either side under the round, the bridge, and after the round's epoch the review and the audit under the round in the order of the hosted workflow. Both wallets are this run's; the round is a controlled self-test and is evidence of the commands, not of a third party.",
    ],
  };
  const out = path.join(root, "evidence", `local-run-${c.stamp(new Date(recordedAt))}.json`);
  c.writeJson(out, g.jsonable(record));
  endpoint.close();
  console.log(`\n${ok ? "PASS" : "FAIL"}: ${checks.filter((x) => x.ok).length} of ${checks.length} checks; record evidence/${path.basename(out)}`);
  return ok ? 0 : 1;
}

main().then((code) => process.exit(code), (e) => { console.error(e); process.exit(1); });
