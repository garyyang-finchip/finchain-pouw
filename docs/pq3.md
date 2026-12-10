# PQ-3: a work account moves to a post-quantum scheme

Item PQ-3 of the post-quantum round (`docs/decisions.md` 39.4): one test party moves to a
candidate scheme, does real PoUW work, and rotates its credential; it is accepted when the new
authorization does the work, the old one is refused, the party's receipts and entitlements carry
over and are claimed once, and the verification gas and the L1 data cost are measured. Release
0.4.0 builds it and runs it on the in-process network; release 0.4.1 adds the run on Finchain
Sepolia (85422), which the order of the round put after phase 1 and which is free since the owner
adopted phase 1 on 2026-12-07 (`docs/decisions.md` A93). Both keep the advisor's rulings of that
day (41.1). **PQ-3 is closed: the owner adopted its technical closure on 2026-12-11, with P132 and
option A for the mainnet (`docs/decisions.md` A95).**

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

`scripts/pq3-run.js` (release 0.4.1), on the R2b deployment
(`deployments/finchain-sepolia-r2b.json`, epochs of two hours), with no contract of the protocol
deployed again. Who does what:

| Key | Where | Does | Never |
| --- | --- | --- | --- |
| `steward` of round R2b | `~/pouw-keys/finchain-sepolia-r2b` on E05 | funds the relayer; admits the account and declares it under operator 5, both in force from the next epoch | anything else in this run |
| `inf-demander` of round I1 | the same directory | mints and funds three tenders new to the deployment, accepts the account's submissions, confirms them to the ledger | anything of the account |
| `pq3-relayer`, made for the run | the same directory | deploys `ZKNOX_ethfalcon` from `build/pq`, stores keys A and B, deploys the account from `build/v2`; sends every call of the account | authorize anything: it only relays |
| `pq3-ecdsa`, made for the run | the same directory | the account's first credential: signs digests, holds no funds and sends nothing | - |
| `pq3-falcon-a`, `pq3-falcon-b`, made for the run | the same directory, read by `out/pqsign` alone | the ETHFALCON credentials | leave E05 |

The run is that of section 5, in three epochs from the one the admission is in force in, each
later than the one before, each phase beginning with at least 20 minutes of its epoch left:

1. A tender under ECDSA.
2. The entitlement of the first phase's epoch, read; the change to key A; the old ECDSA key signs a
   fresh authorization of the next submission for the current generation and for the one before,
   and both are refused; a tender under key A.
3. The change to key B; key A refused in the same two ways; a tender under key B; its own signature
   refused when sent again; a second confirmation of the second tender, which returns its receipt
   and records none; a second acceptance of it, refused.

A refusal is the account's answer to `eth_call` at a block the record names, so that anyone can
ask again; nothing is spent on a transaction that must fail. The record, `pq3-record.json`, holds
the checks of the acceptance read at one block, the cost table - the verification gas, the
transaction's gas, the calldata bytes and the L1 data fee from each receipt, in columns of their
own - every transaction, digest, signature and public key, and no secret. Whether a scheme is
enabled on 8454 follows the results.

Before delivery the script ran end to end on a development node, twice, from an empty state to
the record: every condition held, the costs as in section 6, and a second `run` after the record
sent nothing. The owner ran it on E05 on 2026-12-07, and every condition held (section 9).

## 8. The operation, on E05

In the checkout, with round R2b's key directory. A C compiler builds the signer: if
`command -v cc` finds none, the distribution's `gcc` (`sudo apt-get install -y gcc`, or
`sudo dnf install -y gcc`).

```
cd ~/finchip/finch/finchain-pouw && git pull --ff-only
M=deployments/finchain-sepolia-r2b.json; K=~/pouw-keys/finchain-sepolia-r2b; O=out/finchain-sepolia-pq3
A="--manifest $M --keys $K --out $O"
node scripts/pq3-run.js plan $A
```

`plan` reads only: it names the steward as the policy has it and as the key file has it, the
demander's admission and operator, the balances, the epoch and the time left in it, and the next
step. Then the keys, which sends nothing, and the deployment, planned and then sent:

```
node scripts/pq3-run.js keys $A
node scripts/pq3-run.js deploy $A
node scripts/pq3-run.js deploy $A --yes
```

`deploy` prints the account's address and the epoch from which it is admitted. The run, which
waits for its epochs by itself, up to six hours:

```
setsid nohup node scripts/pq3-run.js run $A --yes --wait >> $O/run.log 2>&1 < /dev/null &
tail -f $O/run.log
```

`Ctrl-C` ends the `tail`, not the run. `setsid` gives the run a session of its own, which a
closing terminal does not reach, and since release 0.4.2 the script ignores a hangup itself.
`nohup` alone does not keep a Node.js process: Node.js restores the default disposition of every
signal at startup, and on 2026-12-07 the first run, started with `nohup` alone, ended while it
waited for its second epoch (section 9). If the run stops - a reboot, a lost endpoint - the same
line carries on where it stopped and adds to the log; a transaction it has sent is never sent
again. It ends with the checks, each `holds`, the cost table and exit status 0. The records come
back by `cat`:

```
cd $O && tar czf /tmp/pq3.tgz pq3-record.json pq3-state.json pq3-journal.jsonl run.log
base64 -w 76 /tmp/pq3.tgz | split -l 400 -d - /tmp/pq3.part. && ls /tmp/pq3.part.*
cat /tmp/pq3.part.00
```

and each further part the same way.

## 9. The results on Finchain Sepolia

The owner ran section 8 on E05 on 2026-12-07 with release 0.4.1. The records are in
`evidence/pq3/`, whose `README.md` indexes them; `test/pq3.evidence.test.js` recomputes from them
every authorization the account executed or refused - its EIP-712 digest from the call it names,
its signer by recovery or by the verifier built from `build/pq`. The checks were read at block
1124981, and every condition of the acceptance (`docs/decisions.md` 41.1) holds.

From 07:20:55Z, in blocks 1106692 to 1106698: the steward funded the relayer with 0.01 ETH; the
relayer deployed `ZKNOX_ethfalcon` at `0xa3D150279D708dAc77e059887e6297f04b27888d`, stored keys A
and B, and deployed `PQWorkAccount` at `0x770c3De3d5df99B791205988439Cc6ab512098dA` under the
ECDSA credential `0xC0F7587bE0e253daeb4DD07648b3C9953d22f8f9`, each code hash that of the build in
this repository; the steward admitted the account and declared it under operator 5, from epoch 98.
Epochs last two hours; epoch 98 began at 07:30:00Z.

| Phase | Epoch; first transaction | The submission's credential | Token; receipt | Refused by `eth_call` |
| --- | --- | --- | --- | --- |
| 1 | 98; 07:30:22Z | ECDSA, generation 1 | 23; 13, eligible | - |
| 2 | 102; 16:43:34Z | key A, generation 2 | 24; 14, eligible | the ECDSA key for generations 2 and 1, block 1123574 |
| 3 | 103; 17:30:21Z | key B, generation 3 | 25; 15, eligible | key A for generations 3 and 2, block 1124977; key B's signature sent again, block 1124980 |

The account is the fulfiller, the payee and the receipt's worker of all three tenders. Its
entitlement for epoch 98, 54,931,640,625,000,000 points, read at block 1123570 before the first
change, was the same at block 1124981, and receipts 13 and 14 were unchanged there. A second
confirmation of tender 2 in block 1124981 returned receipt 14 and recorded none, the ledger
holding 15 receipts before and after; a second acceptance of it was refused with `TaskToken: not
pending`; the account holds three bounties of 0.0001 ETH, one per tender. Key B's signature
verifies under `ZKNOX_ethfalcon` directly; the account's nonce is 5 and its generation 3.

The costs, each from the transaction's receipt; the gas price was 1,000,251 wei throughout:

| Call | Scheme | Signature bytes | Verification gas | Transaction gas | Calldata bytes | L1 data fee, wei | Fee in all, wei |
| --- | --- | --- | --- | --- | --- | --- | --- |
| submit, tender 1 | ECDSA | 65 | 7,035 | 209,874 | 612 | 2,307,020 | 209,928,985,394 |
| change to key A | ECDSA | 65 | 7,015 | 101,819 | 484 | 90,562,767 | 101,935,119,336 |
| submit, tender 2 | ETHFALCON-512 | 1,064 | 1,350,900 | 1,549,963 | 1,604 | 486,609,003 | 1,550,838,649,716 |
| change to key B | ETHFALCON-512 | 1,064 | 1,350,384 | 1,414,704 | 1,476 | 199,062,589 | 1,415,258,153,293 |
| submit, tender 3 | ETHFALCON-512 | 1,064 | 1,350,642 | 1,549,537 | 1,604 | 217,777,877 | 1,550,143,711,664 |

The execution gas makes the cost: the L1 data fee is under 0.1 percent of every call's fee here.
A submission under ETHFALCON-512 takes about 7.4 times the gas of one under ECDSA, and its
signature is 16 times the bytes. The verification gas is that of section 6 within 0.04 percent -
it varies with the signature - and a submission's calldata is 96 bytes longer than there, because
the run's tenders carry longer labels in their result URIs. The run's 25 transactions cost
13,016,274,346,613 wei in all: the steward's three, the relayer's nine and the demander's 13.

The phases fell in epochs 98, 102 and 103, not 98, 99 and 100. The first process, started with
`nohup` alone, finished phase 1 at 07:30:31Z, wrote that it would wait 7,190 s for epoch 99, and
was no longer running when the owner looked at about 16:40Z; it wrote nothing more, and its state
held phase 1 done. Started again with `setsid` at about 16:43Z, it found epoch 102 with 46 minutes
left, ran phase 2 at once and waited for epoch 103. Each of the 25 transactions is in the journal
once taken and once confirmed: nothing was sent twice. The likeliest cause is the hangup at the
end of the terminal session, which `nohup` does not keep from a Node.js process (section 8). The
script required each phase in a later epoch than the one before, never the next one; the record's
second check reads "in three epochs one after another", the wording of release 0.4.1, and what it
tested holds. Release 0.4.2 words it as tested (P132). The gap moved the reading of epoch 98's
entitlement to epoch 102; it was still read before the first change.

What the run does not show: it is one account under one operator, with keys made for the run, on
a test network whose figures are test points; ETHFALCON is experimental and unaudited upstream.
Whether a scheme is enabled on the Finchain mainnet follows these results and is for the review
(`docs/decisions.md` 41.6). The advisor's review of 2026-12-08 found PQ-3 technically accepted,
recommended its closure and recommended that the mainnet enable no scheme in this round, with
ML-DSA-44 compared next on 85422 by the same flow (`docs/decisions.md` 42.1). The owner adopted
PQ-3's closure and option A on 2026-12-11 (A95): no scheme is enabled on the mainnet and no date set
until the ML-DSA comparison and a security review.
