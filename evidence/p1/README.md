# Phase 1 on the Finchain mainnet: the records

The records of phase 1 of PoUW on the Finchain mainnet, chain 8454 (`docs/mainnet-operation.md`,
A90, A91): the ERC-8414 contract deployed from `build/erc8414`, ledger v2 beside it from the
committed builds, the `g1.inference` profile from epoch 0 with a fresh acceptance set, a round of
five tenders answered by MiniMax-M3.1-Flash and worked by commit, reveal and the reference, a G0
job in the next epoch, both epochs sealed and audited at a finalized block. The records carry the
deployment's environment and labels, `mainnet`, `controlled-self-test` and `test-points`: every
key is the owner's, made for this deployment, and the figures are test points.

This file is the index. **The run is done: the ERC-8414 contract, ledger v2 and the profile were
deployed on 2026-12-05; five tenders were demanded, answered by the model, committed, revealed,
decided by the reference and all five settled and confirmed as whole task units in epoch 2; the
worker's G0 job in epoch 3 recomputed epoch 2 and agreed; epochs 2 and 3 were sealed, and their
audits at finalized block 763051 are each `ok`, agreeing and complete. The round ran in epochs 2
and 3, not in epochs 0 and 1 as the package planned, and the fundings were smaller than planned
(section 7). The conditions of the acceptance table (`docs/mainnet-operation.md` 7) are met by the
records, with those two differences (section 8). The advisor's review of 2026-12-07 recommended
its adoption, and the owner adopted it the same day, closing phase 1 (`docs/decisions.md` A93).**

The records were made on E05 in `out/finchain-mainnet-p1/` by release 0.3.8 and left the host as
one archive pasted from the terminal in three parts; its SHA-256,
`cd09693340541e53a17ffc47b8eeae9970424a4aab7a08326a2be8bd3a3af68a`, was computed on E05 and again
on the archive put back together. The archive held no key and no acceptance set. Every file here
is the archive's, byte for byte; the round's log file `round.log`, which names paths of the host
(`docs/decisions.md` 31.3), is the archive's one file left out, and what it shows is in
`round/round.json` and `round/round.journal.jsonl`. `deployments/finchain-mainnet-p1.json` is
`deploy/manifest.json` and `deployments/finchain-mainnet-p1-inference.json` is
`inference/manifest.json`, each byte for byte.

All times are UTC. The genesis is 2026-12-05T09:32:41Z and an epoch lasts two hours: epoch 0 from
09:32:41, epoch 1 from 11:32:41, epoch 2 from 13:32:41, epoch 3 from 15:32:41 to 17:32:41.

## 1. The endpoint and the steward's funds, 2026-12-05 (steps M1, M2)

| File | What it shows |
| --- | --- |
| `chain-reading-public.json` | the public endpoint at 07:21:02Z: chain 8454, latest block 716443 zero seconds old, the finalized block 715194 behind it by 2498 s, a fee cap of 1,000,502 wei a unit of gas, the data fee by `getL1FeeUpperBound`. The endpoint was current, and every step ran through it; host A's endpoint was not needed |
| `chain-reading-steward.json` | the steward `0xb03a3e587c4122dFdBB04626cd91A12EA5499885` at 07:37:13Z, after the chain deployer's transfer from the Mac mini: 0.008 ETH held, 0.004047 needed with the margin for 19,500,000 gas in 18 transactions and 0.004 ETH of fundings; COVERED |

## 2. The ERC-8414 contract (step M3, `task-token/`)

`scripts/deploy-task-token.js` by the steward at 08:49Z, its first transaction (nonce 0): the
contract `0x027bf3a7fcDD293d440bC9faD09bf62f38830451` in block 719097, transaction
`0x756989ad892a87eb7d709a4e7387c8b68e891ff7eefa5d81400f8bda9f1a4ec3`, 5,294,207 gas. The three
read-backs are `ok`: the code on chain is the build's, code hash
`0xc574b6609c02562149e4d847c7e7eeb2941358543e3a1f3f7ba1e34af097a2aa`, that of the covenant World's
contract on Finchain Sepolia; the name and symbol are `Finchain PoUW Task` and `PTASK`; no code at
block 719096. The record names the build `build/erc8414/TaskToken.json` and its build record by
SHA-256.

| File | What it is |
| --- | --- |
| `task-token.json` | the deployment record (`finchain-pouw.task-token-deployment/1`) |
| `task-token-20261205T084926Z.journal.jsonl` | the journal: the transaction when taken and when confirmed |

## 3. Ledger v2 (step M4, `deploy/`)

`scripts/deploy-v2.js --task-token` from `deployments/finchain-mainnet-p1.config.json`, 09:02:41Z
to 09:03:04Z: 11 transactions in blocks 719494 to 719504 - the policy
`0xfFad3a00EA6848A297699334894BCD381be3a2c0`, the seed source, the ledger
`0x86e57747196B4f19E39B790c291643e09320A71D`, the audit function and the adapter, the profiles
`g0.ref` and `g1.tender`, `inf-demander` admitted and declared under operator 3 and `inf-worker`
under operator 4. The tenders are read from the contract of section 2 from its block 719097. The
read-back agrees; the genesis 30 minutes on.

| File | What it is |
| --- | --- |
| `manifest.json` | `finchain-pouw.deployment/2` (SHA-256 `af5936f9a9e450bb6126f12992eb868c67b2ca07de00d6b3bc44c840e2dc6c5e`) |
| `deployment-20261205T090304Z.json` | the deployment record: every transaction, every build's hash, the read-back |
| `deployment-20261205T090241Z.journal.jsonl` | the journal of the 11 transactions, ending with the manifest and the record |

## 4. The profile, from epoch 0 (step M5, `inference/`)

`scripts/deploy-inference.js` at 09:03:24Z to 09:03:37Z, before the genesis: six transactions by
the steward in blocks 719516 to 719521 - the verifier `0x5BE2079D4aD552987C9538C7B720F4a58E2398D1`,
the module `0x56EaC24357c2fd4DA8D5a43Bd54B2D1AD6Ff4f99`, version 1 of `g1.inference` registered from
epoch 0 with 50 GMU a unit and at most 500, the set's root
`0x17e06ddc1fc841e46dee34e7cb29c4bedd45d3b01b7edc3caae3a72b386856bc` (five fixtures of the set
`finchain-mainnet-p1 acceptance set`) and the issuers' root of `inf-demander`; then `inf-demander`
funded with 0.002 ETH, `inf-worker` with 0.001 and `inf-settler` with 0.001. The read-back agrees.

| File | What it is |
| --- | --- |
| `manifest.json` | the manifest of section 3, named by SHA-256 under `extends`, with the two contracts and the profile (SHA-256 `e4bf574ba1d3f6bcde87336a3c529a8bced6bd1de15c0811bd962f402c96d5f1`) |
| `published-set.json` | the set's committed form, five fixtures without a reference or a salt (SHA-256 `c8e28be687cbc86b027e06d2ec81be42f943edf374a24b5a4fae64b0c0d1eb99`) |
| `deploy-inference-record.json`, `deploy-inference-20261205T090324Z.journal.jsonl` | the plan, the version registered with its fields read back, and the journal of the six transactions |

## 5. The check and the parties' funds, in epoch 1 (step M6)

| File | What it shows |
| --- | --- |
| `verify-latest.json` | `pouw verify` at the latest block 727434 (13:27:23Z), in epoch 1: 58 of 58 checks pass, exit 0 |
| `chain-reading-demander.json`, `chain-reading-worker.json`, `chain-reading-settler.json` | at 13:27:24Z: the demander holds 0.002 ETH and needs 0.000577 with the margin, the bounties included; the worker 0.001 for 0.000043; the settling party 0.001 for 0.000024; each COVERED |

## 6. The round, in epoch 2, and the G0 job, in epoch 3 (steps M7, M8)

`scripts/inference-round.js` under nohup from 13:39:05Z to 14:10:17Z, with the provider
configuration `minimax` (kind `chat-completions`, model `MiniMax-M3.1-Flash`, endpoint host
`api.minimax.io`) and a bounty of 0.0001 ETH; commit and reveal windows of 900 s each.

| Step | Records | What they show |
| --- | --- | --- |
| Demands | `round/demand-acc-00N.json` | tenders 1 to 5, each minted, configured and funded with 0.0001 ETH by the demander, blocks 727786 to 727809, 13:39:11Z to 13:39:53Z |
| Answers | `round/answer-`, `round/supply-acc-00N.json` | MiniMax-M3.1-Flash for each in 1.8 to 3.6 s, finish reason `stop`, 168 to 252 output tokens as the provider reports them; C1 and C2 hold for all five |
| Commitments | `round/commit-`, `round/envelope-acc-00N.json` | blocks 727791 to 727812, before each deadline; each envelope names its demand's request id, `supply.form: external-service` and the model the provider's reply names, and states that off a test network the bounty is real value moving between the owner's keys, an internal transfer and never income (P126) |
| Reveals | `round/reveal-acc-00N.json` | blocks 728264 to 728268, 13:55:03Z to 13:55:11Z, once the chain's time passed the commit deadlines |
| Decisions | `round/decide-acc-00N.json` | blocks 728712 to 728720, 14:10:00Z to 14:10:15Z, once the chain's time passed the reveal deadlines, by the settling party: all five settled, each answer's hash the reference's |
| Confirmations | `round/confirm-acc-00N.json` | blocks 728713 to 728721, by the demander: receipts 1 to 5, each a whole task unit; receipt 1 eligible, receipts 2 to 5 measured and not subsidized under the pair cap (reason 9) |
| The round's own record | `round/round.json`, `round/round.journal.jsonl` | each step's exit status in order, every fixture settled and confirmed in epoch 2 |
| The G0 job | `work-epoch-3.json`, `work-epoch-3.log` | `pouw work` by the worker at 15:35Z, read at the latest block: the opening of epoch 3 (block 731265, which is epoch 2's close record) and the G0 job (block 731266); the worker recomputed epoch 2 - five receipts, the subject and the table hash those of its audit - and agreed; receipt 6, eligible, 10 GMU |

## 7. Where the run differs from the package

| The package | The run |
| --- | --- |
| The steward funded with 0.05 ETH (section 4) | 0.008 ETH, which the steward's funds check found COVERED |
| The parties funded with 0.01, 0.005 and 0.003 ETH (step M5) | 0.002, 0.001 and 0.001 ETH, each found COVERED in epoch 1 |
| The round in epoch 0, the G0 job in epoch 1 auditing epoch 0 (steps M7, M8) | the round in epoch 2, the G0 job in epoch 3 auditing epoch 2. The profile was in force from epoch 0 as planned; epochs 0 and 1 hold no receipt |
| Epochs 0 and 1 sealed and audited (steps M8, M9) | epochs 2 and 3 sealed, both on 2026-12-06 in blocks 759652 and 759653, the second the close record of epoch 3 (transaction `0x85e29a9e0e8819cc1fe765297f45d3b346b633982ffab0fe49c13cf726a09a56`); epochs 2 and 3 audited |
| The provider configuration on E05 as in round I2 (section 2) | `~/pouw-providers/minimax.json` written on E05 for this run, with the same provider and model |

Nothing in the contracts ties the round to epoch 0: an epoch's budget is that of its parameter
version, and epochs 0 to 7 share one, 1000 test points. Each difference is recorded as it is; none
needed a node, a contract or a key other than the package's.

## 8. The check at a finalized block, the audits, and the model's records (step M9)

| File | What it shows |
| --- | --- |
| `chain-reading-audit.json` | at 07:21:21Z on 2026-12-06: latest block 759653, the second seal's; the finalized block 757735 behind it by 3836 s |
| `verify-finalized.json` | `pouw verify` at finalized block 757735 (06:17:25Z, epoch 10): 58 of 58 checks pass, exit 0 - the code of every contract against its build, the wiring, the clock, the profiles in force |
| `audit-epoch-2.json` | at finalized block 763051 (09:14:37Z) with `--require-sealed`: `ok`, agreeing with the ledger, complete, no finding, nothing undecided. Five receipts, G1 measured 250 GMU and subsidized 50; of the epoch's 1000 test points 225 allocated and 775 unallocated. For each receipt the path is re-decided from the chain (settled), the commitment recomputed from the reveal transaction, the answer's hash the reference's, the unit a member named by the set, expected and stated 1, the envelope's hash the worker's. Result hash `bd89475ce38ab99af49be7fb62885410428c02b7161aeff08da19aa393c53cef` |
| `audit-epoch-3.json` | at the same block with `--require-sealed`: `ok`, agreeing, complete, no finding. One receipt, the G0 job, 10 GMU measured and subsidized; 25 test points allocated and 975 unallocated. Result hash `8d3919883bb715d4d7f3c02bac19f12f080676adfff6f37a6e56bb8c0467523e` |
| `execution.json`, `erc8506-records.json` | the unit, the grade and the claims of the profile with the execution of kind `service-version`: provider `minimax`, model `MiniMax-M3.1-Flash`, configuration undeclared; validated against the pinned ERC-8506 schemas of commit `2b62b617` |

## 9. The acceptance table, against the records

| Condition (`docs/mainnet-operation.md` 7) | In the records |
| --- | --- |
| The ERC-8414 contract | on chain 8454 from `build/erc8414`, its code hash that of the Sepolia World's contract, its name and symbol as given (section 2) |
| The deployment | ledger v2 from `build/v2`, pointed at that contract, as configured; `pouw verify` exit 0 at finalized block 757735 |
| The profile | `g1.inference` from epoch 0 with the fresh set's root; the steward's fundings as the run's plan named them, 0.002, 0.001 and 0.001 ETH, smaller than the package's (section 7) |
| The round | five tenders at 0.0001 ETH, five model answers each passing C1 and C2, each delivery decided by the reference and settled, each confirmed; each envelope names its demand's request id and states the bounty as the owner's internal transfer |
| The receipts | receipts 1 to 5, one per settled delivery, each a whole task unit; receipt 1 eligible, receipts 2 to 5 under the pair cap |
| The G0 job | one receipt, receipt 6, the worker's, after a recomputation that agreed - in epoch 3 of epoch 2, in place of epoch 1 of epoch 0 |
| The audits | epochs 2 and 3 sealed, each audit `ok`, agreeing and complete at finalized block 763051, each path re-decided - epochs 2 and 3 in place of 0 and 1 |

## 10. Gas, against the package's estimates

| Key | Transactions in the records | Gas | The package (section 4) |
| --- | --- | --- | --- |
| Steward | 18: the ERC-8414 contract, ledger v2's 11, the profile's 3 and 3 fundings | 19,178,569 | 19,178,593 in 18 |
| Demander | 20: mint, configure and fund for each tender, and 5 confirmations | 7,604,779 | 7,559,542 in 20 |
| Worker | 12: 5 commitments, 5 reveals, the opening of epoch 3 and the G0 job | 2,481,434 | 2,475,331 in 12 |
| Settling party | 5 decisions; the 2 seals are not in the records | 1,010,589 | 1,091,045 in 7 |

The fee cap the endpoint gave was about 0.001 gwei a unit of gas; the data fee of the rollup comes
on top of each transaction.

## 11. What the records do not show

That the named model ran: the provider's reply names it and the envelope says so, and nothing
here is evidence of execution (the profile's first increment has none). Demand or participation
from anyone but the owner: the steward, the demander, the worker and the settling party are his
keys, the demander and the worker under operators 3 and 4, which are not declared related, and the
bounties moved between them. Anything issued: the figures are test points, the value of a function
of the ledger, and nothing was credited, redeemable or claimable. The model's correctness beyond
the five fixtures: five of five equal their references, which shows the path settles a model's
answer on the mainnet, not how often the model is right.

## 12. SHA-256

| File | SHA-256 |
| --- | --- |
| `audit-epoch-2.json` | `b331585f953de7dffc97cd5593ff9cf81aa0447bc9ebce17d75ed611dfd6cd0d` |
| `audit-epoch-3.json` | `edc27b878a8e6a73febad69beea1ae9e3f6410cb162a50c12098f90b91832df6` |
| `chain-reading-audit.json` | `042c350296f37d68d0d0055542bb8aa88a3b2c590b11b58603337c88c4e0d5ce` |
| `chain-reading-demander.json` | `abc0aacfff98848c4b0e4621644961e85638b5cdee352991e722b650e41f322a` |
| `chain-reading-public.json` | `9800e84732a6f483b06b9055d74d9d4c7be26ce2f535cad9648d9c7ef7206e38` |
| `chain-reading-settler.json` | `fd77827e81f93466841af11382982d2fcf5261b63d1824c3167073363d66fcff` |
| `chain-reading-steward.json` | `90c5150f5c5d0da74df8536b41a455648d798eb6beaa8a3ccc2060a5a911ea99` |
| `chain-reading-worker.json` | `e13160f210b0f420200f0376274ad9bf3189b761267932dae1e7f620e08afb2c` |
| `deploy/deployment-20261205T090241Z.journal.jsonl` | `07671d33d446bae61a98ee1d0deed162112bad5af3b1fe1cb15c795070a32ec2` |
| `deploy/deployment-20261205T090304Z.json` | `1b428c45a65b6d8d86549388c1052b97e3b16cba4c02d5037564aa8b83b9bac2` |
| `deploy/manifest.json` | `af5936f9a9e450bb6126f12992eb868c67b2ca07de00d6b3bc44c840e2dc6c5e` |
| `erc8506-records.json` | `583b6823f090c8937da93bd47fd74a2485ed6bce059e78afcd73623724528d8e` |
| `execution.json` | `8762a3ad7bdb87f713c434fa874189904856c2fe453e0dcf83c9ca9d0b36c21f` |
| `inference/deploy-inference-20261205T090324Z.journal.jsonl` | `6654ca5d2288f50876473578f335291f16c822d5d2e05d7ba4dfcb2910cbf7a3` |
| `inference/deploy-inference-record.json` | `d84d69f19358d822a8b220648325911b83213d48d0a6473b9789092be07bc5dc` |
| `inference/manifest.json` | `e4bf574ba1d3f6bcde87336a3c529a8bced6bd1de15c0811bd962f402c96d5f1` |
| `inference/published-set.json` | `c8e28be687cbc86b027e06d2ec81be42f943edf374a24b5a4fae64b0c0d1eb99` |
| `round/answer-acc-001.json` | `e2b8aec1ac809994f2156bdb4c4a8eb88d188cae0731ec3c93a829621a5a1afb` |
| `round/answer-acc-002.json` | `3d02c13a8ea1c5bfd0cebe65c61a3b72f3b95cf156b5507b8e9a465f578c048e` |
| `round/answer-acc-003.json` | `821620044ea8a67ef8f62d1406b43fd6502353f6c2bef8660998dca0d0c82434` |
| `round/answer-acc-004.json` | `9fadad2bfdb2fd954ea63fc0ddd0acf730c94dd223c4856f2d79dcafae4abf37` |
| `round/answer-acc-005.json` | `7a93b41cf4d79efb853a4990180ace5c889de22d524413cf4db20902b5bfbf0c` |
| `round/commit-acc-001.json` | `a89996e0c230c02a13d8b304b439f4e09b5a8f2e7fab9d7c3527523332fbf540` |
| `round/commit-acc-002.json` | `555ba8291c8dd5ee627cbcb10d85af418b74011a1df2c5482360894e10f615bb` |
| `round/commit-acc-003.json` | `e790bf0f3b5076ceed69a0def2a9b51b65df4a448a6c4247c6b26e772e98a9ef` |
| `round/commit-acc-004.json` | `3f6d2154fb97eaeaa207542f7d01b6d662043a91024526b0e3095fafca8b40ce` |
| `round/commit-acc-005.json` | `818af5bb497b09bfef1063429315a542ef7ba2cf13a8394299ee995efefc8c4e` |
| `round/confirm-acc-001.json` | `c323710f8eb6f2931ebdc1e7e0cc75da6f640f6ffa7c7e895d86a9098330ca5a` |
| `round/confirm-acc-002.json` | `f8c8db0bcaed76ee77d2893c2688d200765700528d38af4bccc71aa3c43c406a` |
| `round/confirm-acc-003.json` | `ddea6bec338d228b5917defd69424f9f4fd6b60f6c5d3c7d4c0edf0b19dc03d4` |
| `round/confirm-acc-004.json` | `bf48f4391253ffda5324d29cdc97048e5232eb2c59953c85b7a57afbcf5fce66` |
| `round/confirm-acc-005.json` | `09f3aab31f10e1a712a5e13cdb8ebd7b2cccdb0d874e9f7de9b227810126be05` |
| `round/decide-acc-001.json` | `d32190dee960a3ca1866f96e202e6084013ff6dc9ebc327ce34ecc80d9036198` |
| `round/decide-acc-002.json` | `bc57d193b8cdc5d505e1b20da55a265e54707188b920bf9448f99f56156d2a26` |
| `round/decide-acc-003.json` | `8f074c27adb919cd158a0df59825291a9b143a3b6e3c2ff9ef2d13ff369f21db` |
| `round/decide-acc-004.json` | `6919a44eaff77f6be21fb8a71ea4a3ff85133977f580eb30fb840d6f22ddda2a` |
| `round/decide-acc-005.json` | `986b0bedc7224ed9095445df9e39b3928f9c5e60984e65b5da7e9a50b4957cf8` |
| `round/demand-acc-001.json` | `05378ec09e6d0de911c44d704a3b716d91e6a8fea3861565625701b09e82e6ef` |
| `round/demand-acc-002.json` | `895d2ce86b5b271bd82454f3b670ea8f81e5c6d3920e37c9bc73a9506cc2049b` |
| `round/demand-acc-003.json` | `5db87e9cb0e091d2d31f743b4574bc354310cb7dbfb7b47e1d8beb006ade192b` |
| `round/demand-acc-004.json` | `8134a4f5b0ca5b52c1eb2fcf6ba0a7ef346e138489826534d6f155d56a2a6062` |
| `round/demand-acc-005.json` | `b278116844967ae5fc1a9000661b2daa554cc6caa2c1fb817f31e60f63a93faf` |
| `round/envelope-acc-001.json` | `7285484dc606c4632432e9c8b78af36fa80bc42d68c7779974faecadc236da44` |
| `round/envelope-acc-002.json` | `925db1aa36a77e9eae8d79d381aa27de4b5d974cd392ed8bbe3d55d796243315` |
| `round/envelope-acc-003.json` | `884b03338f73bac663a3274031ad0afdeea92c1af7befdba07391ec73db42b31` |
| `round/envelope-acc-004.json` | `7712a3d2ecfcf15d3f5fcf7a8234a17df3c24cbd82b7020e7e982f9ad82cd0a1` |
| `round/envelope-acc-005.json` | `ead0e2bcd0516a7db4b787595f5fcbd671a60bdbdd091375178934bd79e2bd97` |
| `round/reveal-acc-001.json` | `5d4e9107e58074e46d4f2175287939864f496bc0c72b47f7783386e815705995` |
| `round/reveal-acc-002.json` | `53260c54e9b2d04e471347d33a1ff6e9f4b5377192d42a55c5ff1d028a614421` |
| `round/reveal-acc-003.json` | `6aaf9fd15edb836ad3577be1e0df80677c1bdc42a5ca870dd31965dbb0f7ee2b` |
| `round/reveal-acc-004.json` | `1cc5b7f6606fb383f50ff1a28f84adf12d48089195439cb0b38c1cd582e1b60f` |
| `round/reveal-acc-005.json` | `64f8e951f1a9c1d0f6dd792989bb92282896f02588385555ee94d454865f30d6` |
| `round/round.journal.jsonl` | `592c3fb73557685384355392377b20d74b707ada67ad33524873732c170f1cc3` |
| `round/round.json` | `63d1525c1dfa6e93dcf798ea08eaadd9cbf8ce68900c015219c706d185f05ca1` |
| `round/supply-acc-001.json` | `a69b1be95b8ca988579214e95c5d0211a2f04aab65486c58e0a474a67c55d61c` |
| `round/supply-acc-002.json` | `e930fac51020aa65e73ace5376e675ab31587d407d87176aee5b128c939c611a` |
| `round/supply-acc-003.json` | `5a4cd48c805ac76cd89ec9484462180486d5c6f5b7234ed040c807506cf8ab9e` |
| `round/supply-acc-004.json` | `a3c6aa04869355d8a21f45a158f136ee562ffb188767330a8cf573fdf11486d1` |
| `round/supply-acc-005.json` | `48f3a12114b934773784ee236077e85af1bfd008badb59ee74887b1686fb3cc1` |
| `task-token/task-token-20261205T084926Z.journal.jsonl` | `e6abfb51e77691ba9cf365de792b40caa8a7529288e0d3522e129101435eed52` |
| `task-token/task-token.json` | `900de7956226abd618e09faef1968647afdb8c39da1da74fcb5342eb76c04c85` |
| `verify-finalized.json` | `29d2b9e87cb2c7ecec5921797d933b04f0a07bf90cb6527083b2dd225368c09e` |
| `verify-latest.json` | `b874dd8a675cd007f0b30a965c5c4ab5338a8b210d88fe09b71077cf6fe6401a` |
| `work-epoch-3.json` | `541fbd5d562c950c9686c96e490f2a2dbc5b81e57d7eac0eca371cb61b42fb55` |
| `work-epoch-3.log` | `5b29b489cad1aaaf7a70100405657448e7b67ed86e7da25b4cf618062ad7e03e` |
