// ECO-3, profile version 2: the hashes, commitments and signatures that bind an infrastructure order's records
// together (docs/infrastructure-services.md 2). An order is named by the SHA-256 of its canonical text; every
// signature is EIP-712 typed data over that name, so a record made for one order, one provider or one moment
// counts for no other. The purchaser's probers sign what they observed of a provider; a provider signs each
// commitment before it may see the reference; the purchaser's key signs the receipt of the commitment and, after
// the order's commitBy, the reveal of the reference; an authorizer of the order signs a takeover. Nothing here
// sends, holds or issues anything.
"use strict";

const { ethers } = require("ethers");
const { canonicalize, sha256 } = require("../canonical");

const coder = ethers.AbiCoder.defaultAbiCoder();
const SUBMISSION_DOMAIN = ethers.id("finchain-pouw.infra.submission/2");
const REFERENCE_DOMAIN = ethers.id("finchain-pouw.infra.reference/2");

const TYPES = {
  Attestation: [
    { name: "orderHash", type: "bytes32" }, { name: "provider", type: "address" },
    { name: "prober", type: "string" }, { name: "observationsHash", type: "bytes32" },
  ],
  Commitment: [
    { name: "orderHash", type: "bytes32" }, { name: "provider", type: "address" },
    { name: "key", type: "string" }, { name: "commitment", type: "bytes32" },
  ],
  Receipt: [
    { name: "orderHash", type: "bytes32" }, { name: "provider", type: "address" }, { name: "key", type: "string" },
    { name: "commitment", type: "bytes32" }, { name: "receivedAt", type: "string" },
  ],
  Reveal: [
    { name: "orderHash", type: "bytes32" }, { name: "valuesHash", type: "bytes32" }, { name: "revealedAt", type: "string" },
  ],
  Takeover: [
    { name: "orderHash", type: "bytes32" }, { name: "provider", type: "address" }, { name: "target", type: "string" },
    { name: "action", type: "string" }, { name: "notBefore", type: "string" }, { name: "notAfter", type: "string" },
  ],
};

const hashOf = (value) => `0x${sha256(canonicalize(value))}`;
/// The name of an order: the SHA-256 of its canonical text.
const orderHash = (order) => hashOf(order);
/// The name of a list of observations, of the values of a reveal.
const observationsHash = (observations) => hashOf(observations);
const valuesHash = (values) => hashOf(values);

const domainOf = (chainId) => ({ name: "finchain-pouw.infra", version: "2", chainId });
const one = (type) => ({ [type]: TYPES[type] });

/// The address that signed `message` as `type` under the order's chain, or null when the signature is not one.
function signerOf(chainId, type, message, signature) {
  try { return ethers.verifyTypedData(domainOf(chainId), one(type), message, signature); } catch { return null; }
}
const sameAddress = (a, b) => typeof a === "string" && typeof b === "string" && a.toLowerCase() === b.toLowerCase();

/// The answer a provider commits to, as one bytes32: a state root and its verdict on the claim, or an audit's figures.
function answerOf(service, opening) {
  if (service === "state-verification") return ethers.keccak256(coder.encode(["bytes32", "string"], [opening.computedRoot, opening.verdict]));
  if (service === "audit") return opening.figuresSha256;
  throw new Error(`no submitted answer in a ${service} order`);
}

/// A provider's commitment: it binds the order, the provider, the key (a block, a subject) and the answer, and shows
/// none of them without the salt. One provider's commitment opens for no other.
const submissionCommitment = ({ orderHash: oh, provider, key, answer, salt }) => ethers.keccak256(coder.encode(
  ["bytes32", "bytes32", "address", "string", "bytes32", "bytes32"], [SUBMISSION_DOMAIN, oh, provider, key, answer, salt]));

/// The purchaser's commitment to a reference value, published in the order before anyone delivers.
const referenceCommitment = ({ chainId, orderId, key, value, salt }) => ethers.keccak256(coder.encode(
  ["bytes32", "uint256", "string", "string", "bytes32", "bytes32"], [REFERENCE_DOMAIN, chainId, orderId, key, value, salt]));

const newSalt = () => ethers.hexlify(ethers.randomBytes(32));

// ---- making the records (the purchaser's tools, the provider's tools, the tests)

/// A prober's attestation of everything it observed of one provider under the order.
async function attest(wallet, order, provider, prober, observations) {
  const message = { orderHash: orderHash(order), provider, prober, observationsHash: observationsHash(observations) };
  return { prober, observations, signature: await wallet.signTypedData(domainOf(order.chainId), one("Attestation"), message) };
}

/// A provider's submission for one key: the commitment it signs, kept with its opening until the reveal.
async function commit(wallet, order, key, opening) {
  const oh = orderHash(order);
  const commitment = submissionCommitment({ orderHash: oh, provider: wallet.address, key, answer: answerOf(order.service, opening), salt: opening.salt });
  const signature = await wallet.signTypedData(domainOf(order.chainId), one("Commitment"), { orderHash: oh, provider: wallet.address, key, commitment });
  return { key, commitment, signature, opening };
}

/// The purchaser's receipt of a provider's commitment at a moment.
async function receipt(wallet, order, provider, key, commitment, receivedAt) {
  const message = { orderHash: orderHash(order), provider, key, commitment, receivedAt };
  return { receivedAt, signature: await wallet.signTypedData(domainOf(order.chainId), one("Receipt"), message) };
}

/// The purchaser's reveal of the reference values and their salts.
async function reveal(wallet, order, values, revealedAt) {
  const oh = orderHash(order);
  const message = { orderHash: oh, valuesHash: valuesHash(values), revealedAt };
  return {
    schema: "finchain-pouw.infra.reveal/2", orderId: order.orderId, orderHash: oh, revealedAt, values,
    signature: await wallet.signTypedData(domainOf(order.chainId), one("Reveal"), message),
  };
}

/// An authorizer's authorization of one provider's action on a target, valid from notBefore to notAfter.
async function authorize(wallet, order, provider, { authorizer, target, action = "takeover", notBefore, notAfter }) {
  const message = { orderHash: orderHash(order), provider, target, action, notBefore, notAfter };
  return { authorizer, target, action, notBefore, notAfter, signature: await wallet.signTypedData(domainOf(order.chainId), one("Takeover"), message) };
}

module.exports = {
  TYPES, SUBMISSION_DOMAIN, REFERENCE_DOMAIN, orderHash, observationsHash, valuesHash, domainOf, signerOf, sameAddress,
  answerOf, submissionCommitment, referenceCommitment, newSalt, attest, commit, receipt, reveal, authorize,
};
