#!/usr/bin/env node
// Add the g1.inference profile to a deployment of ledger v2: deploy its verifier and its module from
// the committed builds (build/v2), publish the committed form of an acceptance fixture set, register
// the profile version with the set's root and the issuer set's root, and write a new manifest that
// names all of it beside the deployment's contracts. The ledger, the policy and the frozen contracts
// are not changed; the deployment's own manifest is not changed either: the new manifest supersedes
// nothing and extends it (docs/production-increment-1.md 5; release 0.2.9, P101).
"use strict";

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { ethers } = require("ethers");
const c = require("./lib/common");
const g = require("../client/lib/genesis");
const m2 = require("../client/lib/manifest2");
const task = require("../client/lib/inference/task");
const commit = require("../client/lib/inference/commit");
const chain = require("../client/lib/inference/chain");

const USAGE = `usage: node scripts/deploy-inference.js --manifest <file> --keys <directory> --set <file> --issuers <a,b,...>
                                        --active-from <epoch> --out <directory> [--admit <name:operator,...>]
                                        [--fund <name:eth,...>] [--base-gmu <n>] [--cap <n>] [--add-version] [--yes]

  --manifest <file>    the manifest of the deployment of ledger v2 the profile is added to (schema
                       finchain-pouw.deployment/2); it is read and left as it is
  --keys <directory>   where scripts/keys.js made the keys: steward.key deploys and registers
  --set <file>         an acceptance fixture set with its references and salts (schema
                       finchain-pouw.fixture-set/1, kind acceptance). Its committed form - documents,
                       content keys and reference commitments, no reference and no salt - is written
                       to <out>/published-set.json, and the set's root is the profile version's
  --issuers <list>     the demanders the version names, as addresses or key names, comma-separated
  --active-from <n>    the first epoch the version applies to (the policy requires one not begun)
  --admit <list>       parties to admit and declare under an operator, from the next epoch, as
                       name:operator (a key name or an address), comma-separated
  --fund <list>        native amounts the steward sends, as name:eth, comma-separated
  --base-gmu <n>       GMU of one task unit (default 50); --cap <n> a worker's GMU per epoch (default 500)
  --add-version        the manifest names the profile's contracts already (a manifest this script
                       wrote): deploy nothing, register a new version of the profile on the same
                       module with a new set - an acceptance set is used up as its references are
                       revealed - and write a manifest whose profile block is the new version, the
                       earlier ones listed under previous
  --steward <name>     the steward's key name (default: steward)
  --rpc <url>          JSON-RPC endpoint (or POUW_RPC, else the manifest's rpc)
  --out <directory>    where manifest.json, published-set.json and the record go; created, never replaced
  --yes                send the transactions; without it the plan is printed and nothing is sent

Exit status: 0 planned, or deployed and read back; 2 deployed but the read-back differs; 1 failure.`;

function taken(file) {
  try { fs.lstatSync(file); return true; } catch (e) { if (e.code === "ENOENT") return false; throw e; }
}

async function main() {
  const opts = c.parse(process.argv.slice(2), ["yes", "add-version"]);
  if (opts.help) { console.log(USAGE); return 0; }
  const manifestPath = c.expand(c.need(opts.manifest, "--manifest"));
  const manifest = c.readJson(manifestPath);
  if (manifest.schema !== m2.MANIFEST_SCHEMA) throw new Error(`${path.basename(manifestPath)}: schema is ${manifest.schema}, expected ${m2.MANIFEST_SCHEMA}`);
  const addVersion = Boolean(opts["add-version"]);
  if (manifest.contracts?.InferenceModuleV1 && !addVersion) throw new Error(`${path.basename(manifestPath)} names an InferenceModuleV1 already: the profile is deployed there (--add-version registers a new version on it)`);
  if (!manifest.contracts?.InferenceModuleV1 && addVersion) throw new Error(`${path.basename(manifestPath)} names no InferenceModuleV1: --add-version needs the manifest a deployment of the profile wrote`);
  const keys = c.expand(c.need(opts.keys, "--keys"));
  const setPath = c.expand(c.need(opts.set, "--set"));
  const out = c.expand(c.need(opts.out, "--out"));
  const activeFrom = Number(c.need(opts["active-from"], "--active-from"));
  if (!Number.isInteger(activeFrom) || activeFrom < 0) throw new Error("--active-from is an epoch number");
  const baseGmu = Number(opts["base-gmu"] ?? 50); const cap = Number(opts.cap ?? 500);
  const rpc = c.need(opts.rpc ?? process.env.POUW_RPC ?? manifest.rpc, "--rpc (or POUW_RPC, or the manifest's rpc)");
  const newManifestPath = path.join(out, "manifest.json");
  if (taken(newManifestPath)) throw new Error(`${newManifestPath} exists; nothing is overwritten: choose another --out`);

  // the set, with every identity, and its committed form
  const spec = task.loadSpec();
  const set = task.loadFixtureSet(setPath, spec);
  if (set.kind !== "acceptance") throw new Error(`${setPath}: kind is ${set.kind}; the profile commits to an acceptance set (a development set has public answers and is never issued)`);
  if (set.fixtures.some((f) => f.reference === undefined || f.reference === null || !f.salt)) throw new Error(`${setPath}: every fixture of an acceptance set needs its reference and its salt here; the committed form is written without them`);
  const issuerNames = String(c.need(opts.issuers, "--issuers")).split(",").map((s) => s.trim()).filter(Boolean);
  const issuerAddresses = issuerNames.map((n) => (ethers.isAddress(n) ? ethers.getAddress(n) : c.addressOf(keys, n)));
  const issuers = commit.issuerSet(issuerAddresses);
  const resolve = (n) => (ethers.isAddress(n) ? ethers.getAddress(n) : c.addressOf(keys, n));
  const pairs = (v, what) => (v === undefined ? [] : String(v).split(",").map((x) => x.trim()).filter(Boolean).map((x) => {
    const [n, value] = x.split(":");
    if (!n || value === undefined) throw new Error(`${what}: ${x} is not name:value`);
    return { name: n, address: resolve(n), value };
  }));
  const admit = pairs(opts.admit, "--admit").map((a) => {
    if (!/^[1-9][0-9]*$/.test(a.value)) throw new Error(`--admit ${a.name}: the operator is a whole number from 1`);
    return { ...a, operator: Number(a.value) };
  });
  const fund = pairs(opts.fund, "--fund").map((f) => {
    if (!/^\d+(\.\d+)?$/.test(f.value)) throw new Error(`--fund ${f.name}: an amount in ETH, such as 0.002`);
    return { ...f, wei: ethers.parseEther(f.value) };
  });

  const provider = c.connectRpc(rpc);
  const { chainId } = await provider.getNetwork();
  if (Number(chainId) !== Number(manifest.chainId)) throw new Error(`the endpoint is chain ${chainId}; the manifest is of chain ${manifest.chainId}`);
  const steward = c.walletOf(keys, opts.steward ?? "steward", provider);
  const policy = new ethers.Contract(manifest.contracts.GenesisPolicyV2, m2.loadBuild("GenesisPolicyV2").abi, steward);
  const onchainSteward = await policy.steward();
  if (onchainSteward !== steward.address) throw new Error(`the policy's steward is ${onchainSteward}; the key given is ${steward.address}`);
  const nextEpoch = Number(await policy.nextEpoch().catch(() => 0n));
  const plan = {
    deployment: manifest.name, chainId: Number(chainId), steward: steward.address, ledger: manifest.contracts.GenesisLedgerV2, policy: manifest.contracts.GenesisPolicyV2,
    taskToken: manifest.external.taskToken8414.address, profile: { name: chain.PROFILE, version: "next", activeFromEpoch: activeFrom, baseGmu, cap, unitSetRoot: set.root, issuerSetRoot: issuers.root, issuers: issuerAddresses },
    set: { name: set.name, sha256: crypto.createHash("sha256").update(fs.readFileSync(setPath)).digest("hex"), fixtures: set.fixtures.length, retired: set.fixtures.filter((f) => f.retired).length },
    admit: admit.map((a) => ({ name: a.name, address: a.address, operator: a.operator, fromEpoch: nextEpoch })),
    fund: fund.map((f) => ({ name: f.name, address: f.address, eth: f.value })),
    transactions: (addVersion ? 1 : 3) + 2 * admit.length + fund.length, nextEpoch,
    ...(addVersion ? { module: manifest.contracts.InferenceModuleV1, replaces: { version: manifest.profiles?.[chain.PROFILE]?.version ?? null, unitSetRoot: manifest.profiles?.[chain.PROFILE]?.unitSetRoot ?? null } } : {}),
  };
  console.log(addVersion
    ? `plan: register a new version of ${chain.PROFILE} on the module ${manifest.contracts.InferenceModuleV1} of ${manifest.name} on chain ${chainId}, from epoch ${activeFrom} (the policy's next epoch is ${nextEpoch}), with ${set.fixtures.length} fixture(s), root ${set.root}, ${issuerAddresses.length} issuer(s), root ${issuers.root}; nothing is deployed`
    : `plan: deploy InferenceVerifierV1 and InferenceModuleV1 beside ${manifest.name} on chain ${chainId}, register ${chain.PROFILE} from epoch ${activeFrom} (the policy's next epoch is ${nextEpoch}) with ${set.fixtures.length} fixture(s), root ${set.root}, ${issuerAddresses.length} issuer(s), root ${issuers.root}`);
  if (activeFrom < nextEpoch) throw new Error(`--active-from ${activeFrom} is before the policy's next epoch ${nextEpoch}: the policy refuses a version for an epoch that has begun`);
  if (!opts.yes) { console.log(JSON.stringify(g.jsonable(plan), null, 2)); console.log("nothing sent (no --yes)"); return 0; }

  fs.mkdirSync(out, { recursive: true });
  const journalPath = path.join(out, `deploy-inference-${c.stamp(new Date())}.journal.jsonl`);
  const journal = (e) => fs.appendFileSync(journalPath, JSON.stringify(g.jsonable(e)) + "\n");
  const track = async (step, tx, extra = {}) => {
    const entry = { step, txHash: tx.hash, from: tx.from, nonce: tx.nonce, ...extra };
    journal({ event: "taken", ...entry });
    const rc = await tx.wait();
    if (rc.status !== 1) { journal({ event: "failed", ...entry, block: rc.blockNumber }); throw new Error(`${step}: the transaction ${tx.hash} failed`); }
    journal({ event: "confirmed", ...entry, block: rc.blockNumber, gasUsed: rc.gasUsed });
    console.log(`  ${step}: tx ${tx.hash} in block ${rc.blockNumber}`);
    return rc;
  };
  const deployed = {};
  const deploy = async (name, args) => {
    const build = m2.loadBuild(name);
    const contract = await new ethers.ContractFactory(build.abi, build.bytecode, steward).deploy(...args);
    const address = await contract.getAddress();
    const rc = await track(`deploy ${name}`, contract.deploymentTransaction(), { address });
    deployed[name] = { contract: name, address, deployTx: rc.hash, block: rc.blockNumber, codeHash: await g.codeHashOf(provider, address) };
    return contract;
  };
  if (!addVersion) {
    await deploy("InferenceVerifierV1", []);
    await deploy("InferenceModuleV1", [manifest.contracts.GenesisLedgerV2, manifest.contracts.GenesisPolicyV2, manifest.external.taskToken8414.address, deployed.InferenceVerifierV1.address, chain.PROFILE]);
  }
  const moduleAddress = addVersion ? manifest.contracts.InferenceModuleV1 : deployed.InferenceModuleV1.address;
  const verifierAddress = addVersion ? manifest.contracts.InferenceVerifierV1 : deployed.InferenceVerifierV1.address;
  const spec1 = {
    name: chain.PROFILE, pool: 1, module: moduleAddress, baseGmu, maxGmuPerWorkerPerEpoch: cap, jobsPerEpoch: 0, activeFromEpoch: activeFrom,
    role: 1, countsUnits: true, unitSetRoot: set.root, issuerSetRoot: issuers.root,
  };
  await track(`register ${chain.PROFILE}`, await policy.registerProfile(spec1));
  for (const a of admit) {
    await track(`admit ${a.name}`, await policy.setAdmission(a.address, true), { party: a.address });
    await track(`declare ${a.name} under operator ${a.operator}`, await policy.declareOperator(a.address, a.operator), { party: a.address });
  }
  for (const f of fund) await track(`fund ${f.name} with ${f.value}`, await steward.sendTransaction({ to: f.address, value: f.wei }), { to: f.address });

  // the read-back
  const versions = await policy.profileVersions(g.profileKey(chain.PROFILE));
  const registered = versions[versions.length - 1];
  const same = registered && registered.module === moduleAddress && registered.unitSetRoot === set.root && registered.issuerSetRoot === issuers.root && registered.countsUnits === true && Number(registered.activeFromEpoch) === activeFrom;
  const published = chain.publishedSet(set, path.join(out, "published-set.json"));
  const newManifest = {
    ...manifest,
    contracts: { ...manifest.contracts, InferenceVerifierV1: verifierAddress, InferenceModuleV1: moduleAddress },
    code: addVersion ? manifest.code : { ...manifest.code, InferenceVerifierV1: entryOf(deployed.InferenceVerifierV1), InferenceModuleV1: entryOf(deployed.InferenceModuleV1) },
    profiles: {
      ...(manifest.profiles ?? {}),
      [chain.PROFILE]: {
        version: Number(registered.version), activeFromEpoch: activeFrom, module: moduleAddress, verifier: verifierAddress,
        baseGmu, maxGmuPerWorkerPerEpoch: cap, unitSetRoot: set.root, issuerSetRoot: issuers.root, issuers: issuerAddresses,
        fixtureSet: { file: "published-set.json", sha256: published.sha256, root: set.root, fixtures: set.fixtures.length },
        settlement: { path: chain.SETTLEMENT_PATH, commitDomain: commit.COMMIT_DOMAIN },
        ...(addVersion ? { previous: [...(manifest.profiles[chain.PROFILE].previous ?? []), (({ version, activeFromEpoch, unitSetRoot, issuerSetRoot, issuers, fixtureSet }) => ({ version, activeFromEpoch, unitSetRoot, issuerSetRoot, issuers, fixtureSet }))(manifest.profiles[chain.PROFILE])] } : {}),
      },
    },
    extends: { name: manifest.name, manifestSha256: crypto.createHash("sha256").update(fs.readFileSync(manifestPath)).digest("hex") },
  };
  c.writeJson(newManifestPath, newManifest);
  const record = { schema: "finchain-pouw.deploy-inference/1", recordedAt: new Date().toISOString(), rpc, plan, deployed, registered: g.jsonable({ ...registered.toObject?.() ?? registered }), readBackAgrees: same, manifest: path.basename(newManifestPath), publishedSet: { file: "published-set.json", sha256: published.sha256 } };
  c.writeJson(path.join(out, "deploy-inference-record.json"), g.jsonable(record));
  console.log(`${same ? `${addVersion ? "version " + Number(registered.version) + " registered" : "deployed"} and read back as registered` : "SENT, BUT THE READ-BACK DIFFERS"}: manifest ${newManifestPath}`);
  return same ? 0 : 2;
}

const entryOf = (d) => ({ contract: d.contract, codeHash: d.codeHash, deployTx: d.deployTx, block: d.block });

main().then((code) => process.exit(code), (e) => { console.error(`deploy-inference: ${e.shortMessage ?? e.message}`); process.exit(1); });
