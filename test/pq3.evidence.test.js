// The record of PQ-3 on Finchain Sepolia (evidence/pq3, docs/pq3.md 9), checked without the chain:
// every authorization the account executed and every one it refused is recomputed from the record's
// own facts - the EIP-712 digest from the call it names, the ECDSA signer by recovery, the ETHFALCON
// signer by the verifier the run deployed, rebuilt here from build/pq - so that the record says what
// was signed, by which key, and why the account refused it.
"use strict";

const fs = require("fs");
const path = require("path");
const { expect } = require("chai");
const { ethers } = require("hardhat");
const falcon = require("../client/lib/falcon");
const { ABI: TENDER_ABI } = require("../client/lib/tender2");

const root = path.join(__dirname, "..");
const DIR = path.join(root, "evidence", "pq3");
const record = JSON.parse(fs.readFileSync(path.join(DIR, "pq3-record.json"), "utf8"));
const build = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), "utf8"));
const ERC7913 = "verify(bytes,bytes32,bytes)";
const MAGIC = "0x024ad318";

const account = record.account.address;
const taskToken = record.deployment.taskToken;
const tt = new ethers.Interface(TENDER_ABI);
const pq = new ethers.Interface(build("build/v2/PQWorkAccount.json").abi);
const domain = { name: "PQWorkAccount", version: "1", chainId: record.deployment.chainId, verifyingContract: account };
const types = { Execute: [
  { name: "generation", type: "uint64" }, { name: "nonce", type: "uint256" }, { name: "target", type: "address" },
  { name: "value", type: "uint256" }, { name: "data", type: "bytes" }, { name: "deadline", type: "uint64" },
] };
const digestOf = (a, target, data) => ethers.TypedDataEncoder.hash(domain, types,
  { generation: BigInt(a.generation), nonce: BigInt(a.nonce), target, value: 0n, data, deadline: BigInt(a.deadline) });
const submitData = (id) => {
  const t = record.tenders[id];
  return tt.encodeFunctionData("submitFulfillment", [t.tokenId, ethers.id(`${t.label} result`), `data:,${encodeURIComponent(`${t.label} result`)}`]);
};
const signerOf = (id) => ethers.concat([record.scheme.verifier.address, record.falconKeys[id].pointer]);
const changeData = (id) => pq.encodeFunctionData("changeCredential", [signerOf(id)]);
// each executed call: its step, the target and data it names, and the credential that signed it
const executed = [
  ["tender 1: submit", taskToken, submitData(1), "ecdsa"],
  ["change to key A", account, changeData("a"), "ecdsa"],
  ["tender 2: submit", taskToken, submitData(2), "a"],
  ["change to key B", account, changeData("b"), "a"],
  ["tender 3: submit", taskToken, submitData(3), "b"],
];
// each refusal: its label, the call it names, the key that signed it, and the credential the account had then
const refused = [
  ["the old ECDSA key, generation 2", submitData(2), "ecdsa", "a"],
  ["the old ECDSA key, generation 1", submitData(2), "ecdsa", "a"],
  ["the old key A, generation 3", submitData(3), "a", "b"],
  ["the old key A, generation 2", submitData(3), "a", "b"],
  ["key B's own signature, sent again", submitData(3), "b", "b"],
];

describe("PQ-3 on Finchain Sepolia: the record holds together", () => {
  let verifier;
  const local = {};
  before(async () => {
    const [deployer] = await ethers.getSigners();
    const b = build("build/pq/ZKNOX_ethfalcon.json");
    verifier = await new ethers.ContractFactory(b.abi, b.bytecode, deployer).deploy();
    await verifier.waitForDeployment();
    for (const id of ["a", "b"]) {
      const arg = falcon.onchainKey(record.falconKeys[id].publicKey).setKeyArgument;
      local[id] = await verifier.setKey.staticCall(arg);
      await (await verifier.setKey(arg)).wait();
    }
  });
  // a signature that is not 1064 bytes (an ECDSA one) is refused by the verifier with a revert, not a value
  const falconValid = async (id, digest, signature) => {
    if (ethers.dataLength(signature) !== falcon.SIGNATURE_BYTES) {
      let reverted = false;
      try { await verifier[ERC7913](local[id], digest, signature); } catch (e) { reverted = /invalid signature length/.test(String(e.message)); }
      expect(reverted, "a signature of the wrong length reverts").to.equal(true);
      return false;
    }
    return (await verifier[ERC7913](local[id], digest, signature)) === MAGIC;
  };

  it("names the deployed code by the builds of this repository, and every condition of the run as holding", () => {
    expect(record.schema).to.equal("finchain-pouw.pq3-run/1");
    expect([record.deployment.name, record.deployment.chainId]).to.deep.equal(["finchain-sepolia-r2b", 85422]);
    expect(record.account.codeHash).to.equal(ethers.keccak256(build("build/v2/PQWorkAccount.json").deployedBytecode));
    expect(record.scheme.verifier.codeHash).to.equal(build("build/pq/build-record.json").contracts.ZKNOX_ethfalcon.runtimeCodeHash);
    for (const id of ["a", "b"]) expect(ethers.keccak256(record.falconKeys[id].publicKey)).to.equal(record.falconKeys[id].publicKeyHash);
    expect(record.checks.length).to.equal(10);
    expect(record.checks.every((c) => c.holds)).to.equal(true);
    expect(record.result).to.equal("every condition holds");
    const epochs = [1, 2, 3].map((i) => Number(record.tenders[i].receipt.epoch));
    expect(epochs).to.deep.equal([98, 102, 103]);
    for (const i of [1, 2, 3]) {
      const t = record.tenders[i];
      expect([t.receipt.worker, t.submission.fulfiller, t.fulfiller, t.statusName]).to.deep.equal([account, account, account, "eligible"]);
    }
  });

  it("recomputes each executed authorization's digest from its call, and finds it signed by the credential of its generation", async () => {
    const generations = [];
    for (const [step, target, data, cred] of executed) {
      const a = record.transactions[step].authorization;
      expect(a.credential, step).to.equal(cred);
      expect(digestOf(a, target, data), step).to.equal(a.digest);
      if (cred === "ecdsa") {
        expect(ethers.recoverAddress(a.digest, a.signature), step).to.equal(record.account.ecdsaCredential);
      } else {
        expect(ethers.dataLength(a.signature)).to.equal(falcon.SIGNATURE_BYTES);
        expect(await falconValid(cred, a.digest, a.signature), step).to.equal(true);
        expect(await falconValid(cred === "a" ? "b" : "a", a.digest, a.signature), `${step} under the other key`).to.equal(false);
      }
      generations.push([Number(a.generation), Number(a.nonce)]);
    }
    // generation 1 under ECDSA, 2 under key A, 3 under key B; the nonces 0 to 4 in order
    expect(generations).to.deep.equal([[1, 0], [1, 1], [2, 2], [2, 3], [3, 4]]);
  });

  it("finds each refused authorization genuinely signed by the old key, and invalid under the credential the account had", async () => {
    for (const [label, data, signer, current] of refused) {
      const p = record.refusals[label];
      expect(p.refusedWith, label).to.equal("BadSignature");
      expect(digestOf(p, taskToken, data), label).to.equal(p.digest);
      if (signer === "ecdsa") expect(ethers.recoverAddress(p.digest, p.signature), label).to.equal(record.account.ecdsaCredential);
      else expect(await falconValid(signer, p.digest, p.signature), label).to.equal(true);
      if (signer !== current) expect(await falconValid(current, p.digest, p.signature), `${label} under ${current}`).to.equal(false);
    }
    // the fresh ones: the generation the account had, and the one before, at the nonce it was at
    expect(["the old ECDSA key, generation 2", "the old ECDSA key, generation 1"].map((l) => [record.refusals[l].generation, record.refusals[l].nonce]))
      .to.deep.equal([["2", "2"], ["1", "2"]]);
    expect(["the old key A, generation 3", "the old key A, generation 2"].map((l) => [record.refusals[l].generation, record.refusals[l].nonce]))
      .to.deep.equal([["3", "4"], ["2", "4"]]);
    // the replay is the executed authorization itself, refused because its nonce was used
    const used = record.transactions["tender 3: submit"].authorization;
    const replay = record.refusals["key B's own signature, sent again"];
    expect([replay.digest, replay.signature, replay.nonce]).to.deep.equal([used.digest, used.signature, used.nonce]);
  });

  it("carries the four columns of the cost table for every call of the account, the L1 data fee read from each receipt", () => {
    expect(record.costs.map((c) => c.step)).to.deep.equal(executed.map((e) => e[0]));
    for (const c of record.costs) {
      for (const k of ["verificationGas", "transactionGas", "calldataBytes", "l1FeeWei"]) expect(c[k], `${c.step} ${k}`).to.not.equal(null);
      expect(BigInt(c.l1FeeWei) > 0n).to.equal(true);
      expect(String(record.transactions[c.step].l1.l1Fee)).to.equal(String(c.l1FeeWei));
    }
    const sc = record.phases.p3.secondConfirmation;
    expect([sc.receiptId, sc.receiptsRecorded, sc.receiptCountBefore, sc.receiptCountAfter]).to.deep.equal(["14", 0, "15", "15"]);
    expect(record.phases.p3.secondAcceptance).to.include({ refused: true, reason: "TaskToken: not pending" });
  });
});
