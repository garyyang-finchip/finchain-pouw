# Round R2b on Finchain Sepolia: the records

The records of round R2b (`docs/r2b-operation.md`): ledger v2 of release 0.2.3 deployed on Finchain
Sepolia, and worked for two epochs by the delegates of two agents' Cell Accounts, OG and cell-b,
under permits their owners sign. Records are labelled `public-testnet`, `controlled-self-test` and
`cell-account-integration`.

This file is the index. It says what each record is and where it came from, and gives every file's
SHA-256. **The round's run is done: ledger v2 was deployed and verified, both permits were signed,
and epochs 0 and 1 were worked through the delegates, sealed and audited (MATCH); the hosted
runner, holding no key, verified the deployment and audited both epochs with the same results
(step 9). The advisor accepted the round technically on 2026-11-29, B1 to B8 (section 7;
`docs/decisions.md` 26); the owner adopted it the same day (`docs/decisions.md` A89).**
Records are added as each step of the operation package is taken; none is replaced.

## 1. The preflight, 2026-11-28 (`preflight-20261128/`)

Run on E05 at commit `3c484778612df82804f2e1de7f2fcc11e57170c4` (release 0.2.3), with no key read
but the round's own: the identity check, the corrected probe, the endpoint reading, the three
round keys made by `scripts/keys.js`, and the funds check of each with the funds the configuration
gives it assumed (`fundsAssumed: true`). Then the steward's gas, sent on the Mac mini; and the
deployment plan for the genesis the owner chose, 2026-11-29T03:30:00Z (11:30 UTC+8). Each JSON
record and both plans were rebuilt from the output pasted from E05 and equal, byte for byte, the
SHA-256 computed there (`host-sha256.txt`).

| File | What it is |
| --- | --- |
| `identity-check.json` | `finchain-pouw.identity-check/1`: both accounts are contracts, account version 3, owner and operator their wallets; tender 5 owned by OG's account, submission 1 delivered by cell-b's account and accepted. Values read at the latest block (716037) |
| `cell-probe.json` | `finchain-pouw.cell-probe/2`: at finalized block 715417, its hash asked for again at the end; both cells' guards allow both delegated operations within 500,000 gas, and the accounts refuse a foreign signature within 200,000. The refusal of a foreign signature, not the path of a valid permit |
| `chain-reading-preflight.json` | `finchain-pouw.chain-reading/1`: finality lag 1,242 s; fee cap 0.001000502 gwei; data fee by `getL1FeeUpperBound` |
| `funds-steward-planned.json`, `funds-delegate-og-planned.json`, `funds-delegate-cell-b-planned.json` | the funds checks, each COVERED by `getL1FeeUpperBound`, with 50 % on the fees: the steward at 32,768 bytes a transaction, 11,450,000 gas, 19 transactions and 0.004 ETH sent, the delegates at 2,000 bytes; every one with its funds assumed, the steward's 0.02 included |
| `steward-funding.transcript.txt` | the owner's terminal on the Mac mini, where the chain's deployer key is: 0.02 ETH to the steward, transaction `0x832167bfbc84d57e13d43650340b4a7fa455b604caa3faf404ccf8522b30599f`, block 716188 |
| `og-key-location.transcript.txt` | the owner's terminal on E06: the OG's Finchain cell configuration names its owner and no key; its service is started with `--wallet /home/ec2-user/foga-og/wallet`. No key was printed |
| `plan-20261129T0330Z.txt` | the deployment plan for the chosen genesis: 17 transactions; nothing sent |
| `plan-A.txt` | an earlier plan with the genesis at 09:00Z, made before the owner chose; a planning record only, not run |
| `host-sha256.txt` | the SHA-256 of the eight records above as computed on E05 |

The advisor reviewed these records and the chosen plan on 2026-11-28 and found them sound for the
deployment; that is the advisor's finding. The advisor also read the funding transaction, and the
steward's balance at block 716594, from the public endpoint; those readings are the advisor's own
and are not among these records.

## 2. The operation script (`deploy-reviewed-r2b.sh`)

The command that sends the deployment, as the advisor wrote and reviewed it on 2026-11-28, in place
of the command set in the package's step 2. It is an operation record, not part of the release:
it is copied out of the repository and run from outside it, so that the checkout stays at the
reviewed commit, which it checks. It stops unless the checkout is clean and at that commit, the
three round addresses are those reviewed, and no manifest or journal of an earlier attempt is
there; it reads the three funds checks anew into a new directory, the steward's with its actual
balance, and goes on only if each meets the reviewed role, budget and both fee conditions and the
funding block is finalized (`WAIT`, exit 3, otherwise); it then deploys with `--yes` and keeps the
deployment's exit status and its log. Nothing in it is a key.

## 3. The deployment, 2026-11-28 (`deploy-20261128/`)

Run on E05 at 15:34 UTC+8 by the script of section 2, taken from main `ad95cf1` with the checkout at
`3c484778612df82804f2e1de7f2fcc11e57170c4`. The three funds checks read anew were each COVERED by
`getL1FeeUpperBound`, the steward's with its actual balance of 0.02 ETH, and the script passed
them. The steward then sent 17 transactions, nonces 0 to 16, in blocks 718288 to 718306, with
10,696,715 gas in all, and read everything back as configured; the deployment record holds 61
checks, all passed. Ledger `0xA37C344559cebC73086DBfAe8fF8c7a7dFd5577C`; genesis
2026-11-29T03:30:00Z (11:30 UTC+8), epochs of 7200 s; round R2a's ledger
`0x7180CdDA4aE494f551d196146E6fcCB717675F1a` named as superseded, and nothing of it read or changed.

| File | What it is |
| --- | --- |
| `manifest.json` | `finchain-pouw.deployment/2`: the six contracts with their code hashes, deployment transactions and blocks, the log starts, the guard of each account and the deployment it supersedes. The same bytes are `deployments/finchain-sepolia-r2b.json` |
| `deployment-20261128T073445Z.json` | `finchain-pouw.deployment-record/2`: every transaction, the hash of every build used, the 61 checks of the reading back, and a copy of the manifest |
| `deployment-20261128T073405Z.journal.jsonl` | the journal, one line per event: the plan, each transaction submitted and confirmed, and `finished` |
| `predeploy-20261128T073402Z-ItQ2eX/` | the directory the script made for this attempt: the three funds checks it read (`funds-steward.json`, `funds-delegate-og.json`, `funds-delegate-cell-b.json`), their SHA-256 as it wrote them (`funds.sha256.txt`), and `deploy.log`, the deployment's output |
| `deploy-run.transcript.txt` | the owner's terminal on E05: the script taken from the repository and checked against its reviewed SHA-256, its readings, its pass, the deployment and `exit 0`. Its lines from `finchain-sepolia-r2b (public-testnet` to the line before `Deployment command succeeded` are `deploy.log` |

The owner's paste of these records lost its beginning. The journal came through whole. The
manifest and the record were rebuilt from the journal's last line, `finished`, which carries both;
the end of the record that came through, 26 KB, equals the end of the rebuilt one. The owner then
computed on E05 the SHA-256 of the manifest, the record, the journal and `deploy.log`, and
confirmed that they equal those in section 5. The three funds checks equal, byte for byte, the
SHA-256 in `funds.sha256.txt`; that file is the three lines as pasted, and its own SHA-256 was not
computed on E05.

## 4. The verification and the permits, 2026-11-28 (`permits-20261128/`)

On E05 at 22:53 UTC+8 the endpoint was read (finalized block 730812, 1,284 s behind the latest), the
finalized block was found to hold block 718306, and `pouw verify` found the deployment a MATCH at
finalized block 730812: 53 checks, all `ok`. The two unsigned permits were generated from the
verified manifest, and then signed where the owner keys are, each by the key its node's service is
started with, located from that start command:

| Permit | Account | Delegate | Scope | Epochs | Nonce | Guard, binding | Digest | Signer |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| OG, signed on E06 | `0x9F7647013499C44B7E0432F5E9e22E4Afd447aD1` | delegate-og `0x928Fa5F1155d05E23c827bd31CdF42E5f621ff92` | 3: submit-g0, confirm-tender | 0 to 2 | 0 | `0x898644471a222Fd8EDd6aaB54476dE37ACE3a730`, 1 | `0x1c0e5ec865dba3a7dedc3b05618b17919a9c6d9030cb5ff4637ebf6a5e3b1b73` | `0x5Fee42D697975f6154164b29371c1c447F56fb4E` |
| cell-b, signed on E05 | `0x2Dd0c30383EcD6414e0b9DD6F10bf27BFe8715BB` | delegate-cell-b `0x1d7823CFb6891bb2aDc5F6D86081FD37C818b63E` | 1: submit-g0 | 0 to 2 | 0 | `0x898644471a222Fd8EDd6aaB54476dE37ACE3a730`, 1 | `0xc5e867116fe59e87cb3cd11dc5f61baa311e86528239573c50f1f1fce38acd5c` | `0x7dCE041276791F2371EA2e77F99119f22D32cd81` |

Both are typed data of the domain `PoUW Genesis Ledger`, version `2`, chain 85422, verifying
contract the ledger; the ledger, the guard and its binding are the manifest's, and the delegates
are the round keys of the plan. Before each signature the key's address was checked against the
owner wallet, and after it the record's digest and signer against the reviewed ones. The signer
recovered from each signature and its typed data, apart from the signing script, is the owner
wallet named, and each digest is that of its unsigned record. No transaction was sent by either
signature, and no FOGA service was stopped or restarted.

| File | What it is |
| --- | --- |
| `verify-and-unsigned-permits.transcript.txt` | the owner's terminal on E05: the endpoint reading, the verification with its 53 checks, and the two unsigned permits made |
| `chain-reading-20261128T145301Z.json` | `finchain-pouw.chain-reading/1`: the endpoint reading of that terminal, finalized block 730812, 1,284 s behind the latest |
| `verify-20261128T145301Z.json` | `finchain-pouw.ledger-v2.deployment-check/1`: the verification, `ok`, the six contracts' code and the 53 checks at finalized block 730812 |
| `permit-og.unsigned.json`, `permit-cell-b.unsigned.json` | `finchain-pouw.signed-statement/1`, each with its typed data and digest and no signature: what was reviewed before signing |
| `og-signing.transcript.txt` | the owner's terminal on E06: a clone at `3c48477` apart from the FOGA services, the address check, the signature, the check of digest and signer, the record's SHA-256 and the record |
| `permit-og.json` | the OG's permit, signed |
| `cell-b-key-location.transcript.txt` | the owner's terminal on E05: `foga-cell-b.service`, its user and its start command with `--wallet /home/ec2-user/foga-cell-b/wallet`, no environment file and no FOGA variable; and the identity check of the evening |
| `identity-check-signing-20261128T150031Z.json` | `finchain-pouw.identity-check/1` at block 731679: both accounts are contracts, account version 3, owner and operator their wallets, as in the preflight |
| `cell-b-signing.transcript.txt` | the owner's terminal on E05: the wallet directory listed, the address check, the signature, the check of digest and signer, the SHA-256 and the record |
| `permit-cell-b.json` | cell-b's permit, signed |

Each JSON record here was rebuilt from the output pasted from its host and equals, byte for byte,
the SHA-256 computed there, which each transcript shows. The JSON records of the endpoint reading
and of the verification, `chain-reading-20261128T145301Z.json` (`finchain-pouw.chain-reading/1`)
and `verify-20261128T145301Z.json` (`finchain-pouw.ledger-v2.deployment-check/1`, `ok`, 53 checks
at finalized block 730812), were pasted on 2026-11-29 and added with the records of the run; their
SHA-256 on E05 is in `verify-and-unsigned-permits.transcript.txt`.

## 5. The run, 2026-11-29 (`run-20261129/`)

All on E05, from the repository at `b00ed1c`, whose code is that of `3c48477`; times are UTC+8.

| When | Step | What the chain and the records show |
| --- | --- | --- |
| 11:55 | 4, the permits | The finalized block 754189 (03:30:50Z) past the genesis. The three checks at it - the OG's for submit-g0 and confirm-tender, cell-b's for submit-g0 - each `ACCEPTED` in epoch 0: the account with code, the signature key the owner wallet, the guard at binding 1 allowing it. Each names the SHA-256 of the signed permit it read, `4ca1abdc...` and `87d82dfd...` |
| 11:56 to 12:05 | 5, epoch 0 | Both funds checks COVERED by `getL1FeeUpperBound`, with the delegates' balances. The OG's audit job: `openEpoch` and `submitG0For`, blocks 754951 and 755035, receipt 1. cell-b's: block 755090, receipt 2. The OG's confirmation of tender 5, submission 1: block 755162, receipt 3, cell-b's account as worker, `declared-related`, `delivered-before-genesis`, 50 GMU measured and none subsidized. The OG's job again (B5): `alreadyRecorded`, receipt 1 and the contribution id of the first run, no transaction |
| 14:02 to 14:09 | 6, epoch 1 | The finalized block 758034 (05:39:00Z) past the end of epoch 0; both funds checks COVERED. Each run first recomputed epoch 0 at the finalized block - 3 receipts, agreeing and complete, the table hash of the audit of epoch 0. The OG's: `openEpoch` and `submitG0For`, blocks 758763 and 758805, receipt 4. cell-b's: block 758869, receipt 5 |
| 15:48 | 7, the seals | The steward's `seal 0`, block 761694, and `seal 1`, block 761775, each confirmed |
| 16:16 | 7, the audits | At finalized block 762108, which holds both: `audit 0` and `audit 1` with `--require-sealed`, each MATCH, `ok`, agreeing, complete and sealed, no finding and nothing undecided |

The close record of epoch 0 is in block 758763, in the transaction of the OG's `openEpoch` of
epoch 1: the ledger seals the epoch before when it opens an epoch, if that one is not sealed yet.
The steward's `seal 0` came after it, found epoch 0 sealed and recorded nothing; the close record of
epoch 1 is the steward's `seal 1`. Each audit names its own close record.

| Epoch | Mode | Receipts | GMU measured G0 / G1 | GMU subsidized G0 / G1 | Each cell | Allocated | Unallocated |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | controlled-self-test | 3: two audit jobs, one confirmation, all delegated | 20 / 50 | 20 / 0 | 10 GMU in G0; 25 points | 50 of 1000 | 950 |
| 1 | standard | 2: two audit jobs, delegated | 20 / 0 | 20 / 0 | 10 GMU in G0; 25 points | 50 of 1000 | 950 |

These are the figures that section 7 of the operation package expects. In both audits every entry
is `delegated`: its participant the cell's account, its sender and origin the cell's delegate, its
authorization the digest of the cell's permit, the guard
`0x898644471a222Fd8EDd6aaB54476dE37ACE3a730` at binding 1, the operator 1; the table hash is
`0x1be732818d713b76ae6402fcdcb2a891ed5ad8abf2a5f41480f69d34b66c2d55` in both. The OG's delegate
sent nonces 0 to 4 and cell-b's nonces 0 and 1; the FOGA nodes' keys sent nothing.

| File | What it is |
| --- | --- |
| `permit-checks.transcript.txt` | the owner's terminal: the variables, the endpoint reading past the genesis, the three permit checks |
| `permit-check-og-submit.json`, `permit-check-og-confirm.json`, `permit-check-cell-b-submit.json` | `finchain-pouw.ledger-v2.permit-check/2`, one for each check |
| `epoch-0.transcript.txt` | the owner's terminal: the status, the funds checks and the four commands of step 5 |
| `funds-delegate-og-epoch0-20261129T035609Z.json`, `funds-delegate-cell-b-epoch0-20261129T035609Z.json` | `finchain-pouw.chain-reading/1` with each delegate's balance, before epoch 0's work |
| `run-work-og-0.json`, `run-work-cell-b-0.json`, `run-bridge-og-0.json`, `run-work-og-0-repeat.json` | `finchain-pouw.ledger-v2.run/2`: the run records of step 5, the last the repeat of B5 |
| `epoch-1.transcript.txt` | the owner's terminal: the endpoint reading past the end of epoch 0, the status, the funds checks and the two commands of step 6 |
| `funds-delegate-og-epoch1-20261129T060309Z.json`, `funds-delegate-cell-b-epoch1-20261129T060309Z.json` | the funds checks before epoch 1's work |
| `run-work-og-1.json`, `run-work-cell-b-1.json` | the run records of step 6, each with its recomputation of epoch 0 |
| `seal-and-audit.transcript.txt` | the owner's terminal: a first attempt at the seals that stopped before reading a key, the seals, the endpoint reading past them, the two audits |
| `audit-epoch-0.json`, `audit-epoch-1.json` | `finchain-pouw.ledger-v2.audit/1` with `--require-sealed`, at finalized block 762108 |

Each JSON record here was rebuilt from the output pasted from E05 and equals, byte for byte, the
SHA-256 computed there:

```
92fc391f6c5165c53903aa819910b6ab83b1bde5fbee6bddd289b91643a53ef5  permit-check-og-submit.json
78f45683fbf9211c1a1fbd5be66c228490508a1690fd57faa258fe9fdecca7e5  permit-check-og-confirm.json
d156bed633b57b463e718a06c13e9ba29f86b03b3f8c6702fac320128b957297  permit-check-cell-b-submit.json
d2f283875304a47559f1a85a652a4acea77c92a1c98cb67bcc71b489a0d72ed5  funds-delegate-og-epoch0-20261129T035609Z.json
b8d6ae7357b3e290b1c238fad43793cfca7b24864492d19c72fe55d66ed446c4  funds-delegate-cell-b-epoch0-20261129T035609Z.json
c6a45e6774143f312444d9a459f57d9a4636b0d3cdf4a800826e24ef05b5bd42  funds-delegate-og-epoch1-20261129T060309Z.json
26795244b5050f24a6d81a512d9dc9025019fd84e856639c966bdac67caf2d8d  funds-delegate-cell-b-epoch1-20261129T060309Z.json
74199dfef2fe3d04584b87f94f3f4f7942fe76331a78549630d4af5a58a6973b  run-work-og-0.json
53467f363f71ae8e5c5886fca59776ca7409512f9b58c99512ed6b07b2c790d2  run-work-cell-b-0.json
5eefed7a06fdf47aceae9ec8c431690e1caa2c9542a99855a5bffd3ad990a3f8  run-bridge-og-0.json
e9619d217e602b7c345b4d2328289ec08ff7e62927b0b66114cf608442268049  run-work-og-0-repeat.json
f84aab1082cc8b2670ef106ffbe5ede34286b34297403ed30fff75611cfa8e52  run-work-og-1.json
d2a915481d22eacda4e66a0b949604e638ecc4a84954069d48393ed753b3bb98  run-work-cell-b-1.json
f019f0e4bc877149eb4f133f2b5924e25a6677c6fc6d5964c1a567660597ccb9  audit-epoch-0.json
33ea79e4ec0e1fa28a80e7beecc437f8afe62268d9872db45b54a1401eb9c8cc  audit-epoch-1.json
```

Rows B1 to B7 of the operation package's acceptance table name evidence that is now in this
directory and the ones before it; row B8 is the hosted runner's, section 6. The advisor's
technical acceptance is in section 7; the owner adopted it the same day.

## 6. The hosted runner, 2026-11-29 (`hosted-ci/`)

The workflow `ci`, run by hand by the owner on 2026-11-29 at 08:42 UTC (16:42 UTC+8) on `main` at
`5ebc94f848800f02316b73a86e9988123ec01570`, with the manifest
`deployments/finchain-sepolia-r2b.json`, the epochs `0 1` and `require_sealed` set: run ci #5,
`https://github.com/garyyang-finchip/finchain-pouw/actions/runs/46243843544`. It holds no key and
reads the public endpoint only.

| Seen on the run page | |
| --- | --- |
| Outcome | Success, 2 min 38 s in all; the job `test` 2 min 34 s, the job `audit` 27 s |
| Artifact `audit` | 11.4 KB, `sha256:312c60c7f7fa6e363b49798b251f396dacc59b1d52d4fb6ef537d44a496fc302`; downloaded, and the archive has that digest. Its four files are this directory |
| Artifact `local-run` | 417 KB, `sha256:6cccc917ddb193d903a751f146d4706daf04e402559759ba9446a4e414f8d522`; not downloaded |

| File | What it says |
| --- | --- |
| `run.json` | `finchain-pouw.audit-run/1`: the repository, the commit `5ebc94f`, the run's address, Linux/X64, Node v22.23.5, the manifest, the epochs `0 1`, `requireSealed` true |
| `verify.json` | `finchain-pouw.ledger-v2.deployment-check/1` at finalized block 762864: `ok`, 53 checks, all `ok` |
| `audit-epoch-0.json`, `audit-epoch-1.json` | `finchain-pouw.ledger-v2.audit/1` with `--require-sealed` at the same finalized block 762864: each `ok`, agreeing, complete and sealed, no finding and nothing undecided |

The runner's audits and those of E05 (section 5, at block 762108) are the same in every member
but the block read, when it was read and the two hashes: the same seed, digest, subject, receipt
count, measured and subsidized GMU, receipts, table, operators, allocation and close record, and
the table hash `0x1be732818d713b76ae6402fcdcb2a891ed5ad8abf2a5f41480f69d34b66c2d55` in both
epochs. `resultHash` covers the block read, so the two runs, at two blocks, do not share it; with
the block of E05's audit in place of its own, each of the runner's audits has exactly the
`resultHash` of E05's.

## 7. The advisor's technical acceptance, 2026-11-29

The advisor reviewed the round's records at `68452532657f24e44d6f9b6fc6c1989162b7c552` - this
directory, the manifest, the operation package and the hosted run - and accepted the round
technically against the acceptance table of `docs/r2b-operation.md` 8:

| Row | What | The advisor's finding |
| --- | --- | --- |
| B1 | The preflight | pass: the identity check and the corrected probe, with the hashes of the original records |
| B2 | The deployment | pass: 17 transactions confirmed, the journal complete, 61 checks of the reading back, `pouw verify` at a finalized block |
| B3 | The account identities | pass: the Cell Accounts are the participants, both cells under operator 1 |
| B4 | The route | pass: the permits' digests and signers recomputed, the permit checks before the first work, the delegates, the guard binding and each receipt's epoch |
| B5 | No double entry | pass: the repeat recorded already, its receipt and contribution id kept, no transaction |
| B6 | The figures | pass: in each epoch 25 test points to each cell, 50 allocated and 950 not |
| B7 | The host's audits | pass: both epochs agreeing, complete and sealed at a finalized block |
| B8 | The hosted runner | pass: its verification and its sealed audits agree with the host's results |

Software 0.2.3 ran the round; release 0.2.4, a later correction of the endpoint reading, was
reviewed apart and found sound, and no record of the round is rewritten to it. The advisor kept
three statements exact: the confirmation of tender 5 was the OG's, as demander, through its
delegate, and the worker credited is cell-b; that receipt earns nothing because it was delivered
before the genesis, and `declared-related` is a label of its own; and epoch 0 was closed by the
opening of epoch 1, the steward's `seal 0` changing nothing. Of the hosted run, the advisor read
the public run page and its artifact digest, the four records here and their six hashes; the
hash of the downloaded `audit.zip` is the executor's evidence (section 6). The hosted runner is
another place of execution reading the same public endpoint, not a second source of the chain's
state.

The acceptance covers the controlled integration of Cell Accounts on a public test network: the
identities, the bounded delegation, the guard, the measurement, the deduplication, the
allocation, the seals and the recomputation. It does not show agent software acting by itself, an
independent third party, a production AI service, redeemable points or token rights, or PoUW on
mainnet. The owner adopted the acceptance on 2026-11-29 (`docs/decisions.md` 26, A89).

## 8. Every file's SHA-256

```
b6680c516efe76b372b7ff59a4ae1ed40ae8747ed96a7d092ecc7e7b458c8580  deploy-20261128/deploy-run.transcript.txt
2ad401a081d46d2a4ac88bb57c39ebb127a67207985f90005b8341adb5958d14  deploy-20261128/deployment-20261128T073405Z.journal.jsonl
0598f4c1fea2f014f30778059a38e296ae958bc30ada42d04d52f4c47e3a6f0a  deploy-20261128/deployment-20261128T073445Z.json
0845e85c7a7555fdbb30c798b5491ed57d1343fbb80ef351b7185368b5a69804  deploy-20261128/manifest.json
9583e82c765ea84f0833a275683528f31667712ee451c017fd2d21a39b1b4922  deploy-20261128/predeploy-20261128T073402Z-ItQ2eX/deploy.log
dd5beb3fb37705382799cb4d55447a9b5b15911efc33a037a08cf3f14eb3fa43  deploy-20261128/predeploy-20261128T073402Z-ItQ2eX/funds-delegate-cell-b.json
77895d37d9ac0f2f1af081edd8bb7ec9b5ba6dcb671c151b92dd1162520b0a58  deploy-20261128/predeploy-20261128T073402Z-ItQ2eX/funds-delegate-og.json
dbe595c83b8fc11e332129a715f9c274b60afc3b261006750575fcbdd574f72e  deploy-20261128/predeploy-20261128T073402Z-ItQ2eX/funds-steward.json
1ddce94ca4bafbdddb9e1c396b688c635a4901a2eb39ccab7cdd4ccb51edcabd  deploy-20261128/predeploy-20261128T073402Z-ItQ2eX/funds.sha256.txt
d5f52cc722e130c263f6bf6ab6b209a8a865780d64ea24b27f0f8ba3e481523d  deploy-reviewed-r2b.sh
9df23ab2cf668a1c5596c490f95ab07ea305d7beb932374bea4f5811a17ccc6c  hosted-ci/audit-epoch-0.json
537e8a0fd329b311065ee00b0116fe0e1e6e30fc82f7f1c10015bf018265d790  hosted-ci/audit-epoch-1.json
cc494adcb216a53a6c39dc1ef845fd397cce389755f788b136794c5ccffd175f  hosted-ci/run.json
c2606bb4545ac97a1ce39db6518cfdd930479939faeb5c0e42bfad5e1d861bb1  hosted-ci/verify.json
407ebb017934e3e7d16cb40af2bf70419ba38638aece74a54acbeef807e9bbe8  permits-20261128/cell-b-key-location.transcript.txt
af601b03df62121d6c362103222c916a540815f3aa7ab65b14393249582f7609  permits-20261128/cell-b-signing.transcript.txt
35119d8c1250565c4e4b1ddcf828d7276abdff2fa623c8d87830f2e4c39956cd  permits-20261128/chain-reading-20261128T145301Z.json
3351a38c0d20a31e7cb45d80b98cf45c14e27950b83601fcfa66348be1196637  permits-20261128/identity-check-signing-20261128T150031Z.json
230d21c9f63a1b2dc909aeb75e139b6c6a7fce82ba884723223d8ceb75e8833e  permits-20261128/og-signing.transcript.txt
87d82dfdecdf193d42f85273b9ca2aec95339bb09fde6328215893739218831e  permits-20261128/permit-cell-b.json
1eb958c6c1e26383513563566ee4f018a3a10a827ff6fbd1e938b36f55afd38a  permits-20261128/permit-cell-b.unsigned.json
4ca1abdc18e595296e99d54cf2076e42ed4430dbf1936717b26591c4b0202fea  permits-20261128/permit-og.json
f6e0f74ff1c38b87dc6695129bb376b59f7a8147ed6834f29ddc46802fd036dc  permits-20261128/permit-og.unsigned.json
5930e363d7777680654c3c59a80d61887daed340db21898dd466c8c269c2924b  permits-20261128/verify-20261128T145301Z.json
673c011685465eef0db2347c1b5a09d5653fad725072ff6c2ccfab18f4f5740c  permits-20261128/verify-and-unsigned-permits.transcript.txt
3be5d769c8f6302c786dfef109c987cae8d60832e56ddfe2c7609231f0ce555e  preflight-20261128/cell-probe.json
c1b2471fbee6ee59bdc93d951ba8e2a71f36440a4dcf23aa4b1b2845df7515bf  preflight-20261128/chain-reading-preflight.json
e95c8d5ce76b2dc0338efd81ce1fef884adb0b80d713e7661523da4278f39836  preflight-20261128/funds-delegate-cell-b-planned.json
f1320a61913b5f37e0a6f8042e9564dcb3e541e16dcaa87a45c757e83a6c8e00  preflight-20261128/funds-delegate-og-planned.json
dbf5ec42225f85c787d51b006057abe1be404e2c862c65534aeb9de23601bce4  preflight-20261128/funds-steward-planned.json
43c38d306f210c317b5fb0d01477a99ddbc9d96ffb5603826ee71a5350942c00  preflight-20261128/host-sha256.txt
3df75e48ddc5012519696476294a0eac35667d8cdd7c5eddaee9c3eb8e255c51  preflight-20261128/identity-check.json
1ba6148c8a506e8d58176ac411ea5bd7f33fc1b7a7cc0b73b7d1683d5a5cd5e1  preflight-20261128/og-key-location.transcript.txt
dd9c64fffca2233abb86d150632f13fc9ddd879b00e52b6bab97fb8c3491005f  preflight-20261128/plan-20261129T0330Z.txt
93e71197b81701f6a912ba892bc4a178481752033834188855462f21904bc3a8  preflight-20261128/plan-A.txt
35171260401a11366bca965015a619a993c2bb8b118fa2a67b52861e0c58a73b  preflight-20261128/steward-funding.transcript.txt
f019f0e4bc877149eb4f133f2b5924e25a6677c6fc6d5964c1a567660597ccb9  run-20261129/audit-epoch-0.json
33ea79e4ec0e1fa28a80e7beecc437f8afe62268d9872db45b54a1401eb9c8cc  run-20261129/audit-epoch-1.json
d7a8e9812f51cf706b153325a90dee33b93eebb2fa83b460c10d8b8087b909b2  run-20261129/epoch-0.transcript.txt
c6094e238a95d3a1713342e1fbf7dee72f936a745ee675ff8de85a625ec78c85  run-20261129/epoch-1.transcript.txt
b8d6ae7357b3e290b1c238fad43793cfca7b24864492d19c72fe55d66ed446c4  run-20261129/funds-delegate-cell-b-epoch0-20261129T035609Z.json
26795244b5050f24a6d81a512d9dc9025019fd84e856639c966bdac67caf2d8d  run-20261129/funds-delegate-cell-b-epoch1-20261129T060309Z.json
d2f283875304a47559f1a85a652a4acea77c92a1c98cb67bcc71b489a0d72ed5  run-20261129/funds-delegate-og-epoch0-20261129T035609Z.json
c6a45e6774143f312444d9a459f57d9a4636b0d3cdf4a800826e24ef05b5bd42  run-20261129/funds-delegate-og-epoch1-20261129T060309Z.json
d156bed633b57b463e718a06c13e9ba29f86b03b3f8c6702fac320128b957297  run-20261129/permit-check-cell-b-submit.json
78f45683fbf9211c1a1fbd5be66c228490508a1690fd57faa258fe9fdecca7e5  run-20261129/permit-check-og-confirm.json
92fc391f6c5165c53903aa819910b6ab83b1bde5fbee6bddd289b91643a53ef5  run-20261129/permit-check-og-submit.json
00f7e8dd615e0377ba848a6f83cb50ab73078b6d0343e1339e6bd8fa23f3206c  run-20261129/permit-checks.transcript.txt
5eefed7a06fdf47aceae9ec8c431690e1caa2c9542a99855a5bffd3ad990a3f8  run-20261129/run-bridge-og-0.json
53467f363f71ae8e5c5886fca59776ca7409512f9b58c99512ed6b07b2c790d2  run-20261129/run-work-cell-b-0.json
d2a915481d22eacda4e66a0b949604e638ecc4a84954069d48393ed753b3bb98  run-20261129/run-work-cell-b-1.json
e9619d217e602b7c345b4d2328289ec08ff7e62927b0b66114cf608442268049  run-20261129/run-work-og-0-repeat.json
74199dfef2fe3d04584b87f94f3f4f7942fe76331a78549630d4af5a58a6973b  run-20261129/run-work-og-0.json
f84aab1082cc8b2670ef106ffbe5ede34286b34297403ed30fff75611cfa8e52  run-20261129/run-work-og-1.json
d69eecc64bd9d37f8a4a8fbea139e15440b5e6e72b21a01548735a50c48385cb  run-20261129/seal-and-audit.transcript.txt
```
