// The commitments of the g1.inference acceptance path (specs/g1.inference/1/commitments.md): the
// worker's commitment that a submission's result hash carries, the leaves and proofs of a committed
// set in the scheme of `task.fixtureRoot`, the issuer set of a profile version, and the encodings
// the verifier and the module take. Nothing here sends; everything here is recomputable by anyone.
"use strict";

const { ethers } = require("ethers");
const task = require("./task");

const COMMIT_DOMAIN = ethers.id("finchain-pouw.inference.commit/1");
const coder = ethers.AbiCoder.defaultAbiCoder();

/// The commitment a worker submits as its result hash: it binds the tender, the task, the worker of
/// record and the canonical answer, and shows none of them without the salt.
function commitment({ chainId, taskContract, tokenId, contentKey, worker, answerHash, salt }) {
  return ethers.keccak256(coder.encode(
    ["bytes32", "uint256", "address", "uint256", "bytes32", "address", "bytes32", "bytes32"],
    [COMMIT_DOMAIN, chainId, taskContract, tokenId, contentKey, worker, answerHash, salt],
  ));
}

/// A fresh salt (32 random bytes). The worker keeps it until the reveal; nothing else needs it.
const newSalt = () => ethers.hexlify(ethers.randomBytes(32));

/// The leaf of a committed set, as the verifier computes it: keccak256(contentKey ‖ referenceCommitment).
const unitLeaf = (contentKey, referenceCommitment) => task.leafOf(contentKey, referenceCommitment);

/// The leaf of an issuer set: the demander's address, ABI-encoded, as the module computes it.
const issuerLeaf = (address) => ethers.keccak256(coder.encode(["address"], [address]));

/// The tree of `task.fixtureRoot`, kept level by level so that a proof can be read off: leaves sorted
/// as byte strings, neighbours hashed in their order, a node without a neighbour carried up.
function tree(leaves) {
  const levels = [[...leaves].sort()];
  if (levels[0].length === 0) return { root: ethers.ZeroHash, levels };
  while (levels[levels.length - 1].length > 1) {
    const level = levels[levels.length - 1];
    const next = [];
    for (let i = 0; i < level.length; i += 2) next.push(i + 1 < level.length ? ethers.keccak256(ethers.concat([level[i], level[i + 1]])) : level[i]);
    levels.push(next);
  }
  return { root: levels[levels.length - 1][0], levels };
}

/// The proof of one leaf: the siblings from the leaf up and the bit mask of their sides (bit i set:
/// the i-th sibling stands on the left). A level where the node was carried up adds nothing.
function proofOf(leaves, leaf) {
  const t = tree(leaves);
  let index = t.levels[0].indexOf(leaf);
  if (index < 0) throw new Error("the leaf is not in the set");
  const siblings = [];
  let positions = 0n;
  for (let l = 0; l < t.levels.length - 1; l++) {
    const level = t.levels[l];
    const sibling = index % 2 === 0 ? index + 1 : index - 1;
    if (sibling < level.length) {
      if (index % 2 === 1) positions |= 1n << BigInt(siblings.length);
      siblings.push(level[sibling]);
    }
    index = Math.floor(index / 2);
  }
  return { root: t.root, siblings, positions };
}

/// Verify a proof as the contracts do.
function verify(root, leaf, siblings, positions) {
  let node = leaf;
  const p = BigInt(positions);
  for (let i = 0; i < siblings.length; i++) {
    node = (p >> BigInt(i)) & 1n ? ethers.keccak256(ethers.concat([siblings[i], node])) : ethers.keccak256(ethers.concat([node, siblings[i]]));
  }
  return node === root;
}

/// The issuer set of a profile version: its root and a proof for each demander.
function issuerSet(addresses) {
  const leaves = addresses.map(issuerLeaf);
  const root = leaves.length === 0 ? ethers.ZeroHash : tree(leaves).root;
  return { root, leaves, proofOf: (address) => proofOf(leaves, issuerLeaf(address)) };
}

/// The membership proof of a fixture of a loaded set (`task.loadFixtureSet`).
function unitProofOf(set, contentKey) {
  const f = task.memberOf(set, contentKey);
  if (!f) throw new Error(`the content key ${contentKey} is not a member of the set ${set.file ?? ""}`);
  return { ...proofOf(set.fixtures.map((x) => x.leaf), f.leaf), leaf: f.leaf, referenceCommitment: f.commitment };
}

/// The canonical bytes of a result and their hash: what a reveal and a reference reveal carry.
function canonicalBytes(value) {
  const { text, hash } = task.canonicalResult(value);
  return { bytes: ethers.hexlify(ethers.toUtf8Bytes(text)), text, hash };
}

/// The proof `settleFulfillment` hands the verifier: the canonical reference and the salt of its commitment.
const referenceProof = (reference, salt) => coder.encode(["bytes", "bytes32"], [canonicalBytes(reference).bytes, salt]);

module.exports = { COMMIT_DOMAIN, commitment, newSalt, unitLeaf, issuerLeaf, tree, proofOf, verify, issuerSet, unitProofOf, canonicalBytes, referenceProof };
