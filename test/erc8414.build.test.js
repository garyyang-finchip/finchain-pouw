"use strict";

// The build of the ERC-8414 reference contract (release 0.3.8, docs/decisions.md A91): made from the
// pinned copies under contracts/vendor/erc8414 the way the standard's repository compiles them, its
// runtime code is the code of the covenant World's ERC-8414 contract on Finchain Sepolia, as the R2b
// manifest records it. A deployment on a chain without an ERC-8414 contract deploys this build.

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { expect } = require("chai");
const hre = require("hardhat");
const { ethers } = require("ethers");
const built = require("../scripts/build-erc8414");

const root = path.join(__dirname, "..");
const read = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), "utf8"));
const sha256 = (bytes) => crypto.createHash("sha256").update(bytes).digest("hex");

describe("the ERC-8414 build (build/erc8414)", function () {
  this.timeout(120000);
  let made;
  before(() => { made = built.make(); });

  it("is what the pinned sources compile to, with the standard's own settings, byte for byte (L103)", () => {
    expect(fs.readFileSync(path.join(root, "build/erc8414/TaskToken.json"), "utf8")).to.equal(made.buildText);
    expect(fs.readFileSync(path.join(root, "build/erc8414/build-record.json"), "utf8")).to.equal(made.recordText);
    const record = read("build/erc8414/build-record.json");
    expect(record.compiler.version).to.equal(require("solc/package.json").version);
    expect(record.settings).to.deep.equal({ optimizer: { enabled: true, runs: 1 }, evmVersion: "cancun", metadata: { bytecodeHash: "ipfs" } });
    expect(record.source.commit).to.equal("b3da62e761b00ef0921860f353d7eed24c6c85ae");
    const sums = Object.fromEntries(fs.readFileSync(path.join(root, "contracts/vendor/erc8414/SHA256SUMS"), "utf8").trim().split("\n").map((l) => l.trim().split(/\s+/)).map(([s, f]) => [f, s]));
    for (const entry of Object.values(record.source.files)) expect(entry.sha256).to.equal(sums[entry.copy.replace("contracts/vendor/erc8414/", "")]);
    expect(record.contracts.TaskToken.buildFileSha256).to.equal(sha256(fs.readFileSync(path.join(root, "build/erc8414/TaskToken.json"))));
  });

  it("has the runtime code of the covenant World's ERC-8414 contract on Finchain Sepolia, as the R2b manifest records it (L103)", () => {
    const build = read("build/erc8414/TaskToken.json");
    const r2b = read("deployments/finchain-sepolia-r2b.json");
    expect(ethers.keccak256(build.deployedBytecode)).to.equal(r2b.external.taskToken8414.codeHash);
    expect(r2b.external.taskToken8414.address).to.equal(built.REPRODUCES.address);
    expect(read("build/erc8414/build-record.json").reproduces.matches).to.equal(true);
    expect(build.immutableReferences).to.deep.equal([]);
    expect((build.deployedBytecode.length - 2) / 2).to.be.below(24576);
  });

  it("deploys as built: the code on chain is the build's, whatever the constructor's name and symbol (L103)", async () => {
    const build = read("build/erc8414/TaskToken.json");
    const [signer] = await hre.ethers.getSigners();
    const token = await new hre.ethers.ContractFactory(build.abi, build.bytecode, signer).deploy("Finchain PoUW Task", "PTASK");
    await token.waitForDeployment();
    expect(ethers.keccak256(await hre.ethers.provider.getCode(await token.getAddress()))).to.equal(read("build/erc8414/build-record.json").contracts.TaskToken.runtimeCodeHash);
    expect(await token.name()).to.equal("Finchain PoUW Task");
    expect(await token.symbol()).to.equal("PTASK");
  });

  it("is read by scripts/deploy-task-token.js only when its record vouches for it (L103)", () => {
    const { loadBuild } = require("../scripts/deploy-task-token");
    expect(loadBuild().codeHash).to.equal(built.REPRODUCES.codeHash);
  });
});
