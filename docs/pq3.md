# PQ-3: a work account moves to a post-quantum scheme

Item PQ-3 of the post-quantum round (`docs/decisions.md` 39.4): one test party moves to a
candidate scheme, does real PoUW work, and rotates its credential; it is accepted when the new
authorization does the work, the old one is refused, the party's receipts and entitlements carry
over and are claimed once, and the verification gas and the L1 data cost are measured. Release
0.4.0 builds it and runs it on the in-process network. The run on Finchain Sepolia (85422), which
the order of the round put after phase 1, is free to follow since the owner adopted phase 1 on
2026-12-07 (`docs/decisions.md` A93); it keeps the advisor's rulings of that day (41.1).

## 1. The scheme

| | Primary: ETHFALCON-512 | For comparison: Falcon-512 |
| --- | --- | --- |
| What it is | Falcon-512 (n = 512, q = 12289) with the hash-to-point a Keccak-256 counter mode where Falcon has SHAKE256 | Falcon-512 as NIST submitted it, SHAKE256 hash-to-point |
| Verifier | `ZKNOX_ethfalcon` (ERC-7913 `verify(key, hash, signature)`, `setKey`) | `ZKNOX_falcon` |
| Use here | the account's post-quantum credential | correctness against the NIST test vectors, and gas |
| Source | ETHFALCON, commit `5d60fa17f98fc1ca5f1791d9145c5d81a18b6152`, MIT | the same |

Both are copied byte for byte under `third_party/ethfalcon`, with the licences and a `NOTICE` that
names the commit, and `SHA256SUMS`. `scripts/build-ethfalcon.js` compiles the two verifiers into
`build/pq` with the repository's own profile (optimizer on, 10,000 runs, EVM version cancun) and
solc 0.8.39, where the profile names 0.8.25; `build/pq/build-record.json` says so. Upstream marks
the verifiers experimental and unaudited. ETHFALCON is not the Falcon that NIST will standardize
as FN-DSA (FIPS 206, not yet published): its signatures verify under `ZKNOX_ethfalcon` alone.
ML-DSA (EIP-8051) and Falcon (EIP-8052) as precompiles are drafts that no upgrade schedules; ML-DSA
is the next round's.

## 2. The account

`contracts/v2/pq/PQWorkAccount.sol`, compiled by the v2 compiler, beside the frozen contracts and
changing none of them; nothing of the protocol depends on it.

- **One address.** The account is the party: the worker the ledger records, the fulfiller of its
  ERC-8414 submissions and the payee of their rewards. No key is any of these.
- **The credential** is an ERC-7913 signer: 20 bytes are an ECDSA address (secp256k1, low s);
  more are a verifier's address followed by the key it reads - for ETHFALCON, `ZKNOX_ethfalcon`
  and the 20-byte pointer its `setKey` returned. The key itself sits in the code of that pointer,
  which cannot change.
- **One entry.** `execute(target, value, data, deadline, signature)` makes one call as the account.
  Anyone may send it: the sender only relays, and pays the gas. The signature is over an EIP-712
  digest - domain `PQWorkAccount`, version `1`, the chain id and the account; the message the
  generation, the nonce, the target, the value, the data and the deadline - checked against the
  current credential. The nonce is used before the call.
- **Rotation.** `changeCredential` is callable by the account alone, so only through `execute`
  under the credential it replaces, and raises the generation. Every signature is over the
  generation: an authorization the old credential signed, used or not, is void under the new one.
- **The cost of the check** is in each `Executed` event: the gas from loading the credential to the
  verifier's answer, measured inside the transaction.
- **No recovery path.** A lost key strands the account, which holds test funds only. A migration
  happens while the old credential is trusted (`docs/decisions.md` 39.3), as both rotations here do.

## 3. The path the work takes

The party is a worker. The ledger gives an account with code at most 200,000 gas for a signature on
the delegated path; an ETHFALCON verification takes about 1.35 million, so the account acts
directly, as the frozen contracts already allow: it submits to the ERC-8414 contract itself, the
demander accepts and confirms through the tender adapter, and the receipt names the account as
the worker. A second confirmation of the same submission returns the receipt that exists; a
second acceptance is refused by the ERC-8414 contract.

## 4. The signer

`tools/pqsign/pqsign.c` with the C reference implementation under
`third_party/ethfalcon/falcon/nistfalcon/src`, compiled with ETHFALCON defined by
`tools/pqsign/build.sh` into `out/pqsign` (a C compiler is needed; nothing is downloaded). That
build of the reference, with the repository's own NIST test generator, reproduces the repository's
`test/ethfalcon512-KAT.rsp` byte for byte. `pqsign keygen <file>` writes the secret key to a new
file of mode 0600 and prints the public key; `pqsign sign <file> <digest>` prints the signed
message; the secret key is printed nowhere. A Falcon key of the account is a key of its own: never
a chain key, a FOGA key or a PoUW worker key, and its file never leaves the host that made it.
`client/lib/falcon.js` turns the NIST encodings into what the verifiers read: the key in the NTT
domain for `setKey`, the signature as the salt followed by s2 (40 + 1,024 bytes).

## 5. The run on the in-process network

`test/pq3.test.js`, from a reset network each time; its Falcon signatures are recorded in
`test/vectors/pq3-account.json` by two test keys made for the recording and deleted after it, and
each is used only after the test has computed the same digest. In order:

1. Under ECDSA in epoch 0, a tender: the account submits through a relayer, the demander accepts
   and confirms. The account is the fulfiller, the payee of the 0.002 ETH and the receipt's worker.
2. In epoch 1, the entitlement of epoch 0 is read; ECDSA changes the credential to ETHFALCON key A
   (generation 2).
3. The old ECDSA key signs a fresh authorization of a new submission, once for generation 2 and
   once for generation 1: both refused, nothing submitted. Key A makes the same call, and a second
   tender.
4. Key A changes the credential to key B (generation 3); in epoch 2 key A's fresh authorizations,
   for generation 3 and for generation 2, are refused; key B completes a third tender, and its own
   signature sent again is refused.
5. The receipts of epochs 0 and 1 are unchanged and still the account's; the entitlement of epoch 0
   is what it was; a second confirmation returns the receipt that exists; a second acceptance is
   refused; the account holds three rewards, one per accepted submission.

The NIST test vectors (`test/vectors/falcon-kat.json`, the first four of each of the repository's
two known-answer files) verify under their own verifier and not under the other. A second test
refuses an expired deadline, a high-s ECDSA signature, a change of credential from outside, an
empty credential or a verifier without code, a truncated Falcon signature and an ECDSA signature
under the Falcon credential.

## 6. The costs measured

On the in-process network, release 0.4.0. The verification gas is the account's own measure; the
transaction gas is the receipt's; the calldata is the transaction's input.

| Call | Scheme | Signature bytes | Verification gas | Transaction gas | Calldata bytes |
| --- | --- | --- | --- | --- | --- |
| submit, tender 1 | ECDSA | 65 | 7,035 | 207,635 | 516 |
| change to key A | ECDSA | 65 | 7,015 | 101,795 | 484 |
| submit, probe | ETHFALCON-512 | 1,064 | 1,349,382 | 1,546,216 | 1,508 |
| submit, tender 2 | ETHFALCON-512 | 1,064 | 1,350,556 | 1,547,174 | 1,508 |
| change to key B | ETHFALCON-512 | 1,064 | 1,350,814 | 1,415,074 | 1,476 |
| submit, tender 3 | ETHFALCON-512 | 1,064 | 1,350,470 | 1,547,136 | 1,508 |

The raw verification of the NIST test vectors 0 to 3, by `eth_estimateGas`: 1,388,980 to 1,390,890
under `ZKNOX_ethfalcon` and 3,706,361 to 3,746,630 under `ZKNOX_falcon`. The in-process network has
no L1 data fee: the run on 85422 reads it from each receipt and from the chain's gas price oracle,
beside the same four columns.

## 7. The run on Finchain Sepolia

On the R2b deployment (`deployments/finchain-sepolia-r2b.json`, epochs of two hours), with no
contract of the protocol deployed again: the two verifiers from `build/pq`, the two keys stored
by `setKey`, the account from `build/v2/PQWorkAccount.json` under an ECDSA test key made for it,
the steward's admission of the account and its operator's declaration - both in force from the
next epoch - and tenders new to the deployment, so that no receipt of them exists before. The flow
is that of section 5; the records add each transaction's L1 data fee. The operation package is the
next delivery. Whether a scheme is enabled on 8454 follows the results.
