# Round I1 on Finchain Sepolia: the records

The records of round I1 (`docs/inference-operation.md`): the `g1.inference` profile, its builds
those of release 0.3.1, deployed with release 0.3.2 beside the ledger v2 deployment of round R2b on
Finchain Sepolia, and worked with release 0.3.3 by commit, reveal and the reference, with a
deterministic stand-in in the model's place. The records carry the labels of the deployment the profile's manifest extends,
`public-testnet`, `controlled-self-test` and `cell-account-integration`; the round's own four keys
(the steward, the demander, the worker and the settling party) are the owner's, so the round is a
controlled self-test.

This file is the index. It says what each record is and where it came from, and gives every
file's SHA-256. **The round's run is done: the profile was deployed, three tenders were worked,
two settled and confirmed as whole task units and one refused on the record, epoch 38 was sealed,
and its audit is a MATCH with the profile's manifest and with the R2b manifest. The conditions of
the acceptance table (`docs/inference-operation.md` 7) are met by these records (section 4). The
round's acceptance is the advisor's and the owner's: advisor review and owner adoption pending.**

The records were made on E05 in `out/finchain-sepolia-i1/` and left the host as one archive pasted
from the terminal; its SHA-256, `ebfde0548674aaa012d33d2ba57a79fa3c9612b8c3095dbf8321148dbc117803`,
was computed on E05 and again on the archive put back together from the paste. Every file here is
the archive's file, byte for byte. `deployments/finchain-sepolia-i1.json` is
`deploy-20261201/manifest.json`, byte for byte.

## 1. The preflight, 2026-12-01 (`preflight-20261201/`)

| File | What it is |
| --- | --- |
| `verify-before.json` | `finchain-pouw.ledger-v2.deployment-check/1`, client 0.3.2: `pouw verify` on the R2b manifest, `ok`, at finalized block 868824. The R2b deployment as its manifest says, before anything of the round |
| `chain-reading-steward.json` | `finchain-pouw.chain-reading/1`: finality lag 1,280 s, fee cap 0.001000502 gwei; the steward's funds, 0.01598 ETH, NOT COVERED against 4,225,000 gas, ten transactions of 32,768 bytes each and 0.017 ETH forwarded. The balance was below the 0.017 ETH the steward forwards whatever the data fee; the owner then deposited 0.5 ETH from Sepolia through the OptimismPortal to the same address, and the check run again said COVERED (its output was read in the terminal and not kept as a record) |

## 2. The deployment, 2026-12-01 (`deploy-20261201/`)

`scripts/deploy-inference.js` of release 0.3.2 with `--yes`, by the R2b steward
`0xdC4f433282f00170610d80703b952A250B4cdF50`, at 20:39Z (04:39 UTC+8 on 2026-12-02): ten
transactions in blocks 871455 to 871464. `InferenceVerifierV1` at
`0x3471398200911efe407CdDb458f0D128dCdD0114`, `InferenceModuleV1` at
`0x5C11bEF622205716423a3A436f15283405404Db0`; the profile version 1 registered from epoch 33 with
base 50 GMU, at most 500 GMU per worker and epoch, the set's root
`0x041bb022baeef95d5c3ab793ecd9ddaa511d6a5fd917383818e955ea6cf97176` and the issuers' root
`0xa4ad3314a1092b5c7911ca628d444e7ffd4e904860c7d0e1da0f8646e8f04507`; `inf-demander` admitted under
operator 3 and `inf-worker` under operator 4; the three round keys funded with 0.012, 0.003 and
0.002 ETH.

| File | What it is |
| --- | --- |
| `manifest.json` | `finchain-pouw.deployment/2`: the R2b manifest with the two contracts and the profile added, naming the manifest it extends by SHA-256 |
| `published-set.json` | `finchain-pouw.fixture-set/1`: the acceptance set's committed form, three fixtures without a reference or a salt, its root the one registered |
| `deploy-inference-record.json` | `finchain-pouw.deploy-inference/1`: the plan, the two contracts with their deployment transactions and code hashes, the version registered; the read-back agrees |
| `deploy-inference-20261201T203940Z.journal.jsonl` | the journal: each of the ten transactions written down when taken and again when confirmed (20 lines) |

## 3. The run, 2026-12-02 (`run-20261202/`)

All times UTC; epoch 38 runs from 07:30:00 to 09:30:00.

| Step | Records | What they show |
| --- | --- | --- |
| Demands, 07:21 | `demand-acc-00N.json` | tenders 10, 11 and 12, one per fixture, each minted with the verifier as acceptance authority, configured with the set's root and two deadlines and funded with 0.002 ETH (blocks 890704 to 890712). Commit deadlines 07:36:18, 07:36:24, 07:36:30; reveal deadlines 07:51:18, 07:51:24, 07:51:30. Each record holds the task document its tender binds |
| Answers | `answer-acc-00N.json` | the stand-in's answer files, written by the operator from the set: the references of acc-001 and acc-003, and acc-002's with its amount raised by one |
| Commitments, 07:29 | `commit-acc-00N.json`, `envelope-acc-00N.json` | one per tender, submission 1, blocks 890946 to 890948, before each commit deadline; each record keeps the salt, the answer as canonical text and the envelope, `supply.form: stand-in`. Each envelope's hash is the one its commitment record holds and its reveal states |
| Reveals, 07:42 | `reveal-acc-00N.json` | blocks 891350 to 891352: after the commit deadlines, before the reveal deadlines |
| Decisions, 07:53 | `decide-acc-00N.json` | by `inf-settler`, after the reveal deadlines: tender 10 settled (block 891676), tender 11 refused on the record, reason mismatch, its reference `0x3acf89bd...3fd45` revealed beside the answer `0xff8fc27f...5dcd5` (block 891677), tender 12 settled (block 891678) |
| Confirmations, 07:53 | `confirm-acc-001.json`, `confirm-acc-003.json` | by `inf-demander`, in epoch 38: receipt 6 for tender 10, eligible, a whole unit (block 891679); receipt 7 for tender 12, a whole unit, measured and not subsidized under the pair cap (reason 9: the second receipt of the same worker and demander in the epoch) (block 891680) |
| Seal | (in the audits) | epoch 38 sealed by transaction `0xcf25f3caa69008ad816c32e695dffff2dce45ad90800466b6869da2625a735bc`, block 894839, 09:39:10 |
| Audits | `audit-epoch-38.json`, `audit-epoch-38-r2b-manifest.json` | `finchain-pouw.ledger-v2.audit/1` at finalized block 894924 with `--require-sealed`, the first with the profile's manifest, the second with the R2b manifest: each `ok`, agreeing with the ledger, complete, no finding, nothing undecided; two receipts, G1 measured 100 GMU and subsidized 50; of the epoch's 62.5, 14.0625 allocated to operator 4 and 48.4375 unallocated. For each receipt the settlement path is re-decided from the chain: outcome settled, the commitment recomputed from the reveal transaction, the unit a member named by the set, expected and stated 1, the envelope hash the worker's. The two records have the same result hash, `c054dbdc0f0b49b21b34542e79113e9b50721536879c9d577c4b2f4bc714368b` |

## 4. The acceptance table, against the records

| Condition (`docs/inference-operation.md` 7) | In the records |
| --- | --- |
| The deployment | the two contracts at the manifest's addresses, read back with the code hashes of the builds; the version from epoch 33 with both roots; `verify-before.json` and the audit with the R2b manifest find the R2b deployment unchanged |
| The tenders | three, the verifier their authority, configured once with the set's root and two deadlines, funded with 0.002 ETH each |
| The commitments | three, each before its commit deadline; each envelope `supply.form: stand-in` |
| The reveals | three, after the commit deadline and before the reveal deadline |
| The decisions | tenders 10 and 12 settled; tender 11 refused, reason mismatch, its reference revealed |
| The receipts | two, receipts 6 and 7, each a whole task unit with its content key and the worker's envelope hash; the first eligible |
| The audit of epoch 38 | agrees, complete; each receipt's path re-decided and its commitment recomputed from the reveal transaction; the same result with the R2b manifest |

One fact outside the table: each envelope names the request id
`0x0000000000000000000000000000000000000000000000000000000000000000`. Release 0.3.3 gave the
envelope a request id only from a supply file, and the stand-in's commit has none; the demand
records hold the real ones. The envelopes are kept as they were made, and their hashes are in the
receipts; release 0.3.4 takes the request id from the tender's task document (`docs/decisions.md`
34.3).

## 5. What the records do not show

Anything a model did: every answer is the stand-in's, and every envelope says so. Demand from
anyone but the owner: the demander, the worker and the settling party are keys he holds, under
two operators that are not declared related. The bounties moved between his keys. Round I1 is
evidence of the path, of the two contracts on a public chain and of the commands.

## 6. SHA-256

| File | SHA-256 |
| --- | --- |
| `preflight-20261201/chain-reading-steward.json` | `63ebdc7dd2040d4d91e2c740d561c550506633095cb01034239048223e7662ac` |
| `preflight-20261201/verify-before.json` | `b1a5d80f0a8de234f740711dd59f74e0f7345356c29e7ad527077a8641e848fd` |
| `deploy-20261201/deploy-inference-20261201T203940Z.journal.jsonl` | `dacf76e6fd222e7f88d0bb5cc5b729f3bad4b427d53625a3ff2ecc94b0e2fe88` |
| `deploy-20261201/deploy-inference-record.json` | `6872526272a5e4f58141385e2ffe1ded23ea5413ef8e8108e8a5ddbf2ed7831a` |
| `deploy-20261201/manifest.json` | `6432d032c555cf28dd860268d7a0d23900a69f0f9cd38655504d08ad0378a4f7` |
| `deploy-20261201/published-set.json` | `85ce8bb718d41170b9062d0cf7ddd3b4a4b1afd15dd371f8b31e98ecc6fb6dc2` |
| `run-20261202/answer-acc-001.json` | `283f2f9ed68785c2b4d96cf552bcc61fec8f2d9641ba4feac5c13c1b901f9e49` |
| `run-20261202/answer-acc-002.json` | `1c02cd175015eb200046cd751c87ec1cfaa0d48273c2e31c11ff7a8a3597413a` |
| `run-20261202/answer-acc-003.json` | `3809a6dcd155a605216571e9934f4185f84cd921414d51164ab84bf0e033aee5` |
| `run-20261202/audit-epoch-38-r2b-manifest.json` | `0603207ad6469af23b604e347932468fddc948d975ca433bbf6018fc8ee8c43e` |
| `run-20261202/audit-epoch-38.json` | `cdb979f132f9e8af050413cfb30a0ccd7d943e8b2f6e3a122534ec8b017ecbd1` |
| `run-20261202/commit-acc-001.json` | `cd4a75af12d566145546327c10ad37edd18613d69e8a8b0ac39bf25380f89a01` |
| `run-20261202/commit-acc-002.json` | `30d6195e376317e7684151555adb9c3940229f3cd1fff88c4dbebef3e5f50e3b` |
| `run-20261202/commit-acc-003.json` | `5f7ad8331840c15407f73c9851c4b89527812bac8ea10a83a9cdaac3252efc8a` |
| `run-20261202/confirm-acc-001.json` | `0bd9082b59b884352c6480d2859ee98048e0c6b6b458b108de6880a4ce0f945a` |
| `run-20261202/confirm-acc-003.json` | `e1a628a21b379815e0a7531afe77f2ce8966a93fbc42173bd48e9175d8b249be` |
| `run-20261202/decide-acc-001.json` | `31a2992c462c94eda226dbf91c588939f2c21dfd2cc131e3e98b9776c8a9a6a9` |
| `run-20261202/decide-acc-002.json` | `44c79c0d22dfec80cfa901486b9bce330e0ebf2a5855dcfff4cae205763ed501` |
| `run-20261202/decide-acc-003.json` | `1cf8fb615f405f12e9ac5ef20ab1901707b487572240789b219466d96515c5a4` |
| `run-20261202/demand-acc-001.json` | `d44489c0f700387ae62a27174a94ce07524afe3b22e1b095f8d3461bb0102213` |
| `run-20261202/demand-acc-002.json` | `83d07e51013af8803668e7999ccf2ed4dde43894e0f945410c0edc9c2b5af737` |
| `run-20261202/demand-acc-003.json` | `e3d01a4df23b1b8325a3bb658fd246f05bcdc633a1ca15ff45f2b3c2d79c95a1` |
| `run-20261202/envelope-acc-001.json` | `a3daf630358f566d5f7b50d43dff0c724f72eb868eba25012edb80db340c221b` |
| `run-20261202/envelope-acc-002.json` | `09103bfd0e78780b418b45ba0786b0fed5b72d137f6ff3536c696aedc0e08eaf` |
| `run-20261202/envelope-acc-003.json` | `067a67d80e6179150c26f94171efe9b4f018637365cc3d2afce299999275cada` |
| `run-20261202/reveal-acc-001.json` | `76df30d13dbeec352a63a21ea589cc53bc7ec05d7d38c6c3ef7234ff5516453b` |
| `run-20261202/reveal-acc-002.json` | `5b9d357439bba09976a62b42e7619a681da739c25badcfb649317c60877098b0` |
| `run-20261202/reveal-acc-003.json` | `669701f1d7662839d252e0919eb57b4b98d63a3546c5cc03eecb8ac393b89b7b` |
