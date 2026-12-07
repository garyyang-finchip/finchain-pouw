#!/usr/bin/env node
// The builds of the two Falcon-512 verifiers that the PQ-3 rehearsal deploys (docs/pq3.md):
// ZKNOX_ethfalcon, Falcon-512 with the Keccak-256 hash-to-point (ETHFALCON), the verifier of the work
// account's post-quantum credential; and ZKNOX_falcon, Falcon-512 as NIST submitted it, for
// correctness against the NIST test vectors and the comparison of gas. Both are made from the files
// under third_party/ethfalcon - copies, byte for byte, of the ETHFALCON repository at the commit its
// NOTICE names - under the files' paths in that repository, with the settings of its own profile
// (foundry.toml at that commit: optimizer on, 10,000 runs, EVM version cancun) and the compiler of
// ledger v2, solc 0.8.39, where the repository names 0.8.25: the sources say ^0.8.25, and this
// repository carries no other compiler that they allow. No contract of the protocol imports them.
//
//   node scripts/build-ethfalcon.js           write build/pq/ZKNOX_ethfalcon.json, ZKNOX_falcon.json
//                                             and build-record.json
//   node scripts/build-ethfalcon.js --check   compile and compare with what is committed; exit 1 on a difference
"use strict";

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { ethers } = require("ethers");

const root = path.join(__dirname, "..");
const VENDOR = "third_party/ethfalcon";
const OUT = "build/pq";
const COMPILER_PACKAGE = "solc-0.8.39";
const COMPILER_VERSION = "0.8.39";
// the Solidity files of the vendor directory, under their paths in the repository, which the metadata names
const FILES = [
  "src/ZKNOX_ethfalcon.sol", "src/ZKNOX_falcon.sol", "src/ZKNOX_common.sol", "src/ZKNOX_falcon_utils.sol",
  "src/ZKNOX_falcon_core.sol", "src/ZKNOX_NTT_falcon.sol", "src/ZKNOX_HashToPoint.sol", "src/ZKNOX_shake.sol",
  "src/ZKNOX_falcon_encodings.sol", "lib/InterfaceVerifier/src/IVerifier.sol", "lib/sstore2/contracts/SSTORE2.sol",
  "lib/sstore2/contracts/utils/Bytecode.sol",
];
// the remappings the repository's toolchain derives from its lib directory
const REMAPPINGS = ["InterfaceVerifier/=lib/InterfaceVerifier/src/", "sstore2/=lib/sstore2/contracts/"];
const SETTINGS = { optimizer: { enabled: true, runs: 10000 }, evmVersion: "cancun", metadata: { bytecodeHash: "ipfs" }, remappings: REMAPPINGS };
const CONTRACTS = { ZKNOX_ethfalcon: "src/ZKNOX_ethfalcon.sol", ZKNOX_falcon: "src/ZKNOX_falcon.sol" };
const CODE_SIZE_LIMIT = 24576;

const sha256 = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");
const bytesOf = (hex) => (hex.length - 2) / 2;

function sourceCommit() {
  const m = /^Commit\s+([0-9a-f]{40})\s*$/m.exec(fs.readFileSync(path.join(root, VENDOR, "NOTICE"), "utf8"));
  if (!m) throw new Error(`${VENDOR}/NOTICE names no commit`);
  return m[1];
}

/// The hashes SHA256SUMS pins, by file; every vendor file is checked against them, not only the compiled ones.
function pinned() {
  const sums = Object.fromEntries(fs.readFileSync(path.join(root, VENDOR, "SHA256SUMS"), "utf8").trim().split("\n")
    .map((l) => l.trim().split(/\s+/)).map(([sum, file]) => [file, sum]));
  for (const [file, sum] of Object.entries(sums)) {
    if (sha256(fs.readFileSync(path.join(root, VENDOR, file))) !== sum) throw new Error(`${VENDOR}/${file} is not the file SHA256SUMS pins`);
  }
  return sums;
}

function sources(sums) {
  const out = {};
  for (const file of FILES) {
    if (!(file in sums)) throw new Error(`${VENDOR}/${file} is not in SHA256SUMS`);
    out[file] = { sha256: sums[file], content: fs.readFileSync(path.join(root, VENDOR, file), "utf8") };
  }
  return out;
}

function compiler() {
  const dir = path.dirname(require.resolve(`${COMPILER_PACKAGE}/package.json`, { paths: [root] }));
  const pkg = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"));
  if (pkg.version !== COMPILER_VERSION) throw new Error(`the package ${COMPILER_PACKAGE} is solc ${pkg.version}, not ${COMPILER_VERSION}`);
  const lock = JSON.parse(fs.readFileSync(path.join(root, "package-lock.json"), "utf8")).packages[`node_modules/${COMPILER_PACKAGE}`];
  const solc = require(path.join(dir));
  return {
    solc,
    record: {
      package: `${COMPILER_PACKAGE} (${pkg.name}@${pkg.version})`, resolved: lock.resolved, integrity: lock.integrity,
      version: pkg.version, fullVersion: solc.version(), soljsonSha256: sha256(fs.readFileSync(path.join(dir, "soljson.js"))),
    },
  };
}

function make() {
  const sums = pinned();
  const src = sources(sums);
  const { solc, record: comp } = compiler();
  const input = {
    language: "Solidity",
    sources: Object.fromEntries(Object.entries(src).map(([p, s]) => [p, { content: s.content }])),
    settings: { ...SETTINGS, outputSelection: { "*": { "*": ["abi", "metadata", "evm.bytecode.object", "evm.deployedBytecode.object", "evm.deployedBytecode.immutableReferences"] } } },
  };
  const output = JSON.parse(solc.compile(JSON.stringify(input)));
  const errors = (output.errors ?? []).filter((e) => e.severity === "error");
  if (errors.length > 0) throw new Error(`compile failed: ${errors.map((e) => e.formattedMessage ?? e.message).join("\n")}`);
  const files = {};
  const contracts = {};
  for (const [name, sourceName] of Object.entries(CONTRACTS)) {
    const out = output.contracts[sourceName][name];
    const metadata = JSON.parse(out.metadata);
    if (Object.keys(out.evm.deployedBytecode.immutableReferences ?? {}).length !== 0) throw new Error(`${name} has immutables`);
    const build = {
      contractName: name,
      sourceName,
      compiler: { version: metadata.compiler.version, optimizer: SETTINGS.optimizer, evmVersion: SETTINGS.evmVersion, viaIR: false, bytecodeHash: SETTINGS.metadata.bytecodeHash },
      sources: Object.fromEntries(Object.keys(metadata.sources).sort().map((file) => [file, metadata.sources[file].keccak256])),
      abi: out.abi,
      bytecode: `0x${out.evm.bytecode.object}`,
      deployedBytecode: `0x${out.evm.deployedBytecode.object}`,
    };
    const text = `${JSON.stringify(build, null, 2)}\n`;
    const runtime = bytesOf(build.deployedBytecode);
    if (runtime > CODE_SIZE_LIMIT) throw new Error(`${name} is ${runtime} bytes, over the limit of ${CODE_SIZE_LIMIT}`);
    files[`${OUT}/${name}.json`] = text;
    contracts[name] = {
      sourceName,
      constructor: "()",
      creationCodeBytes: bytesOf(build.bytecode),
      runtimeCodeBytes: runtime,
      underTheCodeSizeLimitBy: CODE_SIZE_LIMIT - runtime,
      creationCodeSha256: sha256(Buffer.from(build.bytecode.slice(2), "hex")),
      runtimeCodeSha256: sha256(Buffer.from(build.deployedBytecode.slice(2), "hex")),
      runtimeCodeHash: ethers.keccak256(build.deployedBytecode),
      buildFile: `${OUT}/${name}.json`,
      buildFileSha256: sha256(text),
    };
  }
  const record = {
    schema: "finchain-pouw.build-record/1",
    what: "The builds of the two Falcon-512 verifiers of the PQ-3 rehearsal (docs/pq3.md): ZKNOX_ethfalcon, the verifier of the work account's post-quantum credential, and ZKNOX_falcon, for correctness against the NIST test vectors and the comparison of gas. Upstream marks both experimental and unaudited. Nothing of the PoUW protocol is in them, and no contract of the protocol imports them.",
    boundary: VENDOR,
    source: {
      repository: "https://github.com/ZKNoxHQ/ETHFALCON",
      commit: sourceCommit(),
      licence: "MIT",
      files: Object.fromEntries(Object.entries(src).map(([p, s]) => [p, { copy: `${VENDOR}/${p}`, sha256: s.sha256 }])),
      profile: "foundry.toml of that commit: solc_version 0.8.25, optimizer true, optimizer_runs 10000, evm_version cancun",
      compilerNote: "compiled by solc 0.8.39, the compiler of ledger v2, not by the 0.8.25 the profile names; the sources' pragma is ^0.8.25",
    },
    compiler: comp,
    settings: SETTINGS,
    standardInputSha256: sha256(JSON.stringify({ language: input.language, sources: input.sources, settings: SETTINGS })),
    codeSizeLimit: CODE_SIZE_LIMIT,
    contracts,
  };
  files[`${OUT}/build-record.json`] = `${JSON.stringify(record, null, 2)}\n`;
  return { files, contracts };
}

function main() {
  const check = process.argv.includes("--check");
  const { files, contracts } = make();
  if (check) {
    const differ = Object.entries(files).filter(([f, text]) => !fs.existsSync(path.join(root, f)) || fs.readFileSync(path.join(root, f), "utf8") !== text).map(([f]) => f);
    for (const f of differ) console.log(`differs: ${f}`);
    console.log(differ.length === 0 ? "the committed builds are what the sources compile to" : "the committed builds are not what the sources compile to");
    return differ.length === 0 ? 0 : 1;
  }
  fs.mkdirSync(path.join(root, OUT), { recursive: true });
  for (const [f, text] of Object.entries(files)) { fs.writeFileSync(path.join(root, f), text); console.log(f); }
  for (const [name, c] of Object.entries(contracts)) console.log(`${name}: ${c.runtimeCodeBytes} bytes of runtime code, code hash ${c.runtimeCodeHash}`);
  return 0;
}

if (require.main === module) {
  try { process.exitCode = main(); } catch (e) { console.error(`build-ethfalcon: ${e.message}`); process.exitCode = 1; }
}

module.exports = { make, OUT, VENDOR };
