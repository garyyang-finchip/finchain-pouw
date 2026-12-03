#!/usr/bin/env node
// The build of the ERC-8414 reference contract that a deployment on a chain without one deploys
// (release 0.3.8, decisions A91). It is made from the six files under contracts/vendor/erc8414 -
// copies, byte for byte, of the standard's repository at the commit its NOTICE names - by the
// kernel's compiler with the settings of the standard's own profile (foundry.toml at that commit:
// solc 0.8.24, optimizer on, 1 run; the compiler's default EVM version, cancun; the metadata hash
// ipfs) and under the files' paths in the standard's repository (contracts/TaskToken.sol and so on).
// Made so, its runtime code is byte for byte the code of the ERC-8414 contract of the covenant World
// on Finchain Sepolia, 0xfA4ED44c3A06f9087D98BEfb99f69ff43b381908: the code hash the R2b manifest
// records, which test/erc8414.build.test.js holds.
//
//   node scripts/build-erc8414.js           write build/erc8414/TaskToken.json and build-record.json
//   node scripts/build-erc8414.js --check   compile and compare with what is committed; exit 1 on a difference
"use strict";

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { ethers } = require("ethers");

const root = path.join(__dirname, "..");
const VENDOR = "contracts/vendor/erc8414";
const OUT = "build/erc8414";
// the kernel's compiler: the package hardhat.config.js gives 0.8.24
const COMPILER_PACKAGE = "solc";
const COMPILER_VERSION = "0.8.24";
// the file of the vendor directory -> its path in the standard's repository, which the metadata names
const FILES = {
  "TaskToken.sol": "contracts/TaskToken.sol",
  "TaskVault.sol": "contracts/TaskVault.sol",
  "interfaces/IOnchainTaskDocument.sol": "contracts/interfaces/IOnchainTaskDocument.sol",
  "interfaces/ITaskTender.sol": "contracts/interfaces/ITaskTender.sol",
  "interfaces/ITaskToken.sol": "contracts/interfaces/ITaskToken.sol",
  "interfaces/ITaskVerifier.sol": "contracts/interfaces/ITaskVerifier.sol",
};
// the standard's profile, as solc's standard input. The metadata setting is stated as the standard's
// toolchain states it: it is part of the metadata, and so of the code
const SETTINGS = { optimizer: { enabled: true, runs: 1 }, evmVersion: "cancun", metadata: { bytecodeHash: "ipfs" } };
// the ERC-8414 contract of the covenant World on Finchain Sepolia, whose code this build reproduces
const REPRODUCES = {
  chain: "Finchain Sepolia (85422)",
  address: "0xfA4ED44c3A06f9087D98BEfb99f69ff43b381908",
  deployTx: "0x097042f33ef825a9b465280934da4bba92560c7fb024ea4c64d014178d6cd7d9",
  codeHash: "0xc574b6609c02562149e4d847c7e7eeb2941358543e3a1f3f7ba1e34af097a2aa",
  recordedIn: "deployments/finchain-sepolia-r2b.json, external.taskToken8414.codeHash",
};
const CODE_SIZE_LIMIT = 24576;

const sha256 = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
const bytesOf = (hex) => (hex.length - 2) / 2;

/// The commit of the standard the vendor files are copies of, as their NOTICE names it.
function sourceCommit() {
  const m = /^Commit\s+([0-9a-f]{40})\s*$/m.exec(fs.readFileSync(path.join(root, VENDOR, "NOTICE"), "utf8"));
  if (!m) throw new Error(`${VENDOR}/NOTICE names no commit`);
  return m[1];
}

/// The vendor files, each checked against SHA256SUMS before it is compiled.
function sources() {
  const sums = Object.fromEntries(fs.readFileSync(path.join(root, VENDOR, "SHA256SUMS"), "utf8").trim().split("\n")
    .map((l) => l.trim().split(/\s+/)).map(([sum, file]) => [file, sum]));
  const out = {};
  for (const [file, standardPath] of Object.entries(FILES)) {
    const bytes = fs.readFileSync(path.join(root, VENDOR, file));
    if (sums[file] !== sha256(bytes)) throw new Error(`${VENDOR}/${file} is not the file SHA256SUMS pins`);
    out[standardPath] = { file: `${VENDOR}/${file}`, sha256: sums[file], content: bytes.toString("utf8") };
  }
  return out;
}

/// The compiler as installed: its package, the lock file's integrity for it, its full version and the
/// hash of the file that is the compiler.
function compiler() {
  const dir = path.dirname(require.resolve(`${COMPILER_PACKAGE}/package.json`, { paths: [root] }));
  const pkg = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"));
  if (pkg.version !== COMPILER_VERSION) throw new Error(`the package ${COMPILER_PACKAGE} is solc ${pkg.version}, not ${COMPILER_VERSION}`);
  const lock = JSON.parse(fs.readFileSync(path.join(root, "package-lock.json"), "utf8")).packages[`node_modules/${COMPILER_PACKAGE}`];
  const solc = require(path.join(dir));
  return {
    solc,
    record: {
      package: `${pkg.name}@${pkg.version}`,
      resolved: lock.resolved,
      integrity: lock.integrity,
      version: pkg.version,
      fullVersion: solc.version(),
      soljsonSha256: sha256(fs.readFileSync(path.join(dir, "soljson.js"))),
    },
  };
}

/// Compile and return the build and its record, as they are committed.
function make() {
  const src = sources();
  const { solc, record: comp } = compiler();
  const input = {
    language: "Solidity",
    sources: Object.fromEntries(Object.entries(src).map(([p, s]) => [p, { content: s.content }])),
    settings: { ...SETTINGS, outputSelection: { "*": { "*": ["abi", "metadata", "evm.bytecode.object", "evm.deployedBytecode.object", "evm.deployedBytecode.immutableReferences"] } } },
  };
  const output = JSON.parse(solc.compile(JSON.stringify(input)));
  const errors = (output.errors ?? []).filter((e) => e.severity === "error");
  if (errors.length > 0) throw new Error(`compile failed: ${errors.map((e) => e.formattedMessage ?? e.message).join("\n")}`);
  const out = output.contracts["contracts/TaskToken.sol"].TaskToken;
  const metadata = JSON.parse(out.metadata);
  const immutables = Object.values(out.evm.deployedBytecode.immutableReferences ?? {}).flat().map((r) => [r.start, r.length]).sort((x, y) => x[0] - y[0]);
  const build = {
    contractName: "TaskToken",
    sourceName: "contracts/TaskToken.sol",
    compiler: { version: metadata.compiler.version, optimizer: SETTINGS.optimizer, evmVersion: SETTINGS.evmVersion, viaIR: false, bytecodeHash: SETTINGS.metadata.bytecodeHash },
    sources: Object.fromEntries(Object.keys(metadata.sources).sort().map((file) => [file, metadata.sources[file].keccak256])),
    abi: out.abi,
    bytecode: `0x${out.evm.bytecode.object}`,
    deployedBytecode: `0x${out.evm.deployedBytecode.object}`,
    immutableReferences: immutables,
  };
  const buildText = `${JSON.stringify(build, null, 2)}\n`;
  const runtime = bytesOf(build.deployedBytecode);
  const codeHash = ethers.keccak256(build.deployedBytecode);
  const buildRecord = {
    schema: "finchain-pouw.build-record/1",
    what: "The build of the ERC-8414 reference contract that a deployment on a chain without an ERC-8414 contract deploys beside ledger v2 (docs/decisions.md A91). It is the standard's own contract, unmodified, compiled the way the standard's repository compiles it; nothing of the PoUW protocol is in it, and no contract of the protocol imports it.",
    boundary: VENDOR,
    source: {
      repository: "https://github.com/garyyang-finchip/task-token-standard",
      commit: sourceCommit(),
      files: Object.fromEntries(Object.entries(src).map(([p, s]) => [p, { copy: s.file, sha256: s.sha256 }])),
      profile: "foundry.toml of that commit: solc_version 0.8.24, optimizer true, optimizer_runs 1",
    },
    compiler: comp,
    settings: SETTINGS,
    standardInputSha256: sha256(JSON.stringify({ language: input.language, sources: input.sources, settings: SETTINGS })),
    codeSizeLimit: CODE_SIZE_LIMIT,
    contracts: {
      TaskToken: {
        sourceName: build.sourceName,
        constructor: "(string name_, string symbol_)",
        creationCodeBytes: bytesOf(build.bytecode),
        runtimeCodeBytes: runtime,
        underTheCodeSizeLimitBy: CODE_SIZE_LIMIT - runtime,
        immutableValues: immutables.length,
        creationCodeSha256: sha256(Buffer.from(build.bytecode.slice(2), "hex")),
        runtimeCodeSha256: sha256(Buffer.from(build.deployedBytecode.slice(2), "hex")),
        runtimeCodeHash: codeHash,
        buildFile: `${OUT}/TaskToken.json`,
        buildFileSha256: sha256(buildText),
      },
    },
    reproduces: { ...REPRODUCES, matches: codeHash === REPRODUCES.codeHash },
  };
  return { buildText, recordText: `${JSON.stringify(buildRecord, null, 2)}\n`, codeHash };
}

function main() {
  const check = process.argv.includes("--check");
  const { buildText, recordText, codeHash } = make();
  const files = { [`${OUT}/TaskToken.json`]: buildText, [`${OUT}/build-record.json`]: recordText };
  if (check) {
    const differ = Object.entries(files).filter(([f, text]) => !fs.existsSync(path.join(root, f)) || fs.readFileSync(path.join(root, f), "utf8") !== text).map(([f]) => f);
    for (const f of differ) console.log(`differs: ${f}`);
    console.log(differ.length === 0 ? `the committed build is what the sources compile to; runtime code hash ${codeHash}` : "the committed build is not what the sources compile to");
    return differ.length === 0 ? 0 : 1;
  }
  fs.mkdirSync(path.join(root, OUT), { recursive: true });
  for (const [f, text] of Object.entries(files)) { fs.writeFileSync(path.join(root, f), text); console.log(f); }
  console.log(`runtime code hash ${codeHash}${codeHash === REPRODUCES.codeHash ? `: the code of ${REPRODUCES.address} on ${REPRODUCES.chain}` : " - NOT the code of the Sepolia World's contract"}`);
  return 0;
}

if (require.main === module) {
  try { process.exitCode = main(); } catch (e) { console.error(`build-erc8414: ${e.message}`); process.exitCode = 1; }
}

module.exports = { make, REPRODUCES, OUT };
