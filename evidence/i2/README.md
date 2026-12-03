# Round I2 on Finchain Sepolia: the records

The records of round I2 (`docs/inference-operation.md` 10 and 11): a second version of the
`g1.inference` profile on the module of round I1, its five fixtures answered by a hosted model,
MiniMax-M3.1-Flash, through the worker's own account, and worked by commit, reveal and the
reference. This is the first round of the profile in which a model, not the stand-in, produced the
answers. The records carry the labels of the deployment the manifest extends, `public-testnet`,
`controlled-self-test` and `cell-account-integration`; the demander, the worker, the settling party
and the steward are keys of the owner, so the round is a controlled self-test.

This file is the index. **The round is done in its second attempt: version 2 registered from epoch
40, five tenders demanded, answered by the model, committed, revealed, decided by the reference and
all five settled and confirmed as whole task units in epoch 41, epoch 41 sealed, and its audit a
MATCH with the version's manifest and with the R2b manifest. The first attempt's five commitments
were never revealed; their escrow was recovered. The conditions of the acceptance table
(`docs/inference-operation.md` 10) are met by these records (section 4). The round's acceptance is
the advisor's and the owner's: advisor review and owner adoption pending.**

The records were made on E05 in `out/finchain-sepolia-i2/` and left the host as one archive pasted
from the terminal in three parts; its SHA-256,
`3306fe779a1dcb4507720d227e433d90ecac9376d98e1e600883f846fe3a86e4`, was computed on E05 and again
on the archive put back together. Every file here is the archive's, byte for byte; the round's
log file, which names paths of the host, was left out of the archive.
`deployments/finchain-sepolia-i2.json` is `deploy-20261202/manifest.json`, byte for byte.

## 1. Version 2 of the profile, 2026-12-02 (`deploy-20261202/`)

`scripts/deploy-inference.js --add-version` of release 0.3.4, by the R2b steward, at 10:39Z: three
transactions in blocks 896643 to 896645 - version 2 of `g1.inference` registered on the module
`0x5C11bEF622205716423a3A436f15283405404Db0` from epoch 40 with the set's root
`0xddca01d4d78f62f31e6ec2cdddc90429fd7a8880b6f9eb1ad849fa0e787f58e6` (five fixtures) and the
issuers' root of version 1, replacing version 1; `inf-demander` funded with 0.012 ETH and
`inf-worker` with 0.001 ETH. Nothing deployed; the read-back agrees.

| File | What it is |
| --- | --- |
| `manifest.json` | `finchain-pouw.deployment/2`: round I1's manifest, named by SHA-256 under `extends`, with version 2 (SHA-256 `435b8bd5fb42f795bca10f7e3ba9d587b14eccf9aa605b7bbf722d757546d778`) |
| `published-set.json` | the set's committed form, five fixtures without a reference or a salt (SHA-256 `5cfc5953de8c384eda1590e07088ebde90708448d0f02f33e6ef1b8e07a7c44a`) |
| `deploy-inference-record.json`, `deploy-inference-20261202T103917Z.journal.jsonl` | the plan, the version registered with its fields read back, and the journal of the three transactions |

## 2. The first attempt, 2026-12-02 (`attempt-1-20261202/`)

| Files | What they show |
| --- | --- |
| `verify-after.json` | `pouw verify` at finalized block 895897, in epoch 39: every check passes but one - the version in force is still version 1, version 2 beginning at epoch 40 |
| `model-run-dev.json` | `scripts/model-run.js` on E05 with the owner's provider configuration (`minimax`, `MiniMax-M3.1-Flash`, its key read from `MINIMAX_API_KEY`): six of six fixtures of the development set accepted |
| `demand-`, `answer-`, `supply-`, `commit-`, `envelope-acc-00N.json` | tenders 13 to 17 demanded at 11:37Z to 11:38Z, each answered by the model (C1 and C2 hold for all five) and committed in blocks 898402 to 898429 before its deadline; each envelope names its demand's request id. None was revealed: the reveal windows closed between 12:07:42Z and 12:08:40Z with no one at the terminal (`docs/decisions.md` 35.1). These envelopes carry the single stand-in statement of 0.3.4, false for a model's delivery (35.2) |
| `recover-11.json`, `recover-13.json` to `recover-17.json` | `pouw inference recover` of release 0.3.5 at 14:54Z: tenders 13 to 17 each released, cancelled and 0.002 ETH reclaimed (blocks 904303 to 904317); round I1's tender 11, refused on the record, cancelled and 0.002 ETH reclaimed (blocks 904318, 904319) |

## 3. The second attempt: the round in one process (`round-2-20261202/`)

`scripts/inference-round.js` of release 0.3.5, started under nohup at 14:55:52Z and finished at
15:27:15Z, all times UTC; epoch 41 runs from 13:30 to 15:30.

| Step | Records | What they show |
| --- | --- | --- |
| Demands | `demand-acc-00N.json` | tenders 18 to 22, blocks 904341 to 904368, 14:55:58Z to 14:56:48Z |
| Answers | `answer-`, `supply-acc-00N.json` | MiniMax-M3.1-Flash for each, finish reason `stop`; C1 and C2 hold for all five |
| Commitments | `commit-`, `envelope-acc-00N.json` | blocks 904347 to 904370, before each deadline; each envelope names its demand's request id, `supply.form: external-service`, the model the provider's reply names and the generation it reports (192 to 306 tokens), and states only that the counter is a stand-in |
| Reveals | `reveal-acc-00N.json` | blocks 904823 to 904827, 15:11:58Z to 15:12:06Z, once the chain's time passed the commit deadlines |
| Decisions | `decide-acc-00N.json` | blocks 905272 to 905280, 15:26:56Z to 15:27:12Z, once the chain's time passed the reveal deadlines: all five settled, each answer's hash the reference's |
| Confirmations | `confirm-acc-00N.json` | blocks 905273 to 905281: receipts 8 to 12, each a whole task unit; receipt 8 eligible, receipts 9 to 12 measured and not subsidized under the pair cap (reason 9) |
| The round's own record | `round.json`, `round.journal.jsonl` | each step's exit status in order, every fixture settled and confirmed in epoch 41 |
| Seal | (in the audits) | epoch 41 sealed by transaction `0x1df624345c489d1b8f4acf59d4028a147b88167fce9eb82b8d2248a97eb453da`, block 916777, 21:50:26Z |
| Verify | `verify-after-epoch40.json` | `pouw verify` with the version's manifest at finalized block 916056: every check passes, version 2 in force |
| Audits | `audit-epoch-41.json`, `audit-epoch-41-r2b-manifest.json` | at finalized block 926220 with `--require-sealed`, the first with the version's manifest and the second with the R2b manifest: each `ok`, agreeing with the ledger, complete, no finding, nothing undecided; five receipts, G1 measured 250 GMU and subsidized 50; of the epoch's 31.25, 7.03125 allocated and 24.21875 unallocated. For each receipt the path is re-decided from the chain (settled), the commitment recomputed from the reveal transaction, the answer's hash the reference's, the unit a member named by the set, expected and stated 1, the envelope's hash the worker's. The two have the same result hash, `fc4a09697fff991267ca51d29320b33678bb55c256a7fcbce490f395c2a2d237` |
| The model's ERC-8506 records | `execution.json`, `erc8506-records.json` | the unit, the grade and the claims of the profile with the execution of kind `service-version`: provider `minimax`, model `MiniMax-M3.1-Flash`, configuration undeclared |

## 4. The acceptance table, against the records

| Condition (`docs/inference-operation.md` 10) | In the records |
| --- | --- |
| The new version | registered from epoch 40 on the module of round I1, the new set's root, nothing deployed; verify passes with it in force |
| The answers | five, each from the provider named in its supply file, MiniMax-M3.1-Flash; C1 and C2 hold for all five |
| The decisions | all five settled by the reference, the answer's hash the reference's in each; none undecided |
| The receipts | five, receipts 8 to 12, each a whole task unit; each envelope states an external service, the model and the provider's reported generation |
| The audit of the epoch | epoch 41 agrees with the ledger, complete, each path re-decided; the same result with the R2b manifest |

## 5. What the records do not show

That the named model ran: the provider's reply names it and the envelope says so, and nothing
here is evidence of execution (the profile's first increment has none). Demand from anyone but the
owner: the demander, the worker and the settling party are his keys, under operators 3 and 4,
which are not declared related, and the bounties moved between them. The model's correctness
beyond the five fixtures: five of five equal their references, which shows the path settles a
model's answer, not how often the model is right.

## 6. SHA-256

| File | SHA-256 |
| --- | --- |
| `deploy-20261202/deploy-inference-20261202T103917Z.journal.jsonl` | `aa44b7f846c0fd7eadbe3079f7121b4e5485396d8102ad76fb7cf857c7bd461a` |
| `deploy-20261202/deploy-inference-record.json` | `6b410898cb97aeb8f7339ace244f10bfc34be6e946a8a10077cabd5332223c9a` |
| `deploy-20261202/manifest.json` | `435b8bd5fb42f795bca10f7e3ba9d587b14eccf9aa605b7bbf722d757546d778` |
| `deploy-20261202/published-set.json` | `5cfc5953de8c384eda1590e07088ebde90708448d0f02f33e6ef1b8e07a7c44a` |
| `attempt-1-20261202/answer-acc-001.json` | `7a132f0eb1e9b632e2cfafe6bce3bcd46277f1a0acd0bc6cdc4ce46aaa766dd5` |
| `attempt-1-20261202/answer-acc-002.json` | `4defe9d7a7c537d64753957676cd683e0a4677ab9acd3eb71dddcf981d78ab8a` |
| `attempt-1-20261202/answer-acc-003.json` | `ddf474439d514eb7125017a7ef543712cf4fc8f26d818004c8721f4727f8bc14` |
| `attempt-1-20261202/answer-acc-004.json` | `f6e6d1d40f90e50164d8940bdf7b9108f378447a1d91bd0fc9307f1221062f68` |
| `attempt-1-20261202/answer-acc-005.json` | `8ffc4eae02a2c871bb337405fceb7075f5bfba31275c53ce97d578e1ec9a951a` |
| `attempt-1-20261202/commit-acc-001.json` | `36805778a76016dd2b15a2cafeefe336530957bb0af3bc2d125090cb862afef5` |
| `attempt-1-20261202/commit-acc-002.json` | `3d1c8448a6faedb37bc4cf974dc212f198852a9b6c15f5dd4dcd12c7394dcf17` |
| `attempt-1-20261202/commit-acc-003.json` | `defb2d75f026362e0f8eb6686d41c9230b48ff1586c155577953f4ac6b3e3169` |
| `attempt-1-20261202/commit-acc-004.json` | `b0c84a73b28da3867f4a5b2789767f1d3d1ad22033dca661ad3eb4b7b754276d` |
| `attempt-1-20261202/commit-acc-005.json` | `4b28bff9289dc0ebb396c95ee9c77cc2e67e6c8348b4f0f56f97032d52f68496` |
| `attempt-1-20261202/demand-acc-001.json` | `6d4f70759c5b5a390444104a791b2a34d04b5bc1a7dba1cd3b139320bb4c4023` |
| `attempt-1-20261202/demand-acc-002.json` | `e63b2d84c442641a3e012036b72130ca9bfcc5d19fa1ecd7aab9d40ed3f54954` |
| `attempt-1-20261202/demand-acc-003.json` | `24966f4eff9d9e9075a459c594274004508436005d171c9ca68db1111c2357fd` |
| `attempt-1-20261202/demand-acc-004.json` | `8dd8c38ff91e49b2ec72218784cf75f108d53dadd9bc6231c8bfe26d731f9b4a` |
| `attempt-1-20261202/demand-acc-005.json` | `f3ebfd541782767cfaecb1b45a353351c1b8ebee79a25f576e8705f72c5674a5` |
| `attempt-1-20261202/envelope-acc-001.json` | `2d7caa48067124fb171529d6a8785bb71fe21fcac23f8b2069304266815a1ea5` |
| `attempt-1-20261202/envelope-acc-002.json` | `6993c9d8230abe5a09ae1bf7462a9419a0640a21acad873cbd6202e781965f21` |
| `attempt-1-20261202/envelope-acc-003.json` | `c7e082fa4a4b78860fce4bad3b30a46267be7e55e4c10016355f39b58e9e496f` |
| `attempt-1-20261202/envelope-acc-004.json` | `5d6997618ccdbb9297c57dddd12d5474e7a9059359afc4846ee20ed930ea7dd0` |
| `attempt-1-20261202/envelope-acc-005.json` | `56cf4d03ca65d0cd696f74855ec2eeae18ae69b0e78c39e509a0735368fc8911` |
| `attempt-1-20261202/model-run-dev.json` | `c2779d7daa73af7e1647ba81fe6dd9f05277ed8d478eedf503fdcb26ffee7ff0` |
| `attempt-1-20261202/recover-11.json` | `071dfb4cbd55564e6ac9ccdee62e62e18ddb3f4ef6b957a82bc671688b98741e` |
| `attempt-1-20261202/recover-13.json` | `eefec5bbd2380d5ae5823545c0283eb2cfd48f82dd89dec73f4096fb0af560a1` |
| `attempt-1-20261202/recover-14.json` | `e9791e22dafb30d433a0c1bbe9eeef42ceb752e995c74806e458f41f73332b60` |
| `attempt-1-20261202/recover-15.json` | `0415b39bc40bf5265d1c61c578f10a732b824fbf316110c2d7a7ca310af5d63c` |
| `attempt-1-20261202/recover-16.json` | `fd46c71b7e40bf754603035d5a34dfa7f83f62676ad2a6af3733e5b3f069b80e` |
| `attempt-1-20261202/recover-17.json` | `622a0408813ee5b6e8b6aa0f75aa0ca35cb30b487be005f169577a5af6a8b550` |
| `attempt-1-20261202/supply-acc-001.json` | `a1d811d6b3ace635cd2d868305c77745bfdc49e54aaf55e3dd2d95323fa85a13` |
| `attempt-1-20261202/supply-acc-002.json` | `3231f502ae81bdab5a52ed7242495ef012219d38a9bece1c5409c2971396865d` |
| `attempt-1-20261202/supply-acc-003.json` | `08e61fd50eaa12ef50b758885fc9cea3a977d1623acbce64e8a0c21bf209efd4` |
| `attempt-1-20261202/supply-acc-004.json` | `ad4b9a15b4fe10ab3e851579b0b012184985fd7bfa73d7202bd2221e32f71666` |
| `attempt-1-20261202/supply-acc-005.json` | `5c05cae1a047e5ab8898d1f0f2ce1f17f5384c7408b2e66437c9faec295e9888` |
| `attempt-1-20261202/verify-after.json` | `b04b88993f18ccfc1e618233958921d1cd8fb8eff52a3329d706cc620e569a5f` |
| `round-2-20261202/answer-acc-001.json` | `7a132f0eb1e9b632e2cfafe6bce3bcd46277f1a0acd0bc6cdc4ce46aaa766dd5` |
| `round-2-20261202/answer-acc-002.json` | `4defe9d7a7c537d64753957676cd683e0a4677ab9acd3eb71dddcf981d78ab8a` |
| `round-2-20261202/answer-acc-003.json` | `ddf474439d514eb7125017a7ef543712cf4fc8f26d818004c8721f4727f8bc14` |
| `round-2-20261202/answer-acc-004.json` | `f6e6d1d40f90e50164d8940bdf7b9108f378447a1d91bd0fc9307f1221062f68` |
| `round-2-20261202/answer-acc-005.json` | `8ffc4eae02a2c871bb337405fceb7075f5bfba31275c53ce97d578e1ec9a951a` |
| `round-2-20261202/audit-epoch-41-r2b-manifest.json` | `ea0f4988f7184f19d2a7dba3cacbbf3133b2dd19b6a34cb135707eeab4c22206` |
| `round-2-20261202/audit-epoch-41.json` | `d646230924da2dc565e60e152419344d9505ea9ae29d89297be357509afba62b` |
| `round-2-20261202/commit-acc-001.json` | `fcd39e2653c1cbc43bebaa2a51e32a1ee5fd40296de576c2f8085ce9713fc171` |
| `round-2-20261202/commit-acc-002.json` | `b4bdfabdf0d7fd9fc0e5b534aa55f3a9c6d815732e1442ba9c5c7af321acafba` |
| `round-2-20261202/commit-acc-003.json` | `0b5ac0fef070ae8d90c71d4383375a506c5f8e01b605ec141fdf0f8473e24714` |
| `round-2-20261202/commit-acc-004.json` | `38732381748a524ff1bd7c0309c4440eea960c30a3cd699e3fd94ad89c1d6b40` |
| `round-2-20261202/commit-acc-005.json` | `b3e06ff0da448364bc6ccc71b088ad9c6c3e9c172b5938f4d356de24eda92580` |
| `round-2-20261202/confirm-acc-001.json` | `63a52446cbf0f58bd84c04d002da72094127cf2dcccb98ecb79725e25beeebbc` |
| `round-2-20261202/confirm-acc-002.json` | `49481774cc9ef39d73d8a536afef20a14cdeab053e5cc8db5ecb79b11460ec8f` |
| `round-2-20261202/confirm-acc-003.json` | `64a0c0e6033aaf87d6cef775966ecec6cc14094ac1d247c8884ca9846aadbe48` |
| `round-2-20261202/confirm-acc-004.json` | `ccde222ca0d27fff48550c01c9f1c0363ecb8f6729b0b2c202131b46bec8eefc` |
| `round-2-20261202/confirm-acc-005.json` | `7072f58208dc27b45047146dc18242784050ecd619e6b4e7112f9d7debe23310` |
| `round-2-20261202/decide-acc-001.json` | `dc9152f32e0c17db94381774a45bf8ef115933aae2853ed1762deb653e77a908` |
| `round-2-20261202/decide-acc-002.json` | `d1ca7ab609853f730aa5dcfa1e8ff45030220aa704286733d49e973955349480` |
| `round-2-20261202/decide-acc-003.json` | `0d08a2abe8464fc9d5416fe0da2c0491985b63c8b4c71066ab7ee437a4ad3016` |
| `round-2-20261202/decide-acc-004.json` | `82080709fc61d077f0fcf755666e5a82728f713c3533fc50acc21bea54c10b32` |
| `round-2-20261202/decide-acc-005.json` | `aae91ca54617e46f45554c412e54ce1a403428a9af8580cfe4d89844734f964c` |
| `round-2-20261202/demand-acc-001.json` | `71fc0aa3fb778f19f84277f4fdd585be619f974338f6a4e4504c9dd766d94ca7` |
| `round-2-20261202/demand-acc-002.json` | `1a110d0a1ac507c9498d99c064cfbb2a4d533125ca58faa93c0115f192434a67` |
| `round-2-20261202/demand-acc-003.json` | `cd4441de3b6acedf6e7f2785a67d3dacb1272025b0c9f81547466790143d6443` |
| `round-2-20261202/demand-acc-004.json` | `529e724c240e599c1a53db2e968362b0239183fda43d0d8bccb1f6dda4d53cb8` |
| `round-2-20261202/demand-acc-005.json` | `afb725be2c9d1d6bab7cd2238e874d349811d9d3e9a74922551cb64fde6d8e73` |
| `round-2-20261202/envelope-acc-001.json` | `80b25e801aa2c4af983ecc17b8ceefb311ce43d76c5b2809b51668eee46166bc` |
| `round-2-20261202/envelope-acc-002.json` | `3b98cc743e67f3d98c2e615fb3459200a61856b304d892bfa0ddfb79feb1dab3` |
| `round-2-20261202/envelope-acc-003.json` | `614cbee49b7a3de35c33c3b407282f84d5344f76d483057bf85c81e5a91bb864` |
| `round-2-20261202/envelope-acc-004.json` | `254e9437120a72475e461e3fd6cc28c71143424e251acbd6aa5ed26ecc1d812a` |
| `round-2-20261202/envelope-acc-005.json` | `c5485303a0f08f5fdd41749eb27f90d1c2c8590688e96539ae5abd675b462a3f` |
| `round-2-20261202/erc8506-records.json` | `583b6823f090c8937da93bd47fd74a2485ed6bce059e78afcd73623724528d8e` |
| `round-2-20261202/execution.json` | `8762a3ad7bdb87f713c434fa874189904856c2fe453e0dcf83c9ca9d0b36c21f` |
| `round-2-20261202/reveal-acc-001.json` | `8448dda8e8d5cfc8bf9d903656b3d9e72409b5583862102fd8a358c3d1e3f660` |
| `round-2-20261202/reveal-acc-002.json` | `8696490d79e3db62c1129fd21bf0b871c26c29a221a2037504c12cb8a8e07c9c` |
| `round-2-20261202/reveal-acc-003.json` | `2270de3346db061f4e8dd6c0b0a71ff74181555616b9feb1480330e70cffb7f7` |
| `round-2-20261202/reveal-acc-004.json` | `3a5b74ed27a46fdc2f196e345a181db637600bd8877a5dc60684351c3dc1465d` |
| `round-2-20261202/reveal-acc-005.json` | `2e90d6a43ab090f3c67a7ad89e47404215a7e538d111f3c4fef42f1c963e86a7` |
| `round-2-20261202/round.journal.jsonl` | `dc35bc2709cc2dc43fa4b4f330fbc48a2d86a788e73670a57c1393ee79679403` |
| `round-2-20261202/round.json` | `8681c8efb546e7fcd40ea8b7f74131c76152548ae51d62cff142accc28e0adc0` |
| `round-2-20261202/supply-acc-001.json` | `79eb3390b7820511828b3a8a26f018692404ec0ff253eb3b86f4a71817bf1967` |
| `round-2-20261202/supply-acc-002.json` | `bf1b0bc7f811583012f03563b76fbda63aea20152f53e456e8ea97b9d9fb3996` |
| `round-2-20261202/supply-acc-003.json` | `c2cf2fb0f9a738df90d61cf50d9e0f3136d50be1a7700925d0ccc26d1ca2dfda` |
| `round-2-20261202/supply-acc-004.json` | `65121a1fb54ef7961bcc08dad015c886fa1985b76b8f9a06818a9dba40615c5a` |
| `round-2-20261202/supply-acc-005.json` | `1abb7d49b6ae77f19d82da2bf54736838dc79e28a01786164320fbaaada7f0be` |
| `round-2-20261202/verify-after-epoch40.json` | `bc7ad2ac5637bbe761b99c83092af8b999630e8b9b75d76aee1c6df2261c3812` |
