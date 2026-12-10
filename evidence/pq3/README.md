# PQ-3 on Finchain Sepolia: the records

The records of item PQ-3 of the post-quantum round on Finchain Sepolia, chain 85422
(`docs/pq3.md` 7 to 9, `docs/decisions.md` 41): a work account, `PQWorkAccount`, does PoUW work on
the R2b deployment under ECDSA, moves to ETHFALCON-512 key A while ECDSA is trusted, then to key
B, and keeps one address throughout. The keys were made for the run, the account is admitted
under operator 5, and the figures are test points.

This file is the index. **The run is done: on 2026-12-07 the verifier, the two keys and the
account were deployed; three tenders were worked by the account in epochs 98, 102 and 103, under
ECDSA, key A and key B, each settled and confirmed; after each change the old credential's fresh
authorizations were refused; every check holds at block 1124981. The phases did not fall in
three consecutive epochs, because the first process ended while it waited (section 5). The
advisor's review of 2026-12-08 found the run technically accepted, as recorded, and recommended
PQ-3's closure; the owner adopted it on 2026-12-11, closing PQ-3 (`docs/decisions.md` 42.1,
A95).**

The records were made on E05 in `out/finchain-sepolia-pq3/` by release 0.4.1 and left the host as
one archive pasted from the terminal in two parts; put back together, its SHA-256 is
`c989ab2b199120fe7d4fcaf6c562b70ea47a0162645aff49dc882f57293da6f9`. It held these four files and
no key. Every file here is the archive's, byte for byte.

| File | Bytes | SHA-256 | What it is |
| --- | --- | --- | --- |
| `pq3-record.json` | 47748 | `cff95647a920e155b6726fbfa4c0a72b2ba7615b3cf52bdf1728def4429ca268` | the record (`finchain-pouw.pq3-run/1`): the deployment, the verifier, the account and its admission, the public keys and their pointers, the three tenders and their receipts, the refusals, the cost table, every transaction with its digest and signature, the ten checks and the result |
| `pq3-state.json` | 45995 | `279f9c90f8420debd114d79fee21dea9684011a9fc3fcc9aea2a398f0c509451` | the run's state as it ended: what the record was made from |
| `pq3-journal.jsonl` | 17944 | `e31286072f7e54bba8bf5324818b92b96bfc6026b772a78ed7e805ffaed12da5` | the journal: each of the 25 transactions when the endpoint took it and when it was confirmed |
| `run.log` | 4856 | `cd9610187a0e2793e8976790f1a5eb6a63fcb14b4744ca0e79de934cfb26a4c5` | the log of both processes; its last line names the host's path of the record, as a transcript does |

`test/pq3.evidence.test.js` reads `pq3-record.json` alone and checks it without the chain: the
code hashes of the account and the verifier are those of `build/v2` and `build/pq`; every
authorization the account executed or refused has the EIP-712 digest of the call it names, and its
signer is the credential of its generation - by recovery for ECDSA, by `ZKNOX_ethfalcon` built
from `build/pq` for the Falcon keys; the cost table has its four columns, the L1 data fee of each
receipt among them.

All times are UTC. Epochs last 7200 s: epoch 98 from 07:30:00 on 2026-12-07, epoch 99 from 09:30,
epoch 102 from 15:30, epoch 103 from 17:30 to 19:30.

## 1. The parties

| Party | Address | Sent |
| --- | --- | --- |
| the steward of round R2b | `0xdC4f433282f00170610d80703b952A250B4cdF50` | 3 transactions: the relayer's funding, the account's admission and its declaration |
| the demander of round I1 | `0x84dD36abf7C8bDC0D43f05986522205A479dE58f` | 13: three tenders minted, funded, accepted and confirmed, and the second confirmation |
| `pq3-relayer`, made for the run | `0xC34F23a136a5757D6BC2dae49C9293359C2262F4` | 9: the verifier, keys A and B, the account, and the account's five calls |
| `pq3-ecdsa`, made for the run | `0xC0F7587bE0e253daeb4DD07648b3C9953d22f8f9` | none: the account's first credential, which signs digests |

The deployment is R2b's (`deployments/finchain-sepolia-r2b.json`): policy
`0x4706599ee07452A4d102139411dA5796D6D8940f`, ledger `0xA37C344559cebC73086DBfAe8fF8c7a7dFd5577C`,
adapter `0xAe082F57FFcd34D2B6516Ed38b8205f5e22c567A`, ERC-8414 contract
`0xfA4ED44c3A06f9087D98BEfb99f69ff43b381908`. No contract of it was deployed again.

## 2. The deployment of the run, 07:20:55Z to 07:21:08Z

| Step | Block | Transaction | What |
| --- | --- | --- | --- |
| fund relayer | 1106692 | `0x5c70909ee550246961700e0b14485d9d96cca7fabc4fa8fd919e28b3241666cc` | 0.01 ETH from the steward |
| deploy ZKNOX_ethfalcon | 1106693 | `0xbdf15f14c3facd1193981d5fa09d3d4984a8d5d16d17775c80130a1633961bf2` | `0xa3D150279D708dAc77e059887e6297f04b27888d`, code hash `0xe6afe9bc1bdaed78d4644385f17dc56d38e38f9a2ef3d59c06ebdbb0c9fd1b90`, that of `build/pq` |
| store key A | 1106694 | `0x37698571c3c011804a2bbce687963631114103efb1f8a53a9b4f56f2c7a44c88` | pointer `0xc3F3AB926Fa4ef9571220E2B9eA2B08a163b55eb` |
| store key B | 1106695 | `0x7a54df1e6eab8ab713967c44736ca0d11c051c17aa521d7e368d6377c0eb5928` | pointer `0x7a5fC0F7aFCF92158f06b34D56a1b84aA3cca330` |
| deploy PQWorkAccount | 1106696 | `0xf683dd5ed51e9557e788bc8ebf87ebdf15885b174f2c8a1e4edce597332ba4d9` | `0x770c3De3d5df99B791205988439Cc6ab512098dA` under the ECDSA credential, code hash `0x4e8b071996217e808f97d2f82704612466ed6acc253522b56b10623ae3004fff`, that of `build/v2` |
| admit the account | 1106697 | `0xc98a2a879f360db301c76138111b7f3bd12016708fa6bbffd2b9f8e922a87343` | in force from epoch 98 |
| declare the account under operator 5 | 1106698 | `0x3451a504adaef5b0de177e38eb19d8e8567857b8024f85ab84fb9059730a354e` | in force from epoch 98 |

## 3. The three phases

| Phase | Epoch; first transaction | The account's calls | Token; receipt | Refused by `eth_call` |
| --- | --- | --- | --- | --- |
| 1 | 98; 07:30:22Z, blocks 1106975 to 1106979 | tender 1 submitted under ECDSA, nonce 0 | 23; 13, eligible | - |
| 2 | 102; 16:43:34Z, blocks 1123572 to 1123577 | the change to key A under ECDSA, nonce 1; tender 2 submitted under key A, nonce 2 | 24; 14, eligible | the ECDSA key for generations 2 and 1, at nonce 2, block 1123574 |
| 3 | 103; 17:30:21Z, blocks 1124975 to 1124981 | the change to key B under key A, nonce 3; tender 3 submitted under key B, nonce 4 | 25; 15, eligible | key A for generations 3 and 2, at nonce 4, block 1124977; key B's signature of tender 3 sent again, block 1124980 |

Before the change to key A, at block 1123570, the account's entitlement for epoch 98 read
54,931,640,625,000,000 points. In phase 3, after tender 3, the demander confirmed tender 2
again (`0x6c875d9854b110b9796e42e3cc5fbd602824e5de037212d0ed8744ea1cd47566`,
block 1124981): it returned receipt 14 and recorded none, the ledger holding 15 receipts before
and after. A second acceptance of tender 2 was refused with `TaskToken: not pending` by
`eth_call` at the same block.

## 4. The checks, at block 1124981

| Check | Result |
| --- | --- |
| the account is the fulfiller, the payee and the receipt's worker of all three tenders | holds |
| the three tenders were done under ECDSA, key A and key B, in three epochs one after another (worded so by release 0.4.1; it tested that each epoch is later than the one before, section 5) | holds |
| after each change, the old credential's fresh authorizations are refused, for the current generation and the one before | holds |
| a signature used once is refused when sent again | holds |
| the receipts from before each change are unchanged and still the account's | holds |
| the entitlement of epoch 98, read before the first change, is unchanged | holds |
| a second confirmation returns the receipt that exists and records none | holds |
| a second acceptance is refused, and the account holds one bounty per tender | holds |
| key B's signature verifies under `ZKNOX_ethfalcon` directly | holds |
| the account's nonce counts the five calls it made, and its generation the two changes | holds |

The cost table, with the L1 data fee of each receipt and the fee in all, is in `docs/pq3.md` 9.
The 25 transactions cost 13,016,274,346,613 wei in all.

## 5. The interruption and the resumption

The first process was started with `nohup` alone. It finished phase 1 at 07:30:31Z, wrote that it
would wait 7,190 s for epoch 99, and was no longer running when the owner looked at about 16:40Z;
the log has no line after that one from it, and its state held phase 1 done. Started again with
`setsid` at about 16:43Z, writing to the same log, it found epoch 102 with 46 minutes left, ran
phase 2 at once and waited for epoch 103 for phase 3. The journal holds each of the 25
transactions once taken and once confirmed: nothing was sent twice.

The likeliest cause is the hangup at the end of the terminal session that started it: Node.js
restores the default disposition of every signal at startup, so `nohup`'s ignoring of the hangup
does not reach the script. Release 0.4.2 ignores it in the script and in the Node.js processes it
starts, and the operation starts the run with `setsid` (`docs/pq3.md` 8, P132).

What the gap changed: no phase fell in epochs 99 to 101, and epoch 98's entitlement was read in
epoch 102, still before the first change. `scripts/pq3-run.js` begins a phase in the first epoch
after the previous phase's with at least 20 minutes left, and the second check tested that order;
its words "one after another", those of release 0.4.1, said more than it tested. No condition of
the acceptance asks for consecutive epochs (`docs/decisions.md` 41.1, 41.6).
