# The g1.inference round on Finchain Sepolia (round I1): the operation package

Release 0.3.1, round I2 added in 0.3.3, corrected in 0.3.4. This package adds the first
production profile, `g1.inference`, beside the ledger v2 deployment of round R2b on Finchain
Sepolia, and works one epoch of it: three tenders of a committed acceptance set, worked by commit,
reveal and the reference, with a stand-in in the model's place. It is a plan for the owner to
rule on. Nothing in it runs until he does, and no transaction here is sent by the executor.

Round I1 ran on 2026-12-02 with release 0.3.3, in epoch 38 of the R2b deployment; its records are
in `evidence/i1/` and its facts in `decisions.md` 34. The commands below are those of release
0.3.4: a tender id is read from its record by a path relative to the checkout (in round I1 the
form `require(process.argv[1])` took such a path for a module's name, and the ids were given by
hand), and the worker's commit takes the tender's task document with `--task`, so that the
envelope names the demander's request id (in round I1 it named none: `decisions.md` 34.3).

## 1. What the round shows, and what it does not

It shows, on a public chain and from the chain alone: the profile's two contracts deployed from the
committed builds beside the R2b deployment, which is not changed; the profile version registered
with the roots of a committed set and of its demander; a demander's tenders configured with the
verifier as their acceptance authority and two deadlines; a worker's commitments made before the
first deadline and opened after it; settlement by the reference revealed after the reveals close;
a wrong answer refused on the record; the module's receipts as whole task units; and an audit of
the epoch, by anyone, that re-decides each receipt's path from the chain (`docs/ledger-v2.md` 13.4;
`specs/g1.inference/1/commitments.md`).

It does not show anything a model did. The worker's answers are the stand-in's: two are the
references of their fixtures, written into an answer file by the operator who holds the set, and
one is that reference with its amount changed by one. Every envelope says so (`supply.form:
stand-in`). The round is evidence of the path, of the contracts on a public chain and of the
commands; acceptance 1 with a model is a ruling of its own (`production-increment-1.md` 2).

## 2. Fixed versions

| What | Value |
| --- | --- |
| Network | Finchain Sepolia, chain id 85422, RPC `https://rpc.finchain.one` |
| Deployment extended | `deployments/finchain-sepolia-r2b.json` (ledger `0xA37C344559cebC73086DBfAe8fF8c7a7dFd5577C`, policy `0x4706599ee07452A4d102139411dA5796D6D8940f`, ERC-8414 contract `0xfA4ED44c3A06f9087D98BEfb99f69ff43b381908`); read, never changed |
| Software | finchain-pouw release 0.3.1, from the commit of `main` that holds it |
| `build/v2/InferenceVerifierV1.json` | `28807ee2665bed65af67fc508326f356ed337833d92ff21b7d6a56b561b5ddd5` |
| `build/v2/InferenceModuleV1.json` | `a7736b795dec714052d83fc6f7b592bfc1bfff7d07770f70c7864985f5faac75` |
| `build/v2/build-record.json` | `f5b5d22cbe15ea56ab58c62217436aa0d39d0ab40ec9d6dcb5a804be1d233919` |
| The profile version | `g1.inference`, base 50 GMU a unit, at most 500 GMU per worker and epoch, from the epoch after the deployment |
| The acceptance set | three fixtures made on E05 by `scripts/make-acceptance-set.js`; outside the repository with mode 0600 until the reveals close; its committed form published by the deployment |

## 3. The roles

| Role | Key | Where | Does | Never |
| --- | --- | --- | --- | --- |
| Steward | `steward` of round R2b, the round key made for it | `~/pouw-keys/finchain-sepolia-r2b` on E05 | deploys the two contracts, registers the version, admits and declares the demander and the worker, funds the three keys below | anything else in this round |
| Demander | `inf-demander`, made for this round | the same directory | mints, configures and funds the three tenders; holds the set; confirms the settled deliveries | commit or reveal |
| Worker | `inf-worker`, made for this round | the same directory | commits and reveals | see the set's references (the operator writes the stand-in's answer files, section 6 step 4) |
| Settling party | `inf-settler`, made for this round | the same directory | settles or refuses after the reveals close, with the set the demander publishes then | anything else |

No FOGA key, no cell key, no OG key and no chain deployer key is read in this round, and no FOGA or
chain node is stopped, restarted or reconfigured. The demander is declared under operator 3 and the
worker under operator 4: they are not declared related, so the first receipt can be eligible.

## 4. Transactions and their cost

Measured on the development network by the rehearsal of release 0.3.1 (part 5); Sepolia's
gas per call is the same, and a rollup's data fee comes on top.

| Who | Transactions | Gas |
| --- | --- | --- |
| Steward | deploy the verifier (2,018,684); deploy the module (1,772,339); register the version (240,768); admit and declare two parties (4 x about 32,500); fund three keys (3 x 21,000) | about 4,225,000 in 10 transactions |
| Demander | per tender: mint (612,682), configure (118,965), fund (114,557); per settled delivery: confirm (606,711) | about 3,750,000 for three tenders and two confirmations; plus the bounties, 3 x 0.002 ETH |
| Worker | per tender: commit (168,810), reveal (195,227) | about 1,100,000 |
| Settling party | per tender: settle or refuse (about 202,000) | about 610,000 |

The funding the steward sends, step 2: demander 0.012 ETH (bounties 0.006 and gas), worker
0.003 ETH, settling party 0.002 ETH. The steward's own balance must cover 4,225,000 gas at the fee
cap read plus 0.017 ETH; `scripts/chain-reading.js` checks it before anything is sent.

The data fee in that check is priced for `--tx-bytes` bytes in each of `--txs` transactions. Of
the steward's ten, the two deployments carry 9,116 and 8,554 bytes of code and the other eight a
few hundred bytes each: `--tx-bytes 9500 --txs 10` is an upper bound, and 32,768 bytes for each
states ten deployments. In round I1 the steward's balance was below the 0.017 ETH it forwards in
any case, and was raised by a deposit through the portal before the deployment
(`decisions.md` 34.1).

## 5. The read-only preflight

On E05, in the repository's checkout at the reviewed commit. No key is read.

```
git pull --ff-only && git rev-parse HEAD
npm ci --omit=dev
M=deployments/finchain-sepolia-r2b.json
K=~/pouw-keys/finchain-sepolia-r2b
O=out/finchain-sepolia-i1
mkdir -p $O
node client/pouw.js verify --manifest $M --json > $O/verify-before.json; echo "exit $?"
node client/pouw.js status --manifest $M
node scripts/chain-reading.js --rpc https://rpc.finchain.one --chain-id 85422 --out $O/chain-reading-preflight.json
```

| Check | Expected | Stop when |
| --- | --- | --- |
| The commit | the reviewed commit | another |
| `pouw verify` on the R2b manifest | exit 0: the R2b deployment as its manifest says | any difference |
| `pouw status` | the current epoch and its end; the policy's next epoch | the endpoint gives no finalized block |

## 6. The run

**Step 1. Keys and the set.** On E05:

```
node scripts/keys.js $K inf-demander inf-worker inf-settler
node scripts/make-acceptance-set.js --count 3 --name "finchain-sepolia-i1 acceptance set" --out ~/pouw-keys/finchain-sepolia-i1-set.json
```

The key script keeps every key that exists and prints addresses only. The set file never enters the
repository and is not pasted anywhere until step 7.

**Step 2. The deployment, one epoch ahead.** Read the policy's next epoch `N` from `pouw status`,
then plan, then send:

```
A="--manifest $M --keys $K --set ~/pouw-keys/finchain-sepolia-i1-set.json --issuers inf-demander --active-from N --admit inf-demander:3,inf-worker:4 --fund inf-demander:0.012,inf-worker:0.003,inf-settler:0.002 --out $O/deploy"
node scripts/deploy-inference.js $A
node scripts/deploy-inference.js $A --yes
sha256sum $O/deploy/manifest.json $O/deploy/published-set.json
node client/pouw.js verify --manifest $O/deploy/manifest.json
```

The plan names the steward, the two roots, the issuer, the two parties with their operators, the
funding and ten transactions; nothing is sent without `--yes`. After it, `pouw verify` on the new
manifest checks the two contracts' code against `build/v2`, their wiring, the version with its roots
(once epoch `N` has begun) and the ERC-8506 pin.

**Step 3. Epoch N begins.** The one wait in this round, the policy's clock: the version, the
admissions and the declarations apply from epoch `N`. `pouw status` shows when.

**Steps 4 to 7 need release 0.3.3 or later.** In 0.3.2 a commitment whose answer carried an
amount with a fraction was sent before its record could be written, and the record then failed:
the salt was not kept and the commitment could never be opened (`decisions.md` 33). Pull 0.3.3 on
E05 before step 4.

**Step 4. Three tenders, three commitments.** In epoch `N`, with
`P="--manifest $O/deploy/manifest.json --json"` and `S=~/pouw-keys/finchain-sepolia-i1-set.json`:

```
for f in acc-001 acc-002 acc-003; do
  node client/pouw.js inference demand --set $S --fixture $f --bounty-eth 0.002 --commit-after 900 --reveal-after 1800 \
    --key-file $K/inf-demander.key $P --out $O/demand-$f.json
done
```

The stand-in's answer files, written by the operator from the set (the worker is not given the set):

```
node -e 'const s=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));for(const f of s.fixtures){const a={...f.reference};if(f.id==="acc-002")a.amount=a.amount+1;require("fs").writeFileSync(process.argv[2]+"/answer-"+f.id+".json",JSON.stringify(a)+"\n",{flag:"wx"})}' $S $O
```

Then the worker commits each, with the tender id and the task document from its demand record
(the task document is checked against the task hash the tender binds; another tender's is refused
with nothing sent):

```
for f in acc-001 acc-002 acc-003; do
  T=$(node -e 'console.log(JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")).tokenId)' $O/demand-$f.json)
  node client/pouw.js inference commit $T --published-set $O/deploy/published-set.json --fixture $f --answer-file $O/answer-$f.json \
    --task $O/demand-$f.json --stand-in --operator 4 --demander-operator 3 --envelope-out $O/envelope-$f.json --key-file $K/inf-worker.key $P --out $O/commit-$f.json
done
```

**Step 5. The reveals, after the commit deadline** (900 seconds after each demand; `pouw inference
read <tokenId> 1` shows the deadlines):

```
for f in acc-001 acc-002 acc-003; do
  node client/pouw.js inference reveal --from $O/commit-$f.json --published-set $O/deploy/published-set.json \
    --key-file $K/inf-worker.key $P --out $O/reveal-$f.json
done
```

**Step 6. The decisions, after the reveal deadline** (1800 seconds after each demand), by the
settling party with the demander's set:

```
for f in acc-001 acc-002 acc-003; do
  T=$(node -e 'console.log(JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")).tokenId)' $O/demand-$f.json)
  node client/pouw.js inference decide $T 1 --set $S --fixture $f --key-file $K/inf-settler.key $P --out $O/decide-$f.json
done
```

acc-001 and acc-003 settle; acc-002 is refused on the record with its reference revealed.

**Step 7. The confirmations, and the set published.** By the demander, still in epoch `N`:

```
for f in acc-001 acc-003; do
  T=$(node -e 'console.log(JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")).tokenId)' $O/demand-$f.json)
  node client/pouw.js inference confirm $T 1 --published-set $O/deploy/published-set.json --envelope $O/envelope-$f.json \
    --key-file $K/inf-demander.key $P --out $O/confirm-$f.json
done
```

The references are now on chain; the set file may be published with the evidence.

**Step 8. After epoch N.** Seal and audit, as in round R2b:

```
node client/pouw.js seal N --manifest $O/deploy/manifest.json --key-file $K/inf-settler.key
node client/pouw.js audit N --require-sealed --manifest $O/deploy/manifest.json --out $O/audit-epoch-N.json
node client/pouw.js audit N --require-sealed --manifest $M --out $O/audit-epoch-N-r2b-manifest.json
```

## 7. The acceptance table

| Condition | Expected |
| --- | --- |
| The deployment | two contracts at the addresses the new manifest names, their code the builds of section 2; the version registered from epoch `N` with the set's root and the issuer's root; the R2b manifest unchanged |
| The tenders | three, each with the verifier as acceptance authority, configured once with the set's root and two deadlines, funded with 0.002 ETH |
| The commitments | three, each before its commit deadline; each envelope `supply.form: stand-in` |
| The reveals | three, after the commit deadline, before the reveal deadline |
| The decisions | acc-001 and acc-003 settled, the bounties paid to the worker; acc-002 refused, reason mismatch, its reference revealed |
| The receipts | two, each a whole task unit with its content key and the worker's envelope hash; the first eligible |
| The audit of epoch `N` | agrees with the ledger, complete; each receipt's path re-decided, the commitment recomputed from the reveal transaction; the same with the R2b manifest |

## 8. When something goes wrong

A step that fails sends nothing more; each command refuses to write over its record and says
what it sent. A commit after its deadline is refused by the tender, whose `submitBy` is the
commit deadline: demand another fixture. A reveal missed before the reveal deadline leaves the
delivery to `refuseUnrevealed` by anyone, within the tender's judgment window; after the window,
`pouw inference recover` releases it and returns the escrow (section 11). A decision is made
once: a second `decide` of the same
submission is refused. If the profile version is not in force when a confirmation is sent (epoch
`N` has not begun, or has ended), the confirmation is refused and nothing is recorded; the
tenders stay settled and can be confirmed in a later epoch in which the version applies.

## 9. What the round changes nothing of

The R2b deployment, its manifest, its parties, its operators 1 and 2, and its audits; the frozen
contracts; FOGA and the chain's nodes. The round adds two contracts, one profile version, two
admitted parties and three funded keys.

## 10. Round I2: acceptance 1 with the owner's model

Round I2 is round I1 with a model in the stand-in's place: a fresh acceptance set under a new
version of the profile on the same module, five tenders, each answered by the model the owner
chose through a provider configuration, and an epoch audited. It runs on E05 with the keys of
round I1; the model's key is entered into the shell for the session and is written nowhere.

**Order with round I1.** A new version applies from its epoch, and the module checks a task
unit against the version in force when it is confirmed. Round I2's version is therefore
registered only after round I1's confirmations are made, for the next epoch.

**Step I2-1. The set, the provider, the key.** On E05, with release 0.3.4 or later (the commit
takes `--task`):

```
cd ~/finchip/finch/finchain-pouw && git pull --ff-only
M1=deployments/finchain-sepolia-i1.json; K=~/pouw-keys/finchain-sepolia-r2b; O2=out/finchain-sepolia-i2; S2=~/pouw-keys/finchain-sepolia-i2-set.json; mkdir -p $O2
node scripts/make-acceptance-set.js --count 5 --name "finchain-sepolia-i2 acceptance set" --out $S2
read -rs -p "model API key: " MODEL_API_KEY && export MODEL_API_KEY && echo
```

`deployments/finchain-sepolia-i1.json` is round I1's manifest, byte for byte the host's
`out/finchain-sepolia-i1/deploy/manifest.json`. The provider configuration lives outside the
repository (`~/pouw-providers/model.json`), with
`"apiKeyEnv": "MODEL_API_KEY"`; `scripts/model-run.js` on the development set checks it first.

**Step I2-2. The new version, one epoch ahead.** With `N2` the policy's next epoch:

```
A2="--manifest $M1 --keys $K --set $S2 --issuers inf-demander --active-from N2 --add-version --fund inf-demander:0.012,inf-worker:0.001 --out $O2/deploy"
node scripts/deploy-inference.js $A2
node scripts/deploy-inference.js $A2 --yes
```

Three transactions by the steward: the registration and two fundings. Nothing is deployed.

**Step I2-3. In epoch N2: five tenders, five model answers, five commitments.** With
`P="--manifest $O2/deploy/manifest.json --json"`:

```
for f in acc-001 acc-002 acc-003 acc-004 acc-005; do
  node client/pouw.js inference demand --set $S2 --fixture $f --bounty-eth 0.002 --commit-after 900 --reveal-after 1800 --key-file $K/inf-demander.key $P --out $O2/demand-$f.json
  node scripts/model-answer.js --provider ~/pouw-providers/model.json --published-set $O2/deploy/published-set.json --fixture $f --out-dir $O2
  T=$(node -e 'console.log(JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")).tokenId)' $O2/demand-$f.json)
  node client/pouw.js inference commit $T --published-set $O2/deploy/published-set.json --fixture $f --answer-file $O2/answer-$f.json --task $O2/demand-$f.json --supply $O2/supply-$f.json \
    --operator 4 --demander-operator 3 --envelope-out $O2/envelope-$f.json --key-file $K/inf-worker.key $P --out $O2/commit-$f.json
done
```

`model-answer.js` prints C1 and C2 for each answer; an answer that is not one JSON object is
written but cannot be committed, and that fixture is left to lapse.

**Steps I2-4 to I2-6** are round I1's steps 5 to 8 with `$O2`, `$S2`, the five fixtures and the
new manifest; a model answer that differs from the reference is refused on the record, and only
the settled deliveries are confirmed.

**Step I2-7. The model's ERC-8506 records.** With an execution file of kind `service-version`,
its identity naming the provider and the model, its config `undeclared`:

```
cat > $O2/execution.json <<'EOF'
{"kind": "service-version", "identity": {"provider": "<name>", "model": "<model>"}, "config": "undeclared"}
EOF
node scripts/erc8506-records.js --execution $O2/execution.json --settlement commit-reveal-verifier --out $O2/erc8506-records.json
```

| Condition | Expected |
| --- | --- |
| The new version | registered from epoch N2 on the module of round I1, the new set's root, nothing deployed |
| The answers | five, each from the provider named in its supply file; C1 and C2 as printed |
| The decisions | each delivery settled or refused on the record by the reference; none undecided |
| The receipts | one per settled delivery, a whole task unit, the envelope stating an external service and the provider's reported generation |
| The audit of the epoch | agrees with the ledger, complete, each path re-decided |
| The records | two Units and a Grade for the model, validated against the pin |

Acceptance 1 holds when at least one model delivery is settled and recorded and the audit is
complete; how many of five settle is a fact about the model, recorded as it is.

## 11. Round I2, second attempt: the round in one process (release 0.3.5)

**The first attempt, 2026-12-02.** Step I2-2 registered version 2 of the profile from epoch 40
(blocks 896643 to 896645). In epoch 40 step I2-3 demanded tenders 13 to 17, one per fixture of
the I2 set, and committed to an answer of MiniMax-M3.1-Flash for each between 11:37Z and 11:39Z;
every answer passed C1 and C2, and every envelope named its demand's request id. No reveal was
sent: the shell that held the round's variables was gone when step I2-4 was typed, and the reveal
windows closed between 12:07:42Z and 12:08:40Z, the judgment windows about an hour later. No
delivery was decided and no receipt made. The records stay on E05 in `out/finchain-sepolia-i2/`
and go into the evidence with the second attempt's. The reference answers were never revealed:
the set, version 2 and its root stand, and the second attempt uses them as they are.

What changes in 0.3.5: `scripts/inference-round.js` runs a round as one process, waiting for the
verifier's deadlines read from the chain, so that a round needs nobody at the terminal between
its first transaction and its last; `pouw inference recover` returns the escrow of a tender
whose deliveries can no longer be decided; and the variables live in a file that each block of
commands reads first.

**Step I2-R1. The variables.** Once, on E05, after `git pull --ff-only` to 0.3.5:

```
printf '%s\n' 'cd ~/finchip/finch/finchain-pouw' 'K=~/pouw-keys/finchain-sepolia-r2b' 'O2=out/finchain-sepolia-i2' 'S2=~/pouw-keys/finchain-sepolia-i2-set.json' 'M2=out/finchain-sepolia-i2/deploy/manifest.json' 'PS=out/finchain-sepolia-i2/deploy/published-set.json' > ~/pouw-i2.env
```

Every block below starts with `source ~/pouw-i2.env`. The file holds no key.

**Step I2-R2. The escrow of the first attempt.** By the demander, for tenders 13 to 17 and for
round I1's tender 11 (refused on the record, its bounty still in escrow):

```
source ~/pouw-i2.env
for T in 13 14 15 16 17 11; do node client/pouw.js inference recover $T --manifest $M2 --key-file $K/inf-demander.key --out $O2/recover-$T.json; done
```

Each of 13 to 17: its delivery released, the tender cancelled, 0.002 ETH reclaimed (three
transactions). Tender 11: cancelled and 0.002 ETH reclaimed (two). A tender whose delivery can
still be decided is refused with nothing sent.

**Step I2-R3. The round.** In any epoch from 40 on:

```
source ~/pouw-i2.env
[ -n "$MINIMAX_API_KEY" ] || { read -rs -p "MiniMax API key: " MINIMAX_API_KEY && export MINIMAX_API_KEY && echo; }
nohup node scripts/inference-round.js --manifest $M2 --published-set $PS --set $S2 --keys $K --provider ~/pouw-providers/model.json --out $O2/round-2 > $O2/round-2.log 2>&1 &
tail -n 40 -f $O2/round-2.log
```

Ctrl-C ends the `tail`, not the round; the session may close. The round demands the five
tenders, asks the model and commits to each answer, waits for the commit deadlines, reveals,
waits for the reveal deadlines, decides by the reference and confirms each settled delivery:
about 33 minutes with the default 900 and 1800 seconds. Its last line names the epoch the
receipts belong to; `round.json` in `$O2/round-2/` holds the whole.

**Step I2-R4. After that epoch `E`.** Seal, audit, and the model's ERC-8506 records (step I2-7):

```
source ~/pouw-i2.env
node client/pouw.js seal E --manifest $M2 --key-file $K/inf-settler.key
node client/pouw.js audit E --require-sealed --manifest $M2 --out $O2/round-2/audit-epoch-E.json
```

The acceptance table of section 10 applies to the second attempt. The first attempt's five
tenders are recorded as committed and never revealed, and recovered.

## 12. Withholding the provider, the model and the endpoint (release 0.4.0)

A worker's records name, by default, the provider, the model and the host of the endpoint that
answered. A provider configuration can withhold them from every record meant for publication
(`docs/decisions.md` 41.3). In the configuration, beside its other members:

```
"disclosure": "withheld",
"commitmentSalt": "0x<64 lower-case hex digits>"
```

The salt is made once on the host and stays in the configuration, which never leaves it:

```
node -e "console.log('0x' + require('crypto').randomBytes(32).toString('hex'))"
```

With that configuration, `scripts/model-answer.js`, `scripts/inference-round.js` and
`scripts/model-run.js` write `withheld` for the provider's name, the endpoint's host and the model,
and the configuration's commitment beside them: the SHA-256 of the canonical form of
`{"endpointHost", "model", "name", "salt", "schema": "finchain-pouw.provider-commitment/1"}`. The
envelope states that a hosted model service produced the output, as before. Each answer's supply
with everything named, and the opening of the commitment, go to `private/supply-<fixture>.json`
in the output directory, mode 0600. An archive of the records leaves that directory out:

```
tar -C $O --exclude=private -czf records.tar.gz .
```

The model's ERC-8506 Grade names the configuration by the same commitment, which the round's own
record carries as `provider.commitment`:

```
cat > $O/execution.json <<'EOT'
{"kind": "service-version", "identity": {"disclosure": "withheld", "commitment": "0x<commitment>"}, "config": "undeclared"}
EOT
```

Whoever the owner shows an opening to recomputes the commitment from it and checks it against
the records; nobody else learns what it hides. The records published before release 0.4.0 stay
as they are, each with its hash.
