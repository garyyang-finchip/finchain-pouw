# PoUW on the Finchain mainnet, phase 1: the operation package

Status: **prepared with release 0.3.8 and rehearsed on a development network (the rehearsal's
part 6, rows L103 and L104); run by the owner with release 0.3.8 on 2026-12-05 and 2026-12-06,
the round and the G0 job in epochs 2 and 3, the fundings smaller than section 4's; its records
are in `evidence/p1/` (`docs/decisions.md` 40); advisor review and owner adoption pending.** The
owner ruled on 2026-12-02 that PoUW goes to the mainnet once the tests on Finchain Sepolia are
done, first with the mainnet's two nodes (A90), and on 2026-12-03 chose how (A91): the ERC-8414
contract deployed with PoUW, a deployment followed by one round worked for real, a bounty of
0.0001 ETH. This package is that plan, step by step, for him to run. The executor sends no
transaction and holds no key of it.

## 1. What phase 1 shows, and what it does not

It shows, on the Finchain mainnet and from the chain alone: an ERC-8414 contract deployed from a
build of this repository whose runtime code is byte for byte that of the covenant World's contract
on Finchain Sepolia; ledger v2 deployed from the committed builds beside it, with the parameters
round R2b used from its epoch 1; the `g1.inference` profile in force from epoch 0 with a fresh
acceptance set; a round of five tenders answered by the owner's model through his provider
configuration, committed, revealed, settled by the reference and confirmed; a G0 audit job in the
next epoch; both epochs sealed and audited at a finalized block by anyone with the manifest.

It does not show demand or participation from outside. Every key is the owner's, made for this
deployment; the demander and the worker are declared under two operators, 3 and 4, so that one
receipt of the pair can be eligible, as in rounds I1 and I2. The deployment is a controlled
self-test on a production network, and its labels say so. Its figures are test points, the values
of a view: nothing is issued, credited, redeemable or claimable. A bounty here is real value moving
between keys of one owner, an internal transfer and never income; each envelope says so (P126).

Nothing on Finchain Sepolia is read or changed. No chain node and no FOGA node is stopped,
restarted or reconfigured. On the Mac mini the chain deployer key sends one transfer, to the
steward; nothing else there is touched.

## 2. Fixed versions

| What | Value |
| --- | --- |
| Network | Finchain mainnet, chain id 8454, public endpoint `https://rpc.mainnet.finchain.one` (host B, E05); host A, the sequencer, on the Mac mini |
| Software | finchain-pouw release 0.3.8, from the commit of `main` that holds it |
| Configuration | `deployments/finchain-mainnet-p1.config.json`, schema `finchain-pouw.deploy-config/2`; it names no ERC-8414 contract: `--task-token` does (step M4) |
| `build/erc8414/TaskToken.json` | `933564349784c9d34a9a824e3aad329c1b8a41166332dab07ad73daad6a0ff0a`; runtime code hash `0xc574b6609c02562149e4d847c7e7eeb2941358543e3a1f3f7ba1e34af097a2aa`, that of `0xfA4ED44c3A06f9087D98BEfb99f69ff43b381908` on Finchain Sepolia |
| `build/erc8414/build-record.json` | `b434de70f82bb4efa224a1212297af63298777eec8d031acb1db77547ea76137` |
| `build/v2/GenesisPolicyV2.json` | `b9d4ba68079f177c8c18117fdb33c3f8f6b5a7ea5f84374b408478e4c0d85710` |
| `build/v2/GenesisLedgerV2.json` | `16dbc3cd26df16e14e659bd97d2db8f7cbaf0830dbe27a2b217b802c9011c23e` |
| `build/v2/AuditV1.json` | `0c228d9288b93d8ee415476a998bba36d5c04e094d0b723b1d05c854ba97381a` |
| `build/v2/TenderAdapter8414V2.json` | `ac723522f8be4153b1f382027cf4cc74b7f1fcde6f15b7596aa2f14607264904` |
| `build/v2/L1BlockSeedSource.json` | `a865e9bf8881d832d64ac31de6ca5086367d60d6f4c6120f2203607dee36c3fd` |
| `build/v2/InferenceVerifierV1.json` | `28807ee2665bed65af67fc508326f356ed337833d92ff21b7d6a56b561b5ddd5` |
| `build/v2/InferenceModuleV1.json` | `a7736b795dec714052d83fc6f7b592bfc1bfff7d07770f70c7864985f5faac75` |
| `build/v2/build-record.json` | `f5b5d22cbe15ea56ab58c62217436aa0d39d0ab40ec9d6dcb5a804be1d233919` |
| Parameters, from epoch 0 | budget 1000 test points, G0 10 % and G1 90 %, a cap of 25 % per address and 50 % per operator, least bounty 0.0001, at most 3 subsidized per demander and 1 per pair, declared-related parties not subsidized; two-hour epochs |
| Profiles | `g0.ref` (AuditV1, 10 GMU, one job a worker and epoch), `g1.tender` (50 GMU, at most 200), and `g1.inference` (50 GMU a unit, at most 500) from epoch 0 |
| The model | the owner's provider configuration on E05, `~/pouw-providers/minimax.json` (`MiniMax-M3.1-Flash`, the key from `MINIMAX_API_KEY`), as in round I2 |
| The ERC-8414 contract's name and symbol | `Finchain PoUW Task`, `PTASK`: constructor arguments, fixed for the contract's life; the owner may choose others before step M3 |

## 3. The roles

| Role | Key | Where | Does | Never |
| --- | --- | --- | --- | --- |
| Steward | `steward`, made for this deployment | `~/pouw-keys/finchain-mainnet` on E05 | deploys the ERC-8414 contract, ledger v2 and the profile; registers, admits, declares; funds the three keys below | anything else |
| Demander | `inf-demander`, operator 3 | the same directory | holds the set; mints, configures and funds the five tenders; confirms the settled deliveries | commit or reveal |
| Worker | `inf-worker`, operator 4 | the same directory | asks the model, commits and reveals; the G0 job of epoch 1 | see the set's references |
| Settling party | `inf-settler` | the same directory | decides by the reference after the reveals close; seals the two epochs | anything else |
| Chain deployer | the finchain deployer key of the mainnet | the Mac mini, `~/finchain/keys/mainnet` | sends the steward its funds, once | anything else in this phase |

No key of rounds R2b, I1 or I2 is used here, no FOGA key, no cell key. The keys are new and stay
in their directory with mode 0600; the acceptance set stays beside them until the reveals close.

## 4. Transactions and their cost

Measured on the development network by the rehearsal of release 0.3.8 (part 6,
`evidence/local-run-20261203T115220Z.json`); the gas of a call is the same on the mainnet, a few
dozen units apart from run to run with the salts, and the data fee of the rollup comes on top.

| Who | Transactions | Gas | The largest |
| --- | --- | --- | --- |
| Steward | the ERC-8414 contract (5,294,207); ledger v2 - five contracts, two profiles, two admissions, two declarations (9,789,928); the profile - verifier, module, registration - and three fundings (about 4,094,500) | 19,178,593 in 18 | 24,802 bytes |
| Demander | per tender: mint, configure, fund; per settled delivery: confirm | 7,559,542 in 20, and the bounties, 5 x 0.0001 ETH | 663 bytes |
| Worker | per tender: commit and reveal; the G0 job, with the opening of epoch 1 when it is the first to send in it | 2,475,331 in 12 | 855 bytes |
| Settling party | per tender: decide; two close records | 1,091,045 in 7 | 567 bytes |

The funding: the chain deployer sends the steward 0.05 ETH (step M2); the steward sends the
demander 0.01, the worker 0.005 and the settling party 0.003 (step M5), 0.018 in all. Each
balance is checked by `scripts/chain-reading.js` before its key sends, at the fee cap and the data
fee the endpoint gives then, with a margin of 50 %:

```
node scripts/chain-reading.js --chain-id 8454 --address $(cat $K/steward.address) --gas 19500000 --txs 18 --value 0.018 --tx-bytes 25000 --out $O/chain-reading-steward.json
node scripts/chain-reading.js --chain-id 8454 --address $(cat $K/inf-demander.address) --gas 8400000 --txs 20 --value 0.0005 --tx-bytes 1000 --out $O/chain-reading-demander.json
node scripts/chain-reading.js --chain-id 8454 --address $(cat $K/inf-worker.address) --gas 2800000 --txs 12 --tx-bytes 1000 --out $O/chain-reading-worker.json
node scripts/chain-reading.js --chain-id 8454 --address $(cat $K/inf-settler.address) --gas 1250000 --txs 7 --tx-bytes 1000 --out $O/chain-reading-settler.json
```

The gas is the measured gas with about 10 % added; each `--tx-bytes` is above the key's largest
transaction, and bounds each of its transactions by that one, so the readings overstate the data
fee. A reading is used only when its record says `dataFee.how` `getL1FeeUpperBound` and
`coverage.covered` `true`. Anything but COVERED is a stop:
the steward is topped up from the Mac mini (step M2 again, with the amount the reading lacks), a
party by its funding raised in step M5's `--fund`, or after step M5 from the steward's remaining
balance by the deployer's transfer to it.

## 5. The endpoint

On 2026-12-02 the mainnet's public endpoint served a latest block about twelve hours old: host B
held only what it had derived from L1, its safe head equal to its latest. A transaction sent
through it reaches the sequencer, but its receipt is seen there only hours later, and a deployment
that waits for its receipts would wait as long. The read-only state of both nodes is in step M0;
nothing is restarted or reconfigured for this phase.

Every command below reads the endpoint from `POUW_RPC`, set once in the variables' file (step M1):
the public endpoint when it is current, otherwise the endpoint of host A that host B forwards
transactions to, `SEQUENCER_HTTP` in `node-b/.env.mainnet` of the finchain checkout on E05, read
and never edited. The manifests keep the public endpoint for anyone who audits later.

The finalized block of either endpoint follows the batches on L1. The audits of record are read at
a finalized block and wait for it. Two steps read the latest block instead, each said where it is:
the first `pouw verify`, and the G0 job, which must be sent within epoch 1 whatever the finality.

## 6. The run

**Step M0. The nodes, read only.** On E05, and on the Mac mini:

```
cd ~/finchip/finch/finchain && make status-b CHAIN=mainnet
cd ~/finchain && make status-a CHAIN=mainnet
```

| Check | Expected | Stop when |
| --- | --- | --- |
| Host A's unsafe head | moving, about one block every two seconds | it stands still: the sequencer is not making blocks |
| Host A's safe and finalized heads | behind the unsafe head by the batcher's interval | not moving over an hour |
| Host B's peers and heads | at least one peer, the unsafe head with A's; or no peer and the safe head only | (a reading: section 5 decides the endpoint) |

**Step M1. Keys, set, variables.** On E05:

```
cd ~/finchip/finch/finchain-pouw && git pull --ff-only && git rev-parse HEAD && npm ci --omit=dev
node scripts/keys.js ~/pouw-keys/finchain-mainnet steward inf-demander inf-worker inf-settler
node scripts/make-acceptance-set.js --count 5 --name "finchain-mainnet-p1 acceptance set" --out ~/pouw-keys/finchain-mainnet-set.json
printf '%s\n' 'cd ~/finchip/finch/finchain-pouw' 'K=~/pouw-keys/finchain-mainnet' 'S=~/pouw-keys/finchain-mainnet-set.json' 'O=out/finchain-mainnet-p1' 'C=deployments/finchain-mainnet-p1.config.json' 'M=out/finchain-mainnet-p1/inference/manifest.json' 'PS=out/finchain-mainnet-p1/inference/published-set.json' 'export POUW_RPC=https://rpc.mainnet.finchain.one' > ~/pouw-mainnet.env
source ~/pouw-mainnet.env && mkdir -p $O && node scripts/chain-reading.js --chain-id 8454 --out $O/chain-reading-public.json
```

The keys' addresses are printed, never a key. When the reading's `latest` line says THE ENDPOINT
IS BEHIND THE CHAIN, host A's endpoint takes its place, and is read the same way:

```
A=$(grep -E '^SEQUENCER_HTTP=' ~/finchip/finch/finchain/node-b/.env.mainnet | tail -1 | cut -d= -f2- | tr -d '"') && echo "$A"
printf 'export POUW_RPC=%s\n' "$A" >> ~/pouw-mainnet.env && source ~/pouw-mainnet.env && node scripts/chain-reading.js --chain-id 8454 --out $O/chain-reading-host-a.json
```

| Check | Expected | Stop when |
| --- | --- | --- |
| The commit | the reviewed commit | another |
| The keys | four addresses, each `(made)` | `(kept)`: a key of that name was there already |
| The reading of the endpoint in use | chain 8454; the latest block seconds old | another chain, or a latest block more than two minutes old |

Every block of commands below starts with `source ~/pouw-mainnet.env`. The file holds no key.

**Step M2. The steward's funds.** On the Mac mini, through host A's own endpoint, with the
steward's address printed in step M1:

```
cd ~/finchain && E=node-a/.env.mainnet && P=$(grep -E '^A_RPC_PORT=' $E | tail -1 | cut -d= -f2) && L2=http://$(grep -E '^A_BIND_IP=' $E | tail -1 | cut -d= -f2):${P:-8545} && echo $L2
make l2-send CHAIN=mainnet TO=<steward address> AMOUNT=0.05 ROLE=deployer L2_RPC=$L2
```

`l2-send` shows both balances and asks before it sends. Then on E05, the steward's funds check of
section 4; stop unless COVERED.

**Step M3. The ERC-8414 contract.** On E05:

```
source ~/pouw-mainnet.env
node scripts/deploy-task-token.js --keys $K --chain-id 8454 --name "Finchain PoUW Task" --symbol PTASK --out $O/task-token
node scripts/deploy-task-token.js --keys $K --chain-id 8454 --name "Finchain PoUW Task" --symbol PTASK --out $O/task-token --yes
```

| Check | Expected | Stop when |
| --- | --- | --- |
| The plan | chain 8454, the steward, the contract's address, code hash `0xc574b660...a2aa`, "plan only" | anything else |
| The deployment | one transaction; three read-backs `ok`; `DEPLOYED`; `$O/task-token/task-token.json` | `DEPLOYED, BUT THE READ-BACK DIFFERS`, or a failure: the journal names the transaction to look up |

**Step M4. Ledger v2.** Immediately after:

```
source ~/pouw-mainnet.env
D="--config $C --keys $K --genesis +30m --task-token $O/task-token/task-token.json --out $O/deploy"
node scripts/deploy-v2.js $D
node scripts/deploy-v2.js $D --yes
```

| Check | Expected | Stop when |
| --- | --- | --- |
| The plan | `finchain-mainnet-p1 (mainnet, controlled-self-test, test-points) on chain 8454`; the tenders read from the contract of step M3 from its block; one parameter version; the two profiles; `inf-demander` operator 3 and `inf-worker` operator 4 admitted; no cell guard; 11 transactions | anything else |
| The deployment | `DEPLOYED: 11 transactions`; "read back: everything is as configured"; epoch 0 from genesis, 30 minutes on | a difference, or a failure: the journal names what was taken |

**Step M5. The profile, from epoch 0.** Before the genesis, that is within 30 minutes of step M4:

```
source ~/pouw-mainnet.env
I="--manifest $O/deploy/manifest.json --keys $K --set $S --issuers inf-demander --active-from 0 --fund inf-demander:0.01,inf-worker:0.005,inf-settler:0.003 --out $O/inference"
node scripts/deploy-inference.js $I
node scripts/deploy-inference.js $I --yes
```

Six transactions by the steward: the verifier, the module, the registration from epoch 0 and the
three fundings. Once the genesis has passed, the plan refuses `--active-from 0` with nothing sent:
the next epoch the plan names is used instead, and the round waits for it.

**Step M6. The check, and the parties' funds.** Once epoch 0 has begun:

```
source ~/pouw-mainnet.env
node client/pouw.js verify --manifest $M --tag latest --json > $O/verify-latest.json; echo "exit $?"
node client/pouw.js status --manifest $M --tag latest
```

and the funds checks of the demander, the worker and the settling party (section 4). `verify` is
read at the latest block here, because the deployment is not yet final; it is read again at a
finalized block in step M9. Stop on any exit but 0, or on any funds check not COVERED.

**Step M7. The round, in epoch 0.** The model's key is entered for the session and is written
nowhere; the `read` line is pasted alone:

```
source ~/pouw-mainnet.env
```
```
[ -n "$MINIMAX_API_KEY" ] || { read -rs -p "MiniMax API key: " MINIMAX_API_KEY && export MINIMAX_API_KEY && echo; }
```
```
nohup node scripts/inference-round.js --manifest $M --published-set $PS --set $S --keys $K --provider ~/pouw-providers/minimax.json --bounty-eth 0.0001 --out $O/round > $O/round.log 2>&1 &
tail -n 40 -f $O/round.log
```

Ctrl-C ends the `tail`, not the round. The round demands the five tenders, asks the model and
commits to each answer, waits for the commit deadlines, reveals, waits for the reveal deadlines,
decides by the reference and confirms each settled delivery: about 33 minutes. Its last line names
the epoch of the receipts; `$O/round/round.json` holds the whole. A tender left with a delivery
that cannot be decided is recovered after its judgment window with `pouw inference recover`, as
in round I2. Meanwhile the two views of release 0.3.6 show the chain and the deployment at work,
read only:

```
source ~/pouw-mainnet.env
node scripts/chain-watch.js --rpc $POUW_RPC
node scripts/pouw-live.js --manifest $M --round $O/round/round.json
```

**Step M8. The G0 job, in epoch 1.** The worker recomputes epoch 0 and submits only if it agrees.
It reads at the latest block, because the job must be sent within epoch 1 and the finalized block
can be hours behind:

```
source ~/pouw-mainnet.env
node client/pouw.js work --manifest $M --tag latest --key-file $K/inf-worker.key --out $O/work-epoch-1.json
node client/pouw.js seal 0 --manifest $M --key-file $K/inf-settler.key
```

**Step M9. After epoch 1, and once the finalized block has passed it.** The close record of epoch
1, the check of the deployment at a finalized block, and the audits of record:

```
source ~/pouw-mainnet.env
node client/pouw.js seal 1 --manifest $M --key-file $K/inf-settler.key
node scripts/chain-reading.js --chain-id 8454 --out $O/chain-reading-audit.json
node client/pouw.js verify --manifest $M --json > $O/verify-finalized.json; echo "exit $?"
node client/pouw.js audit 0 --require-sealed --manifest $M --out $O/audit-epoch-0.json
node client/pouw.js audit 1 --require-sealed --manifest $M --out $O/audit-epoch-1.json
```

An audit whose finalized block is before the epoch's close record says so and records nothing;
the reading's `finalized` line says when to run it again. Then the model's ERC-8506 records, as in
round I2's step I2-7, with `$O`:

```
cat > $O/execution.json <<'EOF'
{"kind": "service-version", "identity": {"provider": "minimax", "model": "MiniMax-M3.1-Flash"}, "config": "undeclared"}
EOF
node scripts/erc8506-records.js --execution $O/execution.json --settlement commit-reveal-verifier --out $O/erc8506-records.json
```

**The records** leave E05 as in round I2: `tar czf` of `$O` without the set and without any key,
`base64`, split into parts of 400 lines, pasted, with the archive's SHA-256.

## 7. The acceptance table

| Condition | Expected |
| --- | --- |
| The ERC-8414 contract | on chain 8454 from `build/erc8414`, its code hash that of the Sepolia World's contract, its name and symbol as given |
| The deployment | ledger v2 from `build/v2`, pointed at that contract, as configured; `pouw verify` exit 0 at a finalized block |
| The profile | `g1.inference` from epoch 0 with the fresh set's root; the steward's fundings as planned |
| The round | five tenders at 0.0001 ETH, five model answers each passing C1 and C2, each delivery decided by the reference; each settled one confirmed; each envelope naming its demand's request id and stating the bounty as the owner's internal transfer |
| The receipts | one per settled delivery, a whole task unit; the first of the pair eligible, the others under the pair cap |
| The G0 job | one receipt in epoch 1, the worker's, after a recomputation of epoch 0 that agreed |
| The audits | epochs 0 and 1 sealed, each audit `ok`, agreeing and complete at a finalized block, each path re-decided |

How many of five settle is a fact about the model, recorded as it is. Whether phase 1 is accepted
is the advisor's review and the owner's adoption (A66); the executor records what the records show.

## 8. When something goes wrong

| What | Then |
| --- | --- |
| A step stops after sending | its journal or record names each transaction with its hash: look it up before anything is sent again |
| The plan of step M5 refuses `--active-from 0` | the genesis has passed; plan with the next epoch it names, and start the round once that epoch has begun |
| A funds check is not COVERED | top up as section 4 says, and read again |
| The model's answer is not one JSON object | it is written and not committed; that tender lapses and is recovered after its judgment window |
| The round stops | its record and journal say where; a tender whose delivery can no longer be decided is recovered with `pouw inference recover` |
| The G0 job refuses: the recomputation of epoch 0 differs or is incomplete | nothing was sent; the record says why; this is a finding, not a retry |
| The finalized block stays behind | the audits of record wait; nothing about the endpoint or the nodes is changed for them |

## 9. What phase 1 changes nothing of

Finchain Sepolia's deployments, rounds and evidence; the frozen contracts, interfaces and builds;
the chain's nodes, their configuration and the FOGA nodes; the R3 line, which runs in parallel
(A90). The mainnet deployment is new and supersedes nothing.
