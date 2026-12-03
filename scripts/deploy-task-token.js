#!/usr/bin/env node
// Deploy the ERC-8414 reference contract from its committed build (build/erc8414/TaskToken.json) on a
// chain that has none, for a deployment of ledger v2 to point its tender adapter and its inference
// module at (release 0.3.8, decisions A91). One transaction, by the steward; the code on chain is read
// back and held to the build, whose runtime code is that of the covenant World's ERC-8414 contract on
// Finchain Sepolia. The record it writes is what scripts/deploy-v2.js --task-token reads.
"use strict";

const fs = require("fs");
const path = require("path");
const { ethers } = require("ethers");
const c = require("./lib/common");
const m2 = require("../client/lib/manifest2");

const BUILD = "build/erc8414/TaskToken.json";
const BUILD_RECORD = "build/erc8414/build-record.json";
const SCHEMA = "finchain-pouw.task-token-deployment/1";
// the creation of the contract, measured on the development network (release 0.3.8): 5,409,000 gas
const GAS_BUDGET = 5_700_000n;

const USAGE = `usage: node scripts/deploy-task-token.js --keys <directory> --chain-id <n> --name <s> --symbol <s> --out <directory> [--yes]

  --keys <directory>  where scripts/keys.js made the keys: steward.key sends the one transaction
  --chain-id <n>      the chain the endpoint must answer for
  --name <s>          the token's ERC-721 name; --symbol <s> its symbol. Constructor arguments, fixed for life
  --steward <name>    the key name of the sender (default: steward)
  --rpc <url>         JSON-RPC endpoint (or POUW_RPC)
  --out <directory>   where task-token.json and a journal go: created; a record that exists is never replaced
  --yes               send the transaction. Without it the plan is checked and printed and nothing is sent

The record (schema ${SCHEMA}) names the contract, the block and the transaction that created it and
its code hash; scripts/deploy-v2.js --task-token <record> takes them as the deployment's ERC-8414
contract. Exit status: 0 planned, or deployed and read back; 2 deployed but the read-back differs; 1 failure.`;

function loadBuild() {
  const file = path.join(c.root, BUILD);
  const build = JSON.parse(fs.readFileSync(file, "utf8"));
  const record = JSON.parse(fs.readFileSync(path.join(c.root, BUILD_RECORD), "utf8"));
  const entry = record.contracts?.TaskToken;
  if (!entry || entry.buildFileSha256 !== c.sha256File(BUILD)) throw new Error(`${BUILD} is not the file ${BUILD_RECORD} records`);
  if (ethers.keccak256(build.deployedBytecode) !== entry.runtimeCodeHash) throw new Error(`${BUILD}: its runtime code is not the code ${BUILD_RECORD} records`);
  return { build, codeHash: entry.runtimeCodeHash, record };
}

async function main() {
  const opts = c.parse(process.argv.slice(2), ["yes"]);
  if (opts.help) { console.log(USAGE); return 0; }
  const keys = c.expand(c.need(opts.keys, "--keys"));
  const chainId = BigInt(c.need(opts["chain-id"], "--chain-id"));
  const name = String(c.need(opts.name, "--name"));
  const symbol = String(c.need(opts.symbol, "--symbol"));
  if (!/^[\x20-\x7e]{1,64}$/.test(name) || !/^[A-Z0-9]{1,11}$/.test(symbol)) throw new Error("--name is up to 64 printable ASCII characters, --symbol up to 11 capital letters and digits");
  const rpc = c.need(opts.rpc ?? process.env.POUW_RPC, "--rpc (or POUW_RPC)");
  const out = c.expand(c.need(opts.out, "--out"));
  const recordPath = path.join(out, "task-token.json");
  if (fs.existsSync(recordPath)) throw new Error(`${recordPath} exists: a contract was deployed from here. Nothing is overwritten; choose another --out`);

  const { build, codeHash } = loadBuild();
  const provider = c.connectRpc(rpc);
  const steward = c.walletOf(keys, opts.steward ?? "steward", provider);
  const network = await provider.getNetwork();
  if (network.chainId !== chainId) throw new Error(`the endpoint answers for chain ${network.chainId}, not ${chainId}`);
  const latest = await provider.getBlock("latest");
  const factory = new ethers.ContractFactory(build.abi, build.bytecode, steward);
  const creation = await factory.getDeployTransaction(name, symbol);
  let estimate;
  try { estimate = await provider.estimateGas({ ...creation, from: steward.address }); } catch (e) {
    throw new Error(`the creation would fail at the endpoint (${e.shortMessage ?? e.message}); nothing was sent`);
  }
  const fees = await provider.getFeeData();
  const feeCap = fees.maxFeePerGas ?? fees.gasPrice ?? 0n;
  const balance = await provider.getBalance(steward.address);
  const nonce = await provider.getTransactionCount(steward.address, "pending");
  const predicted = ethers.getCreateAddress({ from: steward.address, nonce });
  const gwei = (v) => (v === null || v === undefined ? "not given" : `${ethers.formatUnits(v, "gwei")} gwei`);
  console.log([
    `ERC-8414 reference contract on chain ${chainId}, from ${BUILD}`,
    `  endpoint  ${c.endpointHost(rpc)}, latest block ${latest.number} (${c.iso(latest.timestamp)})`,
    `  sender    ${steward.address}  balance ${ethers.formatEther(balance)}  nonce ${nonce}`,
    `  contract  TaskToken("${name}", "${symbol}") at ${predicted}`,
    `  code      ${(build.deployedBytecode.length - 2) / 2} bytes, code hash ${codeHash}`,
    `  gas       estimated ${estimate}; at most ${ethers.formatEther(estimate * feeCap)} at the endpoint's fee cap ${gwei(feeCap)} (a rollup's data fee comes on top)`,
  ].join("\n"));
  if (balance < estimate * feeCap) throw new Error(`the sender holds ${ethers.formatEther(balance)}, less than the gas at the present fee cap; nothing was sent`);
  if (!opts.yes) { console.log("\nplan only: nothing was sent. Run the same command with --yes to deploy."); return 0; }

  c.writableDir(out);
  const journalPath = c.freshPath(out, "task-token").replace(/\.json$/, ".journal.jsonl");
  fs.writeFileSync(journalPath, "", { flag: "wx" });
  const journal = (event) => {
    const line = JSON.stringify(require("../client/lib/genesis").jsonable({ at: new Date().toISOString(), ...event }));
    console.error(`  journal: ${line}`);
    fs.appendFileSync(journalPath, `${line}\n`);
  };
  const contract = await factory.deploy(name, symbol, { nonce, gasLimit: (estimate * 12n) / 10n });
  const tx = contract.deploymentTransaction();
  const entry = { step: "deploy TaskToken", txHash: tx.hash, from: tx.from, nonce: tx.nonce, address: await contract.getAddress(), status: "submitted" };
  journal({ event: "submitted", ...entry });
  let rc;
  try { rc = await tx.wait(); } catch (e) {
    Object.assign(entry, e.receipt ? { status: "failed", block: e.receipt.blockNumber } : { status: "unknown", error: e.shortMessage ?? e.message });
    journal({ event: entry.status, ...entry });
    throw new Error(`the creation ${tx.hash} is ${entry.status}: look it up by its hash before anything is sent again`);
  }
  Object.assign(entry, { status: "confirmed", block: rc.blockNumber, gasUsed: rc.gasUsed });
  journal({ event: "confirmed", ...entry });

  // the read-back, at the block of the creation: the code is the build's, the constructor's values
  // are the ones given, and the contract's whole history starts in that block
  const at = rc.blockNumber;
  const address = ethers.getAddress(rc.contractAddress ?? entry.address);
  const onChain = ethers.keccak256(await provider.getCode(address, at));
  const token = new ethers.Contract(address, build.abi, provider);
  const [readName, readSymbol] = await Promise.all([token.name({ blockTag: at }), token.symbol({ blockTag: at })]);
  const history = await m2.historyCovered(provider, address, at, tx.hash);
  const checks = [
    { check: "the code on chain is the build's", ok: onChain === codeHash, value: onChain },
    { check: "the name and the symbol are the ones given", ok: readName === name && readSymbol === symbol, value: `${readName} / ${readSymbol}` },
    { check: "the contract's history starts in the block of its creation", ok: history.ok, value: history.detail },
  ];
  const ok = checks.every((x) => x.ok);
  const record = require("../client/lib/genesis").jsonable({
    schema: SCHEMA,
    chainId: Number(chainId),
    endpointHost: c.endpointHost(rpc),
    recordedAt: new Date().toISOString(),
    ok,
    contract: "TaskToken",
    address,
    deployBlock: at,
    deployTx: tx.hash,
    codeHash: onChain,
    constructor: { name, symbol },
    deployer: steward.address,
    gasUsed: rc.gasUsed,
    build: { file: BUILD, sha256: c.sha256File(BUILD), buildRecord: BUILD_RECORD, buildRecordSha256: c.sha256File(BUILD_RECORD) },
    client: { name: "finchain-pouw", version: c.version() },
    checks,
  });
  c.createJson(recordPath, record);
  for (const x of checks) console.log(`  ${x.ok ? "ok  " : "FAIL"} ${x.check}`);
  console.log(`\n${ok ? "DEPLOYED" : "DEPLOYED, BUT THE READ-BACK DIFFERS"}: TaskToken at ${address}, block ${at}, tx ${tx.hash}, gas ${rc.gasUsed}`);
  console.log(`  record  ${recordPath}`);
  console.log(`  journal ${journalPath}`);
  return ok ? 0 : 2;
}

module.exports = { SCHEMA, GAS_BUDGET, loadBuild };

if (require.main === module) {
  main().then((code) => { process.exitCode = code; }, (e) => { console.error(`deploy-task-token: ${e.message}`); process.exitCode = 1; });
}
