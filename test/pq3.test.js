// PQ-3 on the in-process network (docs/pq3.md): the vendored Falcon-512 verifiers and their builds,
// the verifiers against the NIST test vectors, and the work account that moves from ECDSA to
// ETHFALCON and rotates its ETHFALCON key while it does PoUW work under one address.
//
// The account's Falcon signatures are recorded in test/vectors/pq3-account.json: signing needs the
// C signer that tools/pqsign/build.sh builds as out/pqsign, the tests do not. Each test starts from
// a reset network, so every address and every digest is the same from one run to the next, and the
// test checks the digest it computes against the recorded one before it uses the signature. To
// record them again - after a change of the account's digest, of the flow, or of the fixture's
// deployments:
//
//   bash tools/pqsign/build.sh && PQ3_RECORD=1 npx hardhat test test/pq3.test.js
//
// which makes two fresh test keys in a temporary directory, signs, writes the file, and deletes
// the keys. PQ3_COSTS=<file> writes the cost table of the run to <file>.
"use strict";

const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const { expect } = require("chai");
const { network } = require("hardhat");
const t = require("./v2.helpers");
const falcon = require("../client/lib/falcon");
const { make: makeVerifiers, VENDOR } = require("../scripts/build-ethfalcon");

const { ethers, h, v2 } = t;
const root = path.join(__dirname, "..");
const RECORD = process.env.PQ3_RECORD === "1";
const VECTORS_FILE = path.join(__dirname, "vectors", "pq3-account.json");
const PQSIGN = path.join(root, "out", "pqsign");
const KAT = JSON.parse(fs.readFileSync(path.join(__dirname, "vectors", "falcon-kat.json"), "utf8"));
const REWARD = ethers.parseEther("0.002");
const DEADLINE = 4102444800n; // 2100-01-01
// a public test key that guards nothing: the account's first, ECDSA credential
const ECDSA = new ethers.Wallet(ethers.id("finchain-pouw pq3 test ecdsa key"));
const build = (name) => JSON.parse(fs.readFileSync(path.join(root, "build", "pq", `${name}.json`), "utf8"));
const costs = [];
// the verifiers' two entries: the raw verification and ERC-7913's
const RAW_VERIFY = "verify(bytes,bytes,uint256[],uint256[])";
const ERC7913_VERIFY = "verify(bytes,bytes32,bytes)";

/// The recorded Falcon signatures, or, with PQ3_RECORD=1, the signer that records them.
const vectors = (() => {
  if (!RECORD) {
    const file = JSON.parse(fs.readFileSync(VECTORS_FILE, "utf8"));
    return {
      publicKey: (name) => file.keys[name],
      sign: (name, label, digest) => {
        const v = file.signatures[label];
        if (!v) throw new Error(`no recorded signature "${label}": record the vectors again (see the head of this file)`);
        if (v.key !== name || v.digest !== digest) {
          throw new Error(`the digest of "${label}" is not the recorded one: record the vectors again (see the head of this file)`);
        }
        return v.signedMessage;
      },
      done: () => {},
    };
  }
  let dir = null;
  const out = { schema: "finchain-pouw.pq3-account-vectors/1", note: "", keys: {}, signatures: {} };
  out.note = "ETHFALCON-512 signatures for test/pq3.test.js, made by tools/pqsign with two test keys that were made for the recording and deleted after it. keys: the NIST public keys. signatures: by label, the key, the EIP-712 digest of the account's execute and the NIST signed message of that digest.";
  const start = () => {
    if (dir) return;
    if (!fs.existsSync(PQSIGN)) throw new Error("build the signer first: bash tools/pqsign/build.sh");
    // the signer must be the ETHFALCON build: it accepts the ETHFALCON test vectors and refuses NIST's
    for (const v of KAT.files.ethfalcon.vectors) execFileSync(PQSIGN, ["verify", v.pk, v.sm], { stdio: "pipe" });
    for (const v of KAT.files.falcon.vectors) {
      let refused = false;
      try { execFileSync(PQSIGN, ["verify", v.pk, v.sm], { stdio: "pipe" }); } catch { refused = true; }
      if (!refused) throw new Error("tools/pqsign accepts a NIST Falcon-512 signature: it is not the ETHFALCON build");
    }
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "pq3-keys-"));
    for (const name of ["A", "B"]) {
      execFileSync(PQSIGN, ["keygen", path.join(dir, name)], { stdio: "pipe" });
      out.keys[name] = fs.readFileSync(path.join(dir, `${name}.pub`), "utf8").trim();
    }
  };
  return {
    publicKey: (name) => { start(); return out.keys[name]; },
    sign: (name, label, digest) => {
      start();
      if (out.signatures[label]) throw new Error(`label "${label}" is used twice`);
      const signedMessage = execFileSync(PQSIGN, ["sign", path.join(dir, name), digest], { encoding: "utf8" }).trim();
      execFileSync(PQSIGN, ["verify", out.keys[name], signedMessage], { stdio: "pipe" });
      out.signatures[label] = { key: name, digest, signedMessage };
      return signedMessage;
    },
    done: () => {
      if (!dir) return;
      fs.rmSync(dir, { recursive: true, force: true });
      fs.writeFileSync(VECTORS_FILE, `${JSON.stringify(out, null, 2)}\n`);
    },
  };
})();

/// The custom error a call was refused with, by the account's interface, through CallFailed.
async function refusedWith(promise, account, name) {
  let error = null;
  try { await (await promise).wait(); } catch (e) { error = e; }
  if (!error) throw new Error(`expected a refusal with ${name}, but the call went through`);
  let data = [error?.data, error?.info?.error?.data, error?.error?.data].find((x) => typeof x === "string" && x.length >= 10);
  for (let depth = 0; data && depth < 4; depth++) {
    const parsed = account.interface.parseError(data);
    if (!parsed) break;
    if (parsed.name === name) return [...parsed.args];
    if (parsed.name !== "CallFailed") break;
    data = parsed.args[0];
  }
  if (String(error.message).includes(name)) return [];
  throw new Error(`expected a refusal with ${name}, got ${error.message}`);
}

async function deployVerifiers(from) {
  const at = async (name) => {
    const b = build(name);
    const c = await new ethers.ContractFactory(b.abi, b.bytecode, from).deploy();
    await c.waitForDeployment();
    return c;
  };
  return { eth: await at("ZKNOX_ethfalcon"), nist: await at("ZKNOX_falcon") };
}

/// A Falcon key of the vectors, stored behind an SSTORE2 pointer by the verifier.
async function storeKey(verifier, from, name) {
  const pk = vectors.publicKey(name);
  const { setKeyArgument } = falcon.onchainKey(pk);
  const pointer = await verifier.connect(from).setKey.staticCall(setKeyArgument);
  await (await verifier.connect(from).setKey(setKeyArgument)).wait();
  expect(ethers.dataLength(pointer)).to.equal(20);
  expect(await ethers.provider.getCode(pointer)).to.not.equal("0x");
  return { name, pk, pointer, signer: ethers.concat([verifier.target, pointer]) };
}

const ecdsaCredential = () => ({
  scheme: "ECDSA secp256k1", signer: ECDSA.address,
  sign: (digest) => ECDSA.signingKey.sign(digest).serialized,
});
const falconCredential = (key) => ({
  scheme: "ETHFALCON-512", signer: key.signer, key: key.name,
  sign: (digest, label) => falcon.erc7913Signature(vectors.sign(key.name, label, digest), digest),
});

/// The work account and the way it acts: every call is signed by a credential and sent by the relayer.
function worker(account, relayer) {
  const authorize = async (cred, target, data, label, { value = 0n, generation, nonce } = {}) => {
    const g = generation ?? await account.generation();
    const n = nonce ?? await account.nonce();
    const digest = await account.digestOf(g, n, target, value, data, DEADLINE);
    return { digest, signature: cred.sign(digest, label), value };
  };
  const send = (a, target, data) => account.connect(relayer).execute(target, a.value, data, DEADLINE, a.signature);
  const act = async (cred, target, data, label, options = {}) => {
    const a = await authorize(cred, target, data, label, options);
    const tx = await send(a, target, data);
    const rc = await tx.wait();
    const ev = h.eventsOf(rc, account, "Executed")[0].args;
    expect(ev.relayer).to.equal(relayer.address);
    costs.push({
      step: label, scheme: cred.scheme, signatureBytes: ethers.dataLength(a.signature), verificationGas: Number(ev.verificationGas),
      transactionGas: Number(rc.gasUsed), calldataBytes: ethers.dataLength(tx.data), l1DataFee: "none on the in-process network",
    });
    return { rc, ev, ...a };
  };
  return { account, address: account.target, authorize, send, act };
}

let tenderSerial = 0;

/// One tender the demander pays and confirms, whose submission is the account's, signed by `cred`.
async function tenderTo(d, demander, w, cred, label) {
  const tt = d.taskToken;
  const n = ++tenderSerial;
  const terms = { asset: ethers.ZeroAddress, rewardPerCompletion: REWARD, maxCompletions: 0, submitBy: 0, settleBy: 0, epochLength: 0,
    maxCompletionsPerEpoch: 0, judgmentWindow: 3600 };
  const tokenId = await tt.nextId();
  await (await tt.connect(demander).mintTask(demander.address, demander.address, demander.address, ethers.id(`pq3 td ${label}`),
    ethers.id(`pq3 task ${label}`), `data:,pq3 task ${n}`, terms)).wait();
  await (await tt.connect(demander).fundTask(tokenId, REWARD, { value: REWARD })).wait();
  const data = tt.interface.encodeFunctionData("submitFulfillment", [tokenId, ethers.id(`pq3 result ${label}`), `data:,pq3 result ${n}`]);
  const done = await w.act(cred, tt.target, data, `${label}: submit`);
  const submissionId = await tt.submissionCountOf(tokenId);
  const before = await ethers.provider.getBalance(w.address);
  const accepted = await (await tt.connect(demander).acceptFulfillment(tokenId, submissionId)).wait();
  const paid = (await ethers.provider.getBalance(w.address)) - before;
  const rc = await (await d.adapter.connect(demander).confirm(tokenId, submissionId)).wait();
  const receiptId = h.eventsOf(rc, d.adapter, "TenderConfirmed")[0].args.receiptId;
  return { tokenId, submissionId, receiptId, paid, accepted, done, submission: await tt.submissionOf(tokenId, submissionId) };
}

/// A reset network, the verifiers, the account under its ECDSA credential, the ledger fixture with
/// the account and the demander admitted, and the two Falcon keys stored.
async function setup() {
  await network.provider.send("hardhat_reset");
  tenderSerial = 0;
  const [steward, demander, relayer, stranger] = await ethers.getSigners();
  const verifiers = await deployVerifiers(steward);
  const account = await (await ethers.getContractFactory("PQWorkAccount")).deploy(ECDSA.address);
  await account.waitForDeployment();
  const d = await t.deploy({ admit: [account.target, demander] });
  const keyA = await storeKey(verifiers.eth, steward, "A");
  const keyB = await storeKey(verifiers.eth, steward, "B");
  return { d, steward, demander, relayer, stranger, verifiers, account, w: worker(account, relayer), keyA, keyB };
}

describe("PQ-3: the vendored Falcon-512 verifiers", () => {
  it("vendors the ETHFALCON files byte for byte as SHA256SUMS pins them, and ships the builds they compile to", () => {
    const sums = fs.readFileSync(path.join(root, VENDOR, "SHA256SUMS"), "utf8").trim().split("\n").map((l) => l.split(/\s+/));
    const listed = sums.map(([, f]) => f).sort();
    const present = [];
    const walk = (dir) => {
      for (const e of fs.readdirSync(path.join(root, VENDOR, dir), { withFileTypes: true })) {
        const rel = dir ? `${dir}/${e.name}` : e.name;
        if (e.isDirectory()) walk(rel); else if (!["NOTICE", "SHA256SUMS"].includes(rel)) present.push(rel);
      }
    };
    walk("");
    expect(present.sort()).to.deep.equal(listed);
    for (const [sum, file] of sums) {
      expect(require("crypto").createHash("sha256").update(fs.readFileSync(path.join(root, VENDOR, file))).digest("hex"), file).to.equal(sum);
    }
    expect(fs.readFileSync(path.join(root, VENDOR, "NOTICE"), "utf8")).to.match(/^Commit\s+5d60fa17f98fc1ca5f1791d9145c5d81a18b6152$/m);
    const { files } = makeVerifiers();
    for (const [file, text] of Object.entries(files)) {
      expect(fs.readFileSync(path.join(root, file), "utf8"), `${file} is stale: run node scripts/build-ethfalcon.js`).to.equal(text);
    }
    const record = JSON.parse(files["build/pq/build-record.json"]);
    expect(record.settings.optimizer).to.deep.equal({ enabled: true, runs: 10000 });
    expect(record.settings.evmVersion).to.equal("cancun");
    for (const c of Object.values(record.contracts)) expect(c.runtimeCodeBytes).to.be.below(24576);
  });

  it("keeps the vendored files apart: no contract of this repository imports them, and the codec's NTT table is theirs", () => {
    const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
    for (const file of walk(path.join(root, "contracts")).filter((f) => f.endsWith(".sol"))) {
      expect(fs.readFileSync(file, "utf8").includes("third_party"), path.relative(root, file)).to.equal(false);
    }
    const ntt = fs.readFileSync(path.join(root, VENDOR, "src", "ZKNOX_NTT_falcon.sol"), "utf8");
    const table = ntt.slice(ntt.indexOf("psirev = ["), ntt.indexOf("];", ntt.indexOf("psirev = ["))).match(/0x[0-9a-f]+/g).map((x) => BigInt(x));
    expect(table.map((x) => x.toString(16).padStart(64, "0"))).to.deep.equal(falcon.PSIREV_WORDS);
  });

  it("verifies the NIST test vectors, each variant with its own verifier only, and measures the gas of both", async () => {
    const [deployer] = await ethers.getSigners();
    const { eth, nist } = await deployVerifiers(deployer);
    const gas = { ethfalcon: [], falcon: [] };
    for (const [variant, own, other] of [["ethfalcon", eth, nist], ["falcon", nist, eth]]) {
      expect(KAT.files[variant].vectors.length).to.equal(4);
      for (const v of KAT.files[variant].vectors) {
        const args = falcon.verifyArguments(v.pk, v.sm, v.mlen);
        expect(args[0]).to.equal(v.msg);
        const verify = (c) => c[RAW_VERIFY];
        expect(await verify(own)(...args), `${variant} vector ${v.count}`).to.equal(true);
        expect(await verify(other)(...args), `${variant} vector ${v.count} under the other verifier`).to.equal(false);
        const tampered = ethers.hexlify(ethers.getBytes(args[0]).map((b, i) => (i === 0 ? b ^ 1 : b)));
        expect(await verify(own)(tampered, args[1], args[2], args[3])).to.equal(false);
        gas[variant].push(Number(await verify(own).estimateGas(...args)));
      }
    }
    // ETHFALCON's Keccak-256 hash-to-point is what makes it cheaper than Falcon-512 as NIST submitted it
    for (let i = 0; i < 4; i++) expect(gas.ethfalcon[i]).to.be.below(gas.falcon[i]);
    costs.push({ step: "KAT verify(h, salt, s2, ntth), eth_estimateGas, vectors 0-3", ethfalcon: gas.ethfalcon, falcon: gas.falcon });
  });
});

describe("PQ-3: the run on a public chain reads refusals as the chain gives them", () => {
  it("names the account's error through CallFailed, and an ERC-8414 revert string", async () => {
    const { refusalOf } = require("../scripts/pq3-run");
    const account = await ethers.getContractFactory("PQWorkAccount");
    const i = account.interface;
    const inner = i.encodeErrorResult("BadSigner", []);
    expect(refusalOf({ data: i.encodeErrorResult("BadSignature", []) }, [i]).name).to.equal("BadSignature");
    expect(refusalOf({ data: i.encodeErrorResult("CallFailed", [inner]) }, [i]).name).to.equal("BadSigner");
    const reason = ethers.concat(["0x08c379a0", ethers.AbiCoder.defaultAbiCoder().encode(["string"], ["TaskToken: not pending"])]);
    expect(refusalOf({ info: { error: { data: reason } } }, [i])).to.deep.equal({ name: "Error", reason: "TaskToken: not pending" });
    expect(refusalOf({ data: i.encodeErrorResult("CallFailed", [reason]) }, [i]).reason).to.equal("TaskToken: not pending");
    expect(refusalOf({ message: "timeout" }, [i]).name).to.equal("unknown");
  });
});

describe("PQ-3: a work account moves to ETHFALCON and rotates its key under one address", () => {
  it("does PoUW work under ECDSA, under ETHFALCON key A and under key B: one address throughout, old credentials refused, receipts and rewards once", async () => {
    const { d, demander, account, w, keyA, keyB } = await setup();
    const mark = costs.length;
    const ecdsa = ecdsaCredential();
    const credA = falconCredential(keyA);
    const credB = falconCredential(keyB);
    expect(await account.signer()).to.equal(ECDSA.address.toLowerCase());
    expect(await account.generation()).to.equal(1n);

    // epoch 0, ECDSA: the account is the fulfiller, the payee and the worker the ledger records
    const first = await tenderTo(d, demander, w, ecdsa, "ecdsa tender 1");
    expect(first.submission.fulfiller).to.equal(w.address);
    expect(h.eventsOf(first.accepted, d.taskToken, "FulfillmentAccepted")[0].args.fulfiller).to.equal(w.address);
    expect(first.paid).to.equal(REWARD);
    const r1 = v2.plainReceipt(await d.ledger.receipt(first.receiptId));
    expect([first.receiptId, r1.worker, r1.counterparty, r1.epoch]).to.deep.equal([1n, w.address, demander.address, 0n]);
    expect(await d.ledger.subsidizedOf(0, 1, w.address)).to.equal(50n);

    // epoch 1: the entitlement of epoch 0, before any change of credential
    await h.toEpoch(d, 1);
    const allocation0 = await d.ledger.allocation(0, w.address);
    expect(allocation0 > 0n).to.equal(true);

    // ECDSA hands over to ETHFALCON key A, while ECDSA is still trusted
    const toA = await w.act(ecdsa, w.address, account.interface.encodeFunctionData("changeCredential", [credA.signer]), "ecdsa: change to A");
    expect(h.eventsOf(toA.rc, account, "CredentialChanged")[0].args.generation).to.equal(2n);
    expect([await account.generation(), await account.signer()]).to.deep.equal([2n, ethers.hexlify(credA.signer)]);

    // the second tender, signed by key A; before that, the old key's fresh authorizations of that very call
    const second = await (async () => {
      const tt = d.taskToken;
      const tokenId = await tt.nextId();
      // a fresh, never used authorization of the old ECDSA key, for the current generation and nonce
      const terms = { asset: ethers.ZeroAddress, rewardPerCompletion: REWARD, maxCompletions: 0, submitBy: 0, settleBy: 0, epochLength: 0,
        maxCompletionsPerEpoch: 0, judgmentWindow: 3600 };
      await (await tt.connect(demander).mintTask(demander.address, demander.address, demander.address, ethers.id("pq3 td probe"),
        ethers.id("pq3 task probe"), "data:,pq3 probe", terms)).wait();
      await (await tt.connect(demander).fundTask(tokenId, REWARD, { value: REWARD })).wait();
      const data = tt.interface.encodeFunctionData("submitFulfillment", [tokenId, ethers.id("pq3 probe result"), "data:,pq3 probe result"]);
      const current = await w.authorize(ecdsa, tt.target, data, "old ecdsa, current generation");
      await refusedWith(w.send(current, tt.target, data), account, "BadSignature");
      const stale = await w.authorize(ecdsa, tt.target, data, "old ecdsa, old generation", { generation: 1n });
      await refusedWith(w.send(stale, tt.target, data), account, "BadSignature");
      expect(await tt.submissionCountOf(tokenId)).to.equal(0n);
      // the new key does the same call
      await w.act(credA, tt.target, data, "A: probe submit");
      expect((await tt.submissionOf(tokenId, 1n)).fulfiller).to.equal(w.address);
      return tenderTo(d, demander, w, credA, "A tender 2");
    })();
    expect(second.paid).to.equal(REWARD);
    const r2 = v2.plainReceipt(await d.ledger.receipt(second.receiptId));
    expect([r2.worker, r2.epoch]).to.deep.equal([w.address, 1n]);

    // key A rotates to key B, and its own fresh authorizations die with it
    await w.act(credA, w.address, account.interface.encodeFunctionData("changeCredential", [credB.signer]), "A: change to B");
    expect(await account.generation()).to.equal(3n);
    await h.toEpoch(d, 2);
    const third = await (async () => {
      const tt = d.taskToken;
      const tokenId = await tt.nextId();
      const terms = { asset: ethers.ZeroAddress, rewardPerCompletion: REWARD, maxCompletions: 0, submitBy: 0, settleBy: 0, epochLength: 0,
        maxCompletionsPerEpoch: 0, judgmentWindow: 3600 };
      await (await tt.connect(demander).mintTask(demander.address, demander.address, demander.address, ethers.id("pq3 td 3"),
        ethers.id("pq3 task 3"), "data:,pq3 task 3", terms)).wait();
      await (await tt.connect(demander).fundTask(tokenId, REWARD, { value: REWARD })).wait();
      const data = tt.interface.encodeFunctionData("submitFulfillment", [tokenId, ethers.id("pq3 result 3"), "data:,pq3 result 3"]);
      const current = await w.authorize(credA, tt.target, data, "old A, current generation");
      await refusedWith(w.send(current, tt.target, data), account, "BadSignature");
      const stale = await w.authorize(credA, tt.target, data, "old A, old generation", { generation: 2n });
      await refusedWith(w.send(stale, tt.target, data), account, "BadSignature");
      const done = await w.act(credB, tt.target, data, "B: tender 3 submit");
      // the same signature again is refused: its nonce is used
      await refusedWith(w.send(done, tt.target, data), account, "BadSignature");
      await (await tt.connect(demander).acceptFulfillment(tokenId, 1n)).wait();
      const rc = await (await d.adapter.connect(demander).confirm(tokenId, 1n)).wait();
      return { tokenId, receiptId: h.eventsOf(rc, d.adapter, "TenderConfirmed")[0].args.receiptId };
    })();
    const r3 = v2.plainReceipt(await d.ledger.receipt(third.receiptId));
    expect([r3.worker, r3.epoch]).to.deep.equal([w.address, 2n]);

    // what carried over: the receipts before the rotations, the entitlement of epoch 0, one receipt per work
    expect(v2.plainReceipt(await d.ledger.receipt(first.receiptId))).to.deep.equal(r1);
    expect(v2.plainReceipt(await d.ledger.receipt(second.receiptId))).to.deep.equal(r2);
    expect(await d.ledger.allocation(0, w.address)).to.equal(allocation0);
    const count = await d.ledger.receiptCount();
    const again = await (await d.adapter.connect(demander).confirm(second.tokenId, second.submissionId)).wait();
    expect(h.eventsOf(again, d.ledger, "ReceiptRecorded").length).to.equal(0);
    expect(h.eventsOf(again, d.adapter, "TenderConfirmed")[0].args.receiptId).to.equal(second.receiptId);
    expect(await d.ledger.receiptCount()).to.equal(count);
    // and each reward once: a second acceptance is refused, and the account holds three rewards, one per accepted submission
    let refused = null;
    try { await (await d.taskToken.connect(demander).acceptFulfillment(second.tokenId, second.submissionId)).wait(); } catch (e) { refused = e; }
    expect(String(refused?.message)).to.include("not pending");
    expect(await ethers.provider.getBalance(w.address)).to.equal(3n * REWARD);
    expect(await account.nonce()).to.equal(6n);

    // the costs: ETHFALCON's verification is over the ledger's 200,000-gas cap of the delegated path, so the account acts directly
    const falconRows = costs.slice(mark).filter((c) => c.scheme === "ETHFALCON-512");
    const ecdsaRows = costs.slice(mark).filter((c) => c.scheme === "ECDSA secp256k1");
    expect(falconRows.length).to.equal(4);
    for (const c of falconRows) {
      expect(c.signatureBytes).to.equal(falcon.SIGNATURE_BYTES);
      expect(c.verificationGas).to.be.above(200000);
      expect(c.verificationGas).to.be.below(3000000);
    }
    for (const c of ecdsaRows) expect(c.verificationGas).to.be.below(20000);
  });

  it("refuses what is not the account's own authority: an expired or malformed signature, a change of credential from outside, an empty credential", async () => {
    const { account, w, stranger, keyA, verifiers } = await setup();
    const ecdsa = ecdsaCredential();
    const credA = falconCredential(keyA);
    const data = "0x";
    // the deadline is part of what is signed, and it is enforced
    const a = await w.authorize(ecdsa, stranger.address, data, "expired");
    await refusedWith(account.connect(stranger).execute(stranger.address, 0, data, 1n, a.signature), account, "Expired");
    // a high-s ECDSA signature, which ecrecover alone would accept, is refused
    const sig = ethers.Signature.from(a.signature);
    const n = 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141n;
    const highS = ethers.concat([sig.r, ethers.toBeHex(n - BigInt(sig.s), 32), sig.v === 27 ? "0x1c" : "0x1b"]);
    await refusedWith(account.connect(stranger).execute(stranger.address, 0, data, DEADLINE, highS), account, "BadSignature");
    // the credential changes only by the account's own call
    await refusedWith(account.connect(stranger).changeCredential(credA.signer), account, "NotSelf");
    // and not to nothing, nor to a verifier without code
    for (const [label, bad] of [["zero address", ethers.ZeroAddress], ["short", "0x1234"], ["no code", ethers.concat([stranger.address, keyA.pointer])]]) {
      const d2 = account.interface.encodeFunctionData("changeCredential", [bad]);
      const x = await w.authorize(ecdsa, w.address, d2, `bad signer ${label}`);
      await refusedWith(w.send(x, w.address, d2), account, "BadSigner");
    }
    // under ETHFALCON, a signature of the wrong length is refused by the verifier, and so by the account
    await w.act(ecdsa, w.address, account.interface.encodeFunctionData("changeCredential", [credA.signer]), "ecdsa: change to A (refusals)");
    const y = await w.authorize(credA, stranger.address, data, "A: to be truncated");
    const short = ethers.dataSlice(y.signature, 0, falcon.SIGNATURE_BYTES - 1);
    await refusedWith(account.connect(stranger).execute(stranger.address, 0, data, DEADLINE, short), account, "BadSignature");
    // an ECDSA signature means nothing to an ETHFALCON credential
    const z = await w.authorize(ecdsa, stranger.address, data, "ecdsa under A");
    await refusedWith(account.connect(stranger).execute(stranger.address, 0, data, DEADLINE, z.signature), account, "BadSignature");
    // the intact signature still works: the refusals used nothing
    await (await account.connect(stranger).execute(stranger.address, 0, data, DEADLINE, y.signature)).wait();
    expect(await account.nonce()).to.equal(2n);
    expect(await verifiers.eth[ERC7913_VERIFY](keyA.pointer, y.digest, y.signature)).to.equal("0x024ad318");
  });

  after(() => {
    vectors.done();
    if (process.env.PQ3_COSTS) fs.writeFileSync(process.env.PQ3_COSTS, `${JSON.stringify(costs, null, 2)}\n`);
  });
});
