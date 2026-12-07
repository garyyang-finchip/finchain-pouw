// Falcon-512 keys and signatures, from the NIST encodings the C reference implementation writes to
// the forms the on-chain verifiers of third_party/ethfalcon read (ZKNOX_ethfalcon, ZKNOX_falcon).
// Encodings only: this file reads no chain and holds no key. The decoding is as strict as the NIST
// reference's crypto_sign_open and the verifiers' own decoders (third_party/ethfalcon/src/
// ZKNOX_falcon_encodings.sol, ZKNOX_falcon_utils.sol): a key or a signature they would refuse is
// refused here.
//
//   public key, NIST   897 bytes: 0x09, then the 512 coefficients of h, 14 bits each, big-endian
//   signed message     2 bytes of signature length, the 40-byte salt, the message, 0x29, compressed s2
//   on chain           ntth: h in the NTT domain, 16 coefficients of 16 bits to a word, 32 words;
//                      setKey takes abi.encode(uint256[] ntth). An ERC-7913 signature is the salt
//                      followed by s2, coefficients mod q, compacted the same way: 40 + 1024 bytes.
//
// The forward NTT is ZKNOX's (_ZKNOX_NTTFW_vectorized in ZKNOX_NTT_falcon.sol), with its table.

"use strict";

const { ethers } = require("ethers");

const N = 512;
const Q = 12289;
const SALT_LEN = 40;
const PUBLIC_KEY_BYTES = 897;
const SIGNATURE_BYTES = SALT_LEN + 32 * 32;
const MAX_COMPRESSED = 666; // the verifiers' bound on the compressed s2, header excluded

// psi^bitrev(i) mod q for i < 512, sixteen 16-bit values to a word, lowest first: the table of
// _ZKNOX_NTTFW_vectorized. test/pq3.test.js holds it against the vendored source.
const PSIREV_WORDS = [
  "16e40c7b04bc29930e25261022510dd61fdb166802d22ae80fcb1be72a3a0001", "05471c8f1970230116c4139f1e1216602549244324622dce2c4c25c00a4f1d2c",
  "270b2bdb222012c50e8023c2254612ee2ad313de0bc623802ceb2c462b6f090f", "2d2b1dfe28c42f752531299e1f622b68093e24161ce1246e2c191f212fb00c13",
  "27d81c1d0cd40b410ca902d9232807dd06a00594014e097a19861218112404ec", "18ea1ce720a525561a5b00910d830e351f7a260d2e9e0d36218629221bc62193",
  "2624056522011fb01c841b2e10b629780220169f0153265d000903fe01e024e7", "1b030b1500821eff095c116423210f6d1c360895007609ac1687033b215d2c48",
  "2bec0b2b26501394164224a112fd01620ec22108030501862bd61c1401ba0961", "2de0139b0e78258b1fd2126a00f206012a61214e2407001b1c2506601cec03f9",
  "268b186a277625fb0bab17860e3e267c2c96213d29ba1c911f4513e0139303ea", "077805622e4e1f10094d1abd200101ed0cb02b4a149d04901ddc2e6d085f2bd8",
  "2910067f1dd32a6f0a9014ab134a0e3411552ffe0c4d2f611cca2f900f4b0876", "05cc1ce22525144b0a550fd527001c4f1114087e1ec324e2233a0fd906990d24",
  "2031273824bd2b800c72151f27b3065e0db614d40b3126bf2468207725832352", "01dc0dcb13290f910608277f01a41a4a00f30bc8029f244923c11bba22b926a2",
  "118d237f27f814f9150728ea015e05e818cb29d22a30263d05cb171b04ef0031", "129207422e57230e0b6d015b2154284a02d300ae069d24400a5f199a1915254f",
  "28f424bf27fe07a2267217fe02400f7b22380d6a00da0b5c28ce093910130bd6", "050d1d801d5b15352e3c171401a20ebc14d5281216f408e9009c253220800f97",
  "20302171048717662c4d2b872a850145249a214f0fed2051028c168617d30127", "14b1181a0f7405502b511bc126061817063a28571c0f17490a842f5910ca0d01",
  "2cbe1850220f1090052723b302c50fce081e045810e207a601b9039a2bdf2012", "1b780efa18e21eb01a932413292e23ce263a247d169629e32fc10e4802ab099b",
  "2800133005292f41228c12ac125a13c10313226703f21aa523ca1fb824991b88", "27b2009724ea0f75171226382e52062b0c662fcd2533052b22f9185a190f02a5",
  "10742c320d6e24e52bb0008e19d00d9518892c8c1c7007a42c160dcc2f102fc7", "1df117bd0cbf21f117b40e1220112e5c2da408fe01f81f8c16fe12ae1a27242c",
  "2be71e4915450f14258604a6211717e621342f6e1ab11161128d1a601d4c1e8e", "2c0717252bf022471a3b07b526d92b0314c3201613341f1d2df70879234313d7",
  "294101901808135421c61ada191b17f82fc90c7f14561a6807c306a60ded028e", "2b1b03cd1ac62ab207820f27206328102e83013c206d01d417cd0e7e154614db",
];
const PSIREV = PSIREV_WORDS.flatMap((w) => {
  const x = BigInt(`0x${w}`);
  return Array.from({ length: 16 }, (_, j) => Number((x >> BigInt(16 * j)) & 0xffffn));
});

const bytesOf = (x) => ethers.getBytes(x);

/// The 512 coefficients of a NIST-encoded public key.
function decodePublicKey(pk) {
  const b = bytesOf(pk);
  if (b.length !== PUBLIC_KEY_BYTES || b[0] !== 0x09) throw new Error("not a NIST Falcon-512 public key");
  const h = [];
  let acc = 0;
  let accLen = 0;
  for (let i = 1; i < b.length; i++) {
    acc = ((acc << 8) | b[i]) & 0xffffff;
    accLen += 8;
    if (accLen >= 14) {
      accLen -= 14;
      const w = (acc >> accLen) & 0x3fff;
      if (w >= Q) throw new Error("a public key coefficient is not below q");
      h.push(w);
    }
  }
  if (h.length !== N || (acc & ((1 << accLen) - 1)) !== 0) throw new Error("not a NIST Falcon-512 public key");
  return h;
}

/// The forward NTT of ZKNOX's verifiers.
function ntt(poly) {
  if (poly.length !== N) throw new Error("not a polynomial of 512 coefficients");
  const a = poly.map((c) => BigInt(c));
  const q = BigInt(Q);
  let t = N;
  for (let m = 1; m < N; m <<= 1) {
    t >>= 1;
    for (let i = 0; i < m; i++) {
      const s = BigInt(PSIREV[m + i]);
      const j1 = 2 * i * t;
      for (let j = j1; j < j1 + t; j++) {
        const u = a[j];
        const v = (a[j + t] * s) % q;
        a[j + t] = (u + q - v) % q;
        a[j] = (u + v) % q;
      }
    }
  }
  return a.map(Number);
}

/// 512 coefficients, each below 2^16, as 32 words of 16.
function compact(poly) {
  if (poly.length !== N) throw new Error("not a polynomial of 512 coefficients");
  const words = Array(32).fill(0n);
  poly.forEach((c, i) => {
    if (!Number.isInteger(c) || c < 0 || c >= 65536) throw new Error("a coefficient does not fit in 16 bits");
    words[i >> 4] |= BigInt(c) << BigInt(16 * (i & 15));
  });
  return words;
}

/// The key of a NIST public key as the verifiers store it: ntth, and abi.encode(ntth) for setKey.
function onchainKey(pk) {
  const ntth = compact(ntt(decodePublicKey(pk)));
  return { ntth, setKeyArgument: ethers.AbiCoder.defaultAbiCoder().encode(["uint256[]"], [ntth]) };
}

/// comp_decode of the NIST reference: the 512 coefficients of a compressed s2, mod q, and the bytes used.
function decompress(b, offset, end) {
  const x = [];
  let v = offset;
  let acc = 0;
  let accLen = 0;
  const next = () => {
    if (v >= end) throw new Error("truncated signature");
    acc = ((acc << 8) | b[v++]) & 0xffff;
  };
  for (let u = 0; u < N; u++) {
    next();
    const byte = (acc >> accLen) & 0xff;
    const s = byte & 128;
    let m = byte & 127;
    for (;;) {
      if (accLen === 0) { next(); accLen = 8; }
      accLen -= 1;
      if ((acc >> accLen) & 1) break;
      m += 128;
      if (m > 2047) throw new Error("a signature coefficient is too large");
    }
    if (m === 0 && s) throw new Error("a signature encodes -0");
    x.push(s ? Q - m : m);
  }
  if ((acc & ((1 << accLen) - 1)) !== 0) throw new Error("the signature's padding bits are not zero");
  if (v - offset >= MAX_COMPRESSED) throw new Error("the compressed signature is too long");
  return { s2: x, end: v };
}

/// A NIST signed message: its salt, its message and s2 (coefficients mod q). `mlen` is the
/// message's length, which the encoding does not carry.
function decodeSigned(sm, mlen) {
  const b = bytesOf(sm);
  if (b.length < 2) throw new Error("not a signed message");
  const slen = (b[0] << 8) | b[1];
  if (slen === 0 || b.length !== 2 + SALT_LEN + mlen + slen) throw new Error("the signed message's lengths do not agree");
  const salt = b.slice(2, 2 + SALT_LEN);
  const message = b.slice(2 + SALT_LEN, 2 + SALT_LEN + mlen);
  if (b[2 + SALT_LEN + mlen] !== 0x29) throw new Error("not a compressed Falcon-512 signature");
  const { s2, end } = decompress(b, 2 + SALT_LEN + mlen + 1, b.length);
  if (end !== b.length) throw new Error("the signed message has trailing bytes");
  return { salt: ethers.hexlify(salt), message: ethers.hexlify(message), s2 };
}

/// The arguments of the verifiers' four-argument `verify(h, salt, s2, ntth)` for a signed message.
function verifyArguments(pk, sm, mlen) {
  const { salt, message, s2 } = decodeSigned(sm, mlen);
  return [message, salt, compact(s2), onchainKey(pk).ntth];
}

/// The ERC-7913 signature of a 32-byte digest: salt || compacted s2. The signed message must carry
/// exactly that digest.
function erc7913Signature(sm, digest) {
  const { salt, message, s2 } = decodeSigned(sm, 32);
  if (message.toLowerCase() !== ethers.hexlify(bytesOf(digest)).toLowerCase()) throw new Error("the signed message is not of this digest");
  const words = compact(s2).map((w) => ethers.zeroPadValue(ethers.toBeHex(w), 32));
  const sig = ethers.concat([salt, ...words]);
  if (bytesOf(sig).length !== SIGNATURE_BYTES) throw new Error("internal: wrong signature length");
  return sig;
}

module.exports = {
  N, Q, SALT_LEN, PUBLIC_KEY_BYTES, SIGNATURE_BYTES, PSIREV_WORDS,
  decodePublicKey, ntt, compact, onchainKey, decodeSigned, verifyArguments, erc7913Signature,
};
