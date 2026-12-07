#!/usr/bin/env node
// PQ-3 on a deployment of ledger v2 (docs/pq3.md 7, 8): a work account moves from ECDSA to
// ETHFALCON-512 and rotates its key under one address while it does PoUW work, and every cost is
// measured, the L1 data fee included. The flow is that of test/pq3.test.js, on a public chain.
"use strict";

const fs = require("fs");
const path = require("path");
const { execFileSync, spawnSync } = require("child_process");
const { ethers } = require("ethers");
const c = require("./lib/common");
const v2 = require("../client/lib/ledger2");
const falcon = require("../client/lib/falcon");
const { ABI: TENDER_ABI } = require("../client/lib/tender2");

const USAGE = `usage: node scripts/pq3-run.js <step> --manifest <file> --keys <directory> --out <directory> [options]

Steps, in order:
  plan     read only: the deployment, the steward, the demander, the run's keys and balances, the
           signer, the epoch, and what the next step sends
  keys     make the run's keys in --keys where they are missing: pq3-relayer and pq3-ecdsa (as
           scripts/keys.js makes keys), and the ETHFALCON keys pq3-falcon-a and pq3-falcon-b
           (out/pqsign keygen; tools/pqsign/build.sh builds it if it is missing). Sends nothing
  deploy   the steward funds pq3-relayer up to --relayer-eth; the relayer deploys ZKNOX_ethfalcon
           from build/pq, stores keys A and B, and deploys PQWorkAccount from build/v2 under the
           ECDSA credential pq3-ecdsa; the steward admits the account and declares it under
           --operator, both in force from the next epoch. Sends only with --yes
  run      the rehearsal, in three epochs from the admission on, each later than the one before
           and begun with at least 20 minutes left: a tender under ECDSA; then the entitlement of
           the first read, the change to key A, the old key refused, a tender under key A; then
           the change to key B, key A refused, a tender under key B, its signature refused when
           sent again, a second confirmation that returns the receipt that exists, a second
           acceptance refused; then the checks and the record. Sends only with --yes. Without
           --wait it stops with exit status 3 where the next epoch is due. A hangup is ignored

Options:
  --manifest <file>        the deployment manifest (finchain-pouw.deployment/2)
  --keys <directory>       the deployment's key directory, outside this checkout
  --out <directory>        where the state, the journal and the record go
  --steward <name>         the steward's key (default steward)
  --demander <name>        the demander's key, admitted and declared (default inf-demander)
  --operator <n>           the account's operator (default 5)
  --bounty-eth <x>         each tender's bounty (default 0.0001)
  --relayer-eth <x>        what the relayer should hold after deploy's funding (default 0.01)
  --rpc <url>              JSON-RPC endpoint (or POUW_RPC, else the manifest's rpc)
  --wait                   sleep until an epoch that is due begins, instead of exit status 3
  --yes                    send

Exit status: 0 done (for run: every condition holds); 2 run finished and a condition does not hold;
3 the next epoch is due; 1 failure. Keys are read from their files and written nowhere else; the
Falcon secret keys are read by out/pqsign alone. The record names addresses, transactions, digests,
signatures and public keys only.`;

const SCHEMA = "finchain-pouw.pq3-run/1";
const PQSIGN = path.join(c.root, "out", "pqsign");
const NAMES = { relayer: "pq3-relayer", ecdsa: "pq3-ecdsa", a: "pq3-falcon-a", b: "pq3-falcon-b" };
const FALCON_FILE = (keys, name) => path.join(keys, `${name}.falcon`);
const MIN_LEFT = 1200n; // seconds an epoch must still have for a phase to begin in it
const AUTH_LIFETIME = 3600n; // seconds a signed authorization stays good
const MAGIC = "0x024ad318"; // ERC-7913: a valid signature
const loadBuild = (rel) => c.readJson(path.join(c.root, rel));
const plain = (x) => JSON.parse(JSON.stringify(x, (_, v) => (typeof v === "bigint" ? v.toString() : v)));
const eth = (wei) => `${ethers.formatEther(wei)} ETH`;

function signerOf(cred) {
  return cred.kind === "ecdsa" ? cred.address : ethers.concat([cred.verifier, cred.pointer]);
}

/// The credentials of the run: the ECDSA test key and the two ETHFALCON keys, each able to sign a digest.
function credentials(keys, state) {
  const wallet = new ethers.Wallet(c.readKeyFile(c.keyFileOf(keys, NAMES.ecdsa)));
  const ecdsa = { id: "ecdsa", kind: "ecdsa", scheme: "ECDSA secp256k1", address: wallet.address, sign: (d) => wallet.signingKey.sign(d).serialized };
  const falconOf = (id) => {
    const file = FALCON_FILE(keys, NAMES[id]);
    const stored = state?.falcon?.[id];
    return {
      id, kind: "falcon", scheme: "ETHFALCON-512", file, publicKey: fs.readFileSync(`${file}.pub`, "utf8").trim(),
      verifier: state?.contracts?.verifier?.address ?? null, pointer: stored?.pointer ?? null,
      sign: (d) => {
        const sm = execFileSync(PQSIGN, ["sign", file, d], { encoding: "utf8" }).trim();
        return falcon.erc7913Signature(sm, d);
      },
    };
  };
  return { ecdsa, a: falconOf("a"), b: falconOf("b") };
}

/// The name of the contract error behind a refused call, through the account's CallFailed wrapper.
function refusalOf(e, interfaces) {
  const data = [e?.data, e?.info?.error?.data, e?.error?.data, e?.info?.error?.data?.data].find((x) => typeof x === "string" && x.startsWith("0x") && x.length >= 10);
  if (!data) return { name: "unknown", reason: e?.reason ?? e?.shortMessage ?? String(e?.message ?? e) };
  if (data.startsWith("0x08c379a0")) return { name: "Error", reason: ethers.AbiCoder.defaultAbiCoder().decode(["string"], `0x${data.slice(10)}`)[0] };
  let d = data;
  for (let depth = 0; depth < 4; depth++) {
    let parsed = null;
    for (const i of interfaces) { try { parsed = i.parseError(d); } catch { parsed = null; } if (parsed) break; }
    if (!parsed) return { name: "unknown", data: d };
    if (parsed.name !== "CallFailed") return { name: parsed.name, args: plain([...parsed.args]) };
    d = parsed.args[0];
    if (d.startsWith("0x08c379a0")) return { name: "Error", reason: ethers.AbiCoder.defaultAbiCoder().decode(["string"], `0x${d.slice(10)}`)[0] };
  }
  return { name: "unknown", data: d };
}

async function context(opts) {
  const manifest = c.readJson(c.need(opts.manifest, "--manifest"));
  const keys = c.expand(c.need(opts.keys, "--keys"));
  if (c.inRepository(keys)) throw new Error(`${keys} is inside this repository's checkout: keys stay outside it`);
  const out = c.expand(c.need(opts.out, "--out"));
  const rpc = c.need(opts.rpc ?? process.env.POUW_RPC ?? manifest.rpc, "--rpc (or POUW_RPC, or the manifest's rpc)");
  const provider = c.connectRpc(rpc);
  const chainId = Number((await provider.getNetwork()).chainId);
  if (chainId !== Number(manifest.chainId)) throw new Error(`the endpoint is chain ${chainId}; the manifest is of chain ${manifest.chainId}`);
  const need = (k, v) => { if (!v) throw new Error(`the manifest names no ${k}`); return v; };
  const addresses = {
    policy: need("GenesisPolicyV2", manifest.contracts?.GenesisPolicyV2),
    ledger: need("GenesisLedgerV2", manifest.contracts?.GenesisLedgerV2),
    adapter: need("TenderAdapter8414V2", manifest.contracts?.TenderAdapter8414V2),
    taskToken: need("ERC-8414 contract", manifest.external?.taskToken8414?.address),
  };
  const policy = new ethers.Contract(addresses.policy, v2.abi.policy, provider);
  const ledger = new ethers.Contract(addresses.ledger, v2.abi.ledger, provider);
  const adapter = new ethers.Contract(addresses.adapter, v2.abi.adapter, provider);
  const taskToken = new ethers.Contract(addresses.taskToken, TENDER_ABI, provider);
  const accountBuild = loadBuild("build/v2/PQWorkAccount.json");
  const verifierBuild = loadBuild("build/pq/ZKNOX_ethfalcon.json");
  const statePath = path.join(out, "pq3-state.json");
  let state = fs.existsSync(statePath) ? c.readJson(statePath) : null;
  if (state && (state.ledger !== addresses.ledger || state.chainId !== chainId)) throw new Error(`${statePath} belongs to another deployment`);
  return { opts, manifest, keys, out, rpc, provider, chainId, addresses, policy, ledger, adapter, taskToken, accountBuild, verifierBuild, statePath, state };
}

function journalOf(ctx) {
  fs.mkdirSync(ctx.out, { recursive: true });
  const file = path.join(ctx.out, "pq3-journal.jsonl");
  return (e) => fs.appendFileSync(file, `${JSON.stringify(plain({ at: new Date().toISOString(), ...e }))}\n`);
}

/// Send once: a step whose transaction was taken is waited for and never sent again.
function sender(ctx, journal) {
  const save = () => c.writeJson(ctx.statePath, ctx.state);
  const send = async (step, make, extra = {}) => {
    ctx.state.txs ??= {};
    const known = ctx.state.txs[step];
    if (known?.status === 1) return { rc: await ctx.provider.getTransactionReceipt(known.hash), again: true };
    if (known?.hash && known.status === undefined) {
      // taken before an interruption: waited for if the chain has it, sent again only if it was dropped
      let rc = await ctx.provider.getTransactionReceipt(known.hash);
      if (!rc && (await ctx.provider.getTransaction(known.hash))) rc = await ctx.provider.waitForTransaction(known.hash);
      if (rc) return finish(step, rc, extra);
    }
    const tx = await make();
    ctx.state.txs[step] = { hash: tx.hash, from: tx.from, nonce: tx.nonce, ...extra };
    save();
    journal({ event: "taken", step, hash: tx.hash, from: tx.from, nonce: tx.nonce, ...extra });
    const rc = await tx.wait();
    return finish(step, rc, extra);
  };
  const finish = async (step, rc, extra) => {
    const raw = await ctx.provider.send("eth_getTransactionReceipt", [rc.hash]);
    const tx = await ctx.provider.getTransaction(rc.hash);
    const l1 = Object.fromEntries(Object.entries(raw).filter(([k]) => k.startsWith("l1")).map(([k, v]) => [k, typeof v === "string" && v.startsWith("0x") ? BigInt(v).toString() : v]));
    ctx.state.txs[step] = {
      ...ctx.state.txs[step], status: rc.status, block: rc.blockNumber, gasUsed: rc.gasUsed.toString(), effectiveGasPrice: (rc.gasPrice ?? 0n).toString(),
      l2Fee: (rc.gasUsed * (rc.gasPrice ?? 0n)).toString(), calldataBytes: ethers.dataLength(tx.data), l1, ...extra,
    };
    save();
    journal({ event: rc.status === 1 ? "confirmed" : "failed", step, hash: rc.hash, block: rc.blockNumber, gasUsed: rc.gasUsed });
    if (rc.status !== 1) throw new Error(`${step}: the transaction ${rc.hash} failed`);
    console.log(`  ${step}: ${rc.hash} in block ${rc.blockNumber}, gas ${rc.gasUsed}`);
    return { rc, again: false };
  };
  return { send, save };
}

async function balances(ctx, entries) {
  const out = {};
  for (const [name, address] of entries) out[name] = address ? await ctx.provider.getBalance(address) : null;
  return out;
}

const fileExists = (f) => fs.existsSync(f);

async function plan(ctx) {
  const k = ctx.keys;
  const have = (name) => fileExists(path.join(k, `${name}.address`));
  const steward = await ctx.policy.steward();
  const stewardMine = have(ctx.opts.steward) ? c.addressOf(k, ctx.opts.steward) : null;
  const demander = have(ctx.opts.demander) ? c.addressOf(k, ctx.opts.demander) : null;
  const relayer = have(NAMES.relayer) ? c.addressOf(k, NAMES.relayer) : null;
  const now = BigInt((await ctx.provider.getBlock("latest")).timestamp);
  const epoch = await ctx.policy.currentEpoch();
  const end = await ctx.policy.epochEnd(epoch);
  const bal = await balances(ctx, [["steward", stewardMine], ["demander", demander], ["relayer", relayer]]);
  const lines = [
    `deployment ${ctx.manifest.name} on chain ${ctx.chainId}: ledger ${ctx.addresses.ledger}, ERC-8414 contract ${ctx.addresses.taskToken}`,
    `epoch ${epoch}, ${end - now} s left; epochs of ${await ctx.policy.epochDuration()} s`,
    `steward on chain ${steward}; key ${ctx.opts.steward}: ${stewardMine ?? "missing"}${stewardMine && stewardMine !== steward ? "  (NOT the steward)" : ""}, ${bal.steward === null ? "-" : eth(bal.steward)}`,
    `demander ${ctx.opts.demander}: ${demander ?? "missing"}${demander ? `, admitted ${await ctx.policy.isAdmitted(demander)}, operator ${await ctx.policy.operatorOf(demander)}, ${eth(bal.demander)}` : ""}`,
    `relayer ${NAMES.relayer}: ${relayer ?? "missing"}${relayer ? `, ${eth(bal.relayer)}` : ""}`,
    `ECDSA credential ${NAMES.ecdsa}: ${have(NAMES.ecdsa) ? c.addressOf(k, NAMES.ecdsa) : "missing"}`,
    `ETHFALCON keys: A ${fileExists(`${FALCON_FILE(k, NAMES.a)}.pub`) ? "present" : "missing"}, B ${fileExists(`${FALCON_FILE(k, NAMES.b)}.pub`) ? "present" : "missing"}; signer out/pqsign ${fileExists(PQSIGN) ? "built" : "not built"}`,
  ];
  const st = ctx.state;
  if (st?.contracts?.account) {
    lines.push(`account ${st.contracts.account.address}: generation ${st.progress?.generation ?? "?"}, admitted from epoch ${st.admission?.fromEpoch}, phases done: ${Object.keys(st.phases ?? {}).join(", ") || "none"}`);
  }
  const next = !relayer || !st?.contracts?.account ? (relayer ? "deploy" : "keys") : (st.done ? "nothing: the run is complete" : "run");
  lines.push(`next step: ${next}`);
  for (const l of lines) console.log(l);
  if (stewardMine && stewardMine !== steward) return 1;
  return 0;
}

async function keysStep(ctx) {
  const k = ctx.keys;
  if (!fileExists(PQSIGN)) {
    const b = spawnSync("bash", [path.join(c.root, "tools", "pqsign", "build.sh")], { encoding: "utf8" });
    if (b.status !== 0) throw new Error(`tools/pqsign/build.sh failed (a C compiler, cc, is needed): ${b.stderr || b.stdout}`);
  }
  const made = spawnSync(process.execPath, [path.join(c.root, "scripts", "keys.js"), k, NAMES.relayer, NAMES.ecdsa], { encoding: "utf8" });
  if (made.status !== 0) throw new Error(`scripts/keys.js: ${made.stderr || made.stdout}`);
  process.stdout.write(made.stdout);
  for (const id of ["a", "b"]) {
    const file = FALCON_FILE(k, NAMES[id]);
    if (!fileExists(file)) execFileSync(PQSIGN, ["keygen", file], { stdio: ["ignore", "ignore", "inherit"] });
    const pk = fs.readFileSync(`${file}.pub`, "utf8").trim();
    console.log(`  ${NAMES[id].padEnd(16)} ETHFALCON-512 public key ${pk.slice(0, 18)}... (${ethers.dataLength(pk)} bytes, keccak ${ethers.keccak256(pk).slice(0, 18)}...)`);
  }
  console.log(`fund ${NAMES.relayer} through the steward with: node scripts/pq3-run.js deploy ... --yes`);
  return 0;
}

async function deploy(ctx, yes) {
  const k = ctx.keys;
  const journal = journalOf(ctx);
  const steward = c.walletOf(k, ctx.opts.steward, ctx.provider);
  const relayer = c.walletOf(k, NAMES.relayer, ctx.provider);
  const onchainSteward = await ctx.policy.steward();
  if (onchainSteward !== steward.address) throw new Error(`the policy's steward is ${onchainSteward}; the key ${ctx.opts.steward} is ${steward.address}`);
  const creds = credentials(k, ctx.state);
  const operator = Number(ctx.opts.operator ?? 5);
  if (!Number.isInteger(operator) || operator < 1) throw new Error("--operator is a whole number from 1");
  const demander = c.addressOf(k, ctx.opts.demander);
  if (!(await ctx.policy.isAdmitted(demander)) || (await ctx.policy.operatorOf(demander)) === 0n) {
    throw new Error(`the demander ${ctx.opts.demander} ${demander} is not admitted and declared on this deployment: its tenders would not count`);
  }
  const target = ethers.parseEther(String(ctx.opts["relayer-eth"] ?? "0.01"));
  const have = await ctx.provider.getBalance(relayer.address);
  const fund = have < target ? target - have : 0n;
  const steps = [
    fund > 0n ? `the steward sends ${eth(fund)} to ${NAMES.relayer} ${relayer.address}` : null,
    "the relayer deploys ZKNOX_ethfalcon (build/pq)", "the relayer stores ETHFALCON key A", "the relayer stores ETHFALCON key B",
    `the relayer deploys PQWorkAccount (build/v2) under ${NAMES.ecdsa} ${creds.ecdsa.address}`,
    "the steward admits the account", `the steward declares the account under operator ${operator}`,
  ].filter(Boolean);
  console.log(`plan on chain ${ctx.chainId}, deployment ${ctx.manifest.name}, policy's next epoch ${await ctx.policy.nextEpoch()}:`);
  for (const s of steps) console.log(`  - ${s}`);
  if (!yes) { console.log("nothing sent: run again with --yes"); return 0; }

  ctx.state ??= {
    schema: SCHEMA, deployment: ctx.manifest.name, chainId: ctx.chainId, ledger: ctx.addresses.ledger, contracts: {}, falcon: {}, txs: {},
    parties: { steward: steward.address, demander, relayer: relayer.address, ecdsaCredential: creds.ecdsa.address },
    operator, createdAt: new Date().toISOString(),
  };
  const { send, save } = sender(ctx, journal);
  if (fund > 0n) await send("fund relayer", () => steward.sendTransaction({ to: relayer.address, value: fund }), { value: fund.toString() });
  const deployed = async (step, b, args, key) => {
    if (ctx.state.contracts[key]?.address) return ctx.state.contracts[key].address;
    const f = new ethers.ContractFactory(b.abi, b.bytecode, relayer);
    const { rc } = await send(step, async () => relayer.sendTransaction(await f.getDeployTransaction(...args)));
    const address = rc.contractAddress;
    const code = await ctx.provider.getCode(address);
    const codeHash = ethers.keccak256(code);
    const buildHash = ethers.keccak256(b.deployedBytecode);
    if (codeHash !== buildHash) throw new Error(`${step}: the code at ${address} is not the build's`);
    ctx.state.contracts[key] = { contract: b.contractName, address, deployTx: rc.hash, block: rc.blockNumber, codeHash };
    save();
    return address;
  };
  const verifierAddress = await deployed("deploy ZKNOX_ethfalcon", ctx.verifierBuild, [], "verifier");
  const verifier = new ethers.Contract(verifierAddress, ctx.verifierBuild.abi, relayer);
  for (const id of ["a", "b"]) {
    if (ctx.state.falcon[id]?.pointer) continue;
    const { setKeyArgument } = falcon.onchainKey(creds[id].publicKey);
    // the pointer setKey returns is the contract it creates, whose code is 0x00 and the key (SSTORE2)
    const step = `store key ${id.toUpperCase()}`;
    ctx.state.falcon[id] ??= {};
    ctx.state.falcon[id].expectedPointer ??= ethers.getAddress(await verifier.setKey.staticCall(setKeyArgument));
    save();
    const { rc } = await send(step, () => verifier.setKey(setKeyArgument));
    const pointer = ctx.state.falcon[id].expectedPointer;
    const stored = await ctx.provider.getCode(pointer, rc.blockNumber);
    if (stored.toLowerCase() !== ethers.concat(["0x00", setKeyArgument]).toLowerCase()) throw new Error(`${step}: the code at ${pointer} is not key ${id.toUpperCase()}`);
    ctx.state.falcon[id] = { name: NAMES[id], publicKey: creds[id].publicKey, publicKeyHash: ethers.keccak256(creds[id].publicKey), pointer, setKeyTx: rc.hash, block: rc.blockNumber };
    save();
  }
  const accountAddress = await deployed("deploy PQWorkAccount", ctx.accountBuild, [creds.ecdsa.address], "account");
  const policy = ctx.policy.connect(steward);
  if (!ctx.state.admission) {
    const { rc } = await send("admit the account", () => policy.setAdmission(accountAddress, true), { party: accountAddress });
    await send(`declare the account under operator ${operator}`, () => policy.declareOperator(accountAddress, operator), { party: accountAddress });
    const fromEpoch = Number(await ctx.policy.nextEpoch({ blockTag: rc.blockNumber }));
    ctx.state.admission = { operator, fromEpoch, block: rc.blockNumber, startsAt: c.iso(await ctx.policy.epochStart(fromEpoch)) };
    ctx.state.accountBalanceAtStart = (await ctx.provider.getBalance(accountAddress)).toString();
    save();
  }
  console.log(`account ${accountAddress}, admitted and under operator ${operator} from epoch ${ctx.state.admission.fromEpoch} (${ctx.state.admission.startsAt}); then: node scripts/pq3-run.js run ... --yes --wait`);
  return 0;
}

async function runStep(ctx, yes, wait) {
  const st = ctx.state;
  if (!st?.contracts?.account || !st.admission) throw new Error("deploy first: node scripts/pq3-run.js deploy ... --yes");
  if (!yes) { console.log("the run sends the transactions of docs/pq3.md 8: run again with --yes"); return 0; }
  const k = ctx.keys;
  const journal = journalOf(ctx);
  const { send, save } = sender(ctx, journal);
  const relayer = c.walletOf(k, NAMES.relayer, ctx.provider);
  const demander = c.walletOf(k, ctx.opts.demander, ctx.provider);
  const account = new ethers.Contract(st.contracts.account.address, ctx.accountBuild.abi, relayer);
  const verifier = new ethers.Contract(st.contracts.verifier.address, ctx.verifierBuild.abi, ctx.provider);
  const tt = ctx.taskToken.connect(demander);
  const adapter = ctx.adapter.connect(demander);
  const creds = credentials(k, st);
  const interfaces = [account.interface, new ethers.Interface(TENDER_ABI)];
  const bounty = ethers.parseEther(String(ctx.opts["bounty-eth"] ?? st.bountyEth ?? "0.0001"));
  st.bountyEth = ethers.formatEther(bounty);
  st.phases ??= {};
  st.probes ??= {};
  st.costs ??= {};
  st.tenders ??= {};

  const now = async () => BigInt((await ctx.provider.getBlock("latest")).timestamp);
  /// The epoch a phase may begin in: not before `after`, with MIN_LEFT seconds still to go.
  const epochFor = async (after) => {
    for (;;) {
      const e = await ctx.policy.currentEpoch();
      const t = await now();
      if (e >= after && (await ctx.policy.epochEnd(e)) - t >= MIN_LEFT) return e;
      const due = e >= after ? e + 1n : after;
      const start = await ctx.policy.epochStart(due);
      if (!wait) {
        console.log(`the next phase is due in epoch ${due}, from ${c.iso(start)}: run this again then, or with --wait`);
        save();
        return null;
      }
      const ms = Number(start - t + 20n) * 1000;
      console.log(`waiting ${Math.ceil(ms / 1000)} s for epoch ${due} (${c.iso(start)})`);
      await c.sleep(Math.max(ms, 5000));
    }
  };

  /// One authorized call of the account, sent by the relayer; its costs are recorded.
  const act = async (step, cred, target, data) => {
    if (st.costs[step]) return st.costs[step];
    if (cred.kind === "falcon" && !cred.pointer) throw new Error(`${cred.id}: no stored key`);
    let auth = st.txs?.[step]?.authorization;
    if (!auth) {
      const g = await account.generation();
      const n = await account.nonce();
      const deadline = (await now()) + AUTH_LIFETIME;
      const digest = await account.digestOf(g, n, target, 0, data, deadline);
      auth = { generation: g.toString(), nonce: n.toString(), deadline: deadline.toString(), digest, signature: cred.sign(digest), credential: cred.id };
      if ((await account.signer()).toLowerCase() !== ethers.hexlify(signerOf(cred)).toLowerCase()) throw new Error(`${step}: the account's credential is not ${cred.id}'s`);
    }
    const { rc } = await send(step, () => account.execute(target, 0, data, auth.deadline, auth.signature), { authorization: auth });
    const ev = rc.logs.map((l) => { try { return account.interface.parseLog(l); } catch { return null; } }).find((x) => x?.name === "Executed");
    const t = st.txs[step];
    st.costs[step] = {
      step, scheme: cred.scheme, credential: cred.id, signatureBytes: ethers.dataLength(auth.signature), verificationGas: ev.args.verificationGas.toString(),
      transactionGas: t.gasUsed, calldataBytes: t.calldataBytes, l2FeeWei: t.l2Fee, l1FeeWei: t.l1?.l1Fee ?? null, l1GasUsed: t.l1?.l1GasUsed ?? null,
      transaction: rc.hash, block: rc.blockNumber,
    };
    save();
    return st.costs[step];
  };

  /// A call the account must refuse: signed by `cred`, at the given generation, checked without sending.
  const refused = async (label, cred, target, data, { generation, signature = null, deadline = null, nonce = null } = {}) => {
    if (st.probes[label]?.refusedWith) return st.probes[label];
    const g = generation ?? await account.generation();
    const n = nonce ?? await account.nonce();
    const dl = deadline ?? (await now()) + AUTH_LIFETIME;
    const digest = await account.digestOf(g, n, target, 0, data, dl);
    const sig = signature ?? cred.sign(digest);
    const block = await ctx.provider.getBlockNumber();
    let refusal = null;
    try { await account.execute.staticCall(target, 0, data, dl, sig, { blockTag: block }); } catch (e) { refusal = refusalOf(e, interfaces); }
    st.probes[label] = { label, credential: cred.id, generation: g.toString(), nonce: n.toString(), deadline: dl.toString(), digest, signature: sig, block, refusedWith: refusal?.name ?? null };
    save();
    if (refusal?.name !== "BadSignature") throw new Error(`${label}: expected the account to refuse with BadSignature, got ${refusal ? refusal.name : "no refusal"}`);
    console.log(`  ${label}: refused (BadSignature) at block ${block}`);
    return st.probes[label];
  };

  const mintAndFund = async (id) => {
    const t = st.tenders[id] ??= {};
    if (t.tokenId === undefined) {
      const label = `pq3 ${ctx.manifest.name} ${st.contracts.account.address} tender ${id}`;
      const terms = { asset: ethers.ZeroAddress, rewardPerCompletion: bounty, maxCompletions: 0, submitBy: 0, settleBy: 0, epochLength: 0, maxCompletionsPerEpoch: 0, judgmentWindow: 3600 };
      const { rc } = await send(`tender ${id}: mint`, () => tt.mintTask(demander.address, demander.address, demander.address, ethers.id(`${label} td`), ethers.id(`${label} task`), `data:,${encodeURIComponent(label)}`, terms));
      const transfer = rc.logs.map((l) => { try { return tt.interface.parseLog(l); } catch { return null; } }).find((x) => x?.name === "Transfer" && x.args.from === ethers.ZeroAddress);
      t.tokenId = transfer.args.tokenId.toString();
      t.label = label;
      save();
    }
    if ((await tt.escrowBalanceOf(t.tokenId)) < bounty && (await tt.completionsOf(t.tokenId)) === 0n) {
      await send(`tender ${id}: fund`, () => tt.fundTask(t.tokenId, bounty, { value: bounty }), { value: bounty.toString() });
    }
    return t;
  };
  const submitData = (id) => tt.interface.encodeFunctionData("submitFulfillment", [st.tenders[id].tokenId, ethers.id(`${st.tenders[id].label} result`), `data:,${encodeURIComponent(`${st.tenders[id].label} result`)}`]);
  const settle = async (id, cred) => {
    const t = st.tenders[id];
    await act(`tender ${id}: submit`, cred, ctx.addresses.taskToken, submitData(id));
    if (t.submissionId === undefined) {
      const count = await tt.submissionCountOf(t.tokenId);
      for (let s = count; s >= 1n; s--) {
        if ((await tt.submissionOf(t.tokenId, s)).fulfiller === st.contracts.account.address) { t.submissionId = s.toString(); break; }
      }
      save();
    }
    const { rc } = await send(`tender ${id}: accept`, () => tt.acceptFulfillment(t.tokenId, t.submissionId));
    if (t.fulfiller === undefined) {
      // paid or credited: the accepting transaction's own events say which (ERC-8414 PayoutCredited)
      const evs = rc.logs.map((l) => { try { return tt.interface.parseLog(l); } catch { return null; } }).filter(Boolean);
      const accepted = evs.find((x) => x.name === "FulfillmentAccepted");
      t.fulfiller = accepted.args.fulfiller;
      t.credited = evs.some((x) => x.name === "PayoutCredited");
      t.paid = t.credited ? "0" : accepted.args.reward.toString();
      save();
    }
    const confirmed = await send(`tender ${id}: confirm`, () => adapter.confirm(t.tokenId, t.submissionId));
    if (t.receiptId === undefined) {
      const ev = confirmed.rc.logs.map((l) => { try { return adapter.interface.parseLog(l); } catch { return null; } }).find((x) => x?.name === "TenderConfirmed");
      t.receiptId = ev.args.receiptId.toString();
      t.receipt = plain(v2.plainReceipt(await ctx.ledger.receipt(t.receiptId)));
      t.status = plain(v2.plainStatus(await ctx.ledger.status(t.receiptId)));
      t.statusName = v2.INELIGIBLE_NAME[Number(t.status.ineligible)];
      const s = await tt.submissionOf(t.tokenId, t.submissionId);
      t.submission = { fulfiller: s.fulfiller, resultHash: s.resultHash, status: Number(s.status) };
      save();
    }
    console.log(`  tender ${id}: token ${t.tokenId}, submission ${t.submissionId}, receipt ${t.receiptId} in epoch ${t.receipt.epoch} (${t.statusName}), paid ${t.paid} wei`);
    return t;
  };
  const rotate = async (step, from, to) => {
    await act(step, from, st.contracts.account.address, account.interface.encodeFunctionData("changeCredential", [signerOf(to)]));
    st.progress = { generation: (await account.generation()).toString(), credential: to.id };
    save();
  };

  // phase 1: a tender under ECDSA, from the epoch the admission is in force
  if (!st.phases.p1?.done) {
    const e = await epochFor(BigInt(st.admission.fromEpoch));
    if (e === null) return 3;
    console.log(`phase 1, epoch ${e}: a tender under ECDSA`);
    await mintAndFund(1);
    const t1 = await settle(1, creds.ecdsa);
    st.phases.p1 = { epoch: t1.receipt.epoch, done: true };
    save();
  }
  // phase 2: the entitlement of phase 1's epoch, ECDSA hands over to key A, the old key refused, a tender under key A
  if (!st.phases.p2?.done) {
    const e = await epochFor(BigInt(st.phases.p1.epoch) + 1n);
    if (e === null) return 3;
    console.log(`phase 2, epoch ${e}: the entitlement of epoch ${st.phases.p1.epoch}, the change to key A, a tender under key A`);
    if (!st.phases.p2?.allocationBefore) {
      const block = await ctx.provider.getBlockNumber();
      st.phases.p2 = { allocationBefore: { epoch: st.phases.p1.epoch, block, points: (await ctx.ledger.allocation(st.phases.p1.epoch, st.contracts.account.address, { blockTag: block })).toString() } };
      save();
    }
    await rotate("change to key A", creds.ecdsa, creds.a);
    await mintAndFund(2);
    await refused("the old ECDSA key, generation 2", creds.ecdsa, ctx.addresses.taskToken, submitData(2));
    await refused("the old ECDSA key, generation 1", creds.ecdsa, ctx.addresses.taskToken, submitData(2), { generation: 1n });
    const t2 = await settle(2, creds.a);
    st.phases.p2 = { ...st.phases.p2, epoch: t2.receipt.epoch, done: true };
    save();
  }
  // phase 3: key A rotates to key B, key A refused, a tender under key B, and what must not happen twice
  if (!st.phases.p3?.done) {
    const e = await epochFor(BigInt(st.phases.p2.epoch) + 1n);
    if (e === null) return 3;
    console.log(`phase 3, epoch ${e}: the change to key B, a tender under key B, the checks`);
    await rotate("change to key B", creds.a, creds.b);
    await mintAndFund(3);
    await refused("the old key A, generation 3", creds.a, ctx.addresses.taskToken, submitData(3));
    await refused("the old key A, generation 2", creds.a, ctx.addresses.taskToken, submitData(3), { generation: 2n });
    await settle(3, creds.b);
    const used = st.txs["tender 3: submit"].authorization;
    await refused("key B's own signature, sent again", creds.b, ctx.addresses.taskToken, submitData(3),
      { generation: BigInt(used.generation), nonce: BigInt(used.nonce), deadline: BigInt(used.deadline), signature: used.signature });
    // a second confirmation of tender 2 returns its receipt, records none
    if (!st.phases.p3?.secondConfirmation) {
      const t2 = st.tenders[2];
      const countBefore = await ctx.ledger.receiptCount();
      const { rc } = await send("tender 2: confirm again", () => adapter.confirm(t2.tokenId, t2.submissionId));
      const ev = rc.logs.map((l) => { try { return adapter.interface.parseLog(l); } catch { return null; } }).find((x) => x?.name === "TenderConfirmed");
      const recorded = rc.logs.map((l) => { try { return ctx.ledger.interface.parseLog(l); } catch { return null; } }).filter((x) => x?.name === "ReceiptRecorded").length;
      st.phases.p3 = { ...(st.phases.p3 ?? {}), secondConfirmation: { transaction: rc.hash, block: rc.blockNumber, receiptId: ev.args.receiptId.toString(), receiptsRecorded: recorded,
        receiptCountBefore: countBefore.toString(), receiptCountAfter: (await ctx.ledger.receiptCount({ blockTag: rc.blockNumber })).toString() } };
      save();
    }
    // a second acceptance of tender 2 is refused by the ERC-8414 contract
    if (!st.phases.p3?.secondAcceptance) {
      const t2 = st.tenders[2];
      const block = await ctx.provider.getBlockNumber();
      let refusal = null;
      try { await tt.acceptFulfillment.staticCall(t2.tokenId, t2.submissionId, { blockTag: block }); } catch (e) { refusal = refusalOf(e, interfaces); }
      st.phases.p3 = { ...st.phases.p3, secondAcceptance: { block, refused: refusal !== null, reason: refusal?.reason ?? refusal?.name ?? null } };
      save();
    }
    st.phases.p3 = { ...st.phases.p3, epoch: st.tenders[3].receipt.epoch, done: true };
    save();
  }
  return report(ctx, account, verifier);
}

/// The checks of the acceptance, read from the chain at one block, and the record.
async function report(ctx, account, verifier) {
  const st = ctx.state;
  const block = await ctx.provider.getBlockNumber();
  const at = { blockTag: block };
  const addr = st.contracts.account.address;
  const receipts = {};
  for (const id of [1, 2, 3]) receipts[id] = plain(v2.plainReceipt(await ctx.ledger.receipt(st.tenders[id].receiptId, at)));
  const allocationAfter = (await ctx.ledger.allocation(st.phases.p1.epoch, addr, at)).toString();
  const balance = await ctx.provider.getBalance(addr, block);
  const bounty = ethers.parseEther(st.bountyEth);
  const b = st.txs["tender 3: submit"].authorization;
  const direct = await verifier["verify(bytes,bytes32,bytes)"](st.falcon.b.pointer, b.digest, b.signature, at);
  const sc = st.phases.p3.secondConfirmation;
  const checks = [
    ["the account is the fulfiller, the payee and the receipt's worker of all three tenders",
      [1, 2, 3].every((i) => st.tenders[i].submission.fulfiller === addr && st.tenders[i].fulfiller === addr && receipts[i].worker === addr && BigInt(st.tenders[i].paid) === bounty)],
    ["the three tenders were done under ECDSA, key A and key B, each in a later epoch than the one before",
      st.costs["tender 1: submit"].credential === "ecdsa" && st.costs["tender 2: submit"].credential === "a" && st.costs["tender 3: submit"].credential === "b"
        && BigInt(st.phases.p2.epoch) > BigInt(st.phases.p1.epoch) && BigInt(st.phases.p3.epoch) > BigInt(st.phases.p2.epoch)],
    ["after each change, the old credential's fresh authorizations are refused, for the current generation and the one before",
      ["the old ECDSA key, generation 2", "the old ECDSA key, generation 1", "the old key A, generation 3", "the old key A, generation 2"].every((l) => st.probes[l]?.refusedWith === "BadSignature")],
    ["a signature used once is refused when sent again", st.probes["key B's own signature, sent again"]?.refusedWith === "BadSignature"],
    ["the receipts from before each change are unchanged and still the account's",
      JSON.stringify(receipts[1]) === JSON.stringify(st.tenders[1].receipt) && JSON.stringify(receipts[2]) === JSON.stringify(st.tenders[2].receipt)],
    [`the entitlement of epoch ${st.phases.p1.epoch}, read before the first change, is unchanged`, allocationAfter === st.phases.p2.allocationBefore.points],
    ["a second confirmation returns the receipt that exists and records none",
      sc.receiptId === st.tenders[2].receiptId && sc.receiptsRecorded === 0 && sc.receiptCountBefore === sc.receiptCountAfter],
    ["a second acceptance is refused, and the account holds one bounty per tender", st.phases.p3.secondAcceptance.refused && balance - BigInt(st.accountBalanceAtStart) === 3n * bounty],
    ["key B's signature verifies under ZKNOX_ethfalcon directly", direct === MAGIC],
    ["the account's nonce counts the five calls it made, and its generation the two changes", (await account.nonce(at)) === 5n && (await account.generation(at)) === 3n],
  ].map(([what, holds]) => ({ what, holds: Boolean(holds) }));
  const order = ["tender 1: submit", "change to key A", "tender 2: submit", "change to key B", "tender 3: submit"];
  const record = {
    schema: SCHEMA,
    recordedAt: new Date().toISOString(),
    client: { version: c.version(), ...c.hostInfo() },
    deployment: { name: ctx.manifest.name, chainId: ctx.chainId, endpoint: c.endpointHost(ctx.rpc), ...ctx.addresses },
    readAt: { block },
    scheme: { primary: "ETHFALCON-512 (Falcon-512, Keccak-256 hash-to-point), ZKNOX ETHFALCON 5d60fa17f98fc1ca5f1791d9145c5d81a18b6152, experimental and unaudited upstream", verifier: st.contracts.verifier },
    account: { ...st.contracts.account, operator: st.operator, admission: st.admission, ecdsaCredential: st.parties.ecdsaCredential },
    falconKeys: st.falcon,
    parties: st.parties,
    bountyEth: st.bountyEth,
    phases: st.phases,
    tenders: st.tenders,
    refusals: st.probes,
    costs: order.map((s) => st.costs[s]),
    transactions: st.txs,
    checks,
    result: checks.every((x) => x.holds) ? "every condition holds" : "a condition does not hold",
  };
  const file = path.join(ctx.out, "pq3-record.json");
  c.writeJson(file, plain(record));
  st.done = checks.every((x) => x.holds);
  c.writeJson(ctx.statePath, st);
  console.log(`checks at block ${block}:`);
  for (const x of checks) console.log(`  ${x.holds ? "holds" : "DOES NOT HOLD"}: ${x.what}`);
  console.log("costs:");
  for (const r of record.costs) console.log(`  ${r.step.padEnd(18)} ${r.scheme.padEnd(16)} signature ${r.signatureBytes} B, verification ${r.verificationGas} gas, transaction ${r.transactionGas} gas, calldata ${r.calldataBytes} B, L1 data fee ${r.l1FeeWei ?? "not in the receipt"} wei`);
  console.log(`written: ${file}`);
  return st.done ? 0 : 2;
}

async function main() {
  const opts = c.parse(process.argv.slice(2), ["yes", "wait"]);
  const step = opts._[0];
  if (opts.help || !step) { console.log(USAGE); return opts.help ? 0 : 1; }
  opts.steward ??= "steward";
  opts.demander ??= "inf-demander";
  const ctx = await context(opts);
  if (step === "plan") return plan(ctx);
  if (step === "keys") return keysStep(ctx);
  if (step === "deploy") return deploy(ctx, Boolean(opts.yes));
  if (step === "run") return runStep(ctx, Boolean(opts.yes), Boolean(opts.wait));
  throw new Error(`unknown step ${step}\n\n${USAGE}`);
}

if (require.main === module) { c.ignoreHangup(); c.run(main, "pq3-run"); }

module.exports = { SCHEMA, NAMES, refusalOf };
