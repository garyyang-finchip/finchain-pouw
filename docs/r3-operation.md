# Round R3 on Finchain Sepolia: the operation package

Release 0.4.3, with a second worker in release 0.4.8. The package of round R3 as `r3-plan.md`
designs it, for the worker the owner named on 2026-12-08: Claire Yang, operations director of
Finchtech.ai, on her own computer with a work key she makes and keeps there (`decisions.md` A94);
and for the second worker he named on 2026-12-11, Victor Zhou, technical lead of Finchtech.ai, on
his own computer with a key of his own, the round set for the weekend (A96). Each worker has a
round file of his or her own (section 4.1). It is general where the round's values are not yet
known - the workers' and the demander's addresses, the round's epochs, the tenders' ids - and those
are bound into the round files as section 3 says. Once they are bound, the steps run under the
chain's clock (A94, D). No transaction here is sent by the executor.

## 1. What the round shows, and what it does not

It shows, from the chain alone: an address under operator 2, run by a person with the reference
client on her own computer and a key nobody else holds, admitted beside the R2b deployment's
parties; its G0 job in two epochs, the second recomputing the first; its delivery to a test tender
of a demander under operator 1, accepted and paid to its address; the ledger's first G1 receipt
between declared operators that differ, with the relation and eligibility the ledger gave; and
the round's epochs recomputed alike on E05 and by the hosted runner (`r3-plan.md` 1, 10).

Both workers are employees of the project. The round is recorded as internal operational
verification: the evidence of a participant from outside the project - a person the operator
does not employ, holding her own key, paid a bounty - is kept for a later round with such a
participant (A94, A). The two workers are under the project's common control, and both are
declared under one operator, 2: two keys on two computers make two workers, not two independent
operators, and the round shows two workers running the same flow side by side, nothing more
(decisions.md 45). It does not show independence in any sense the chain can see, external demand
(the demander is the operator's and the tenders test purchases), an agent acting by itself, a
production service, redeemable points or token rights, or PoUW on mainnet.

## 2. Fixed versions

| What | Value |
| --- | --- |
| Network | Finchain Sepolia, chain id 85422, RPC `https://rpc.finchain.one` |
| Deployment used again | `deployments/finchain-sepolia-r2b.json`, SHA-256 `0845e85c7a7555fdbb30c798b5491ed57d1343fbb80ef351b7185368b5a69804`: ledger `0xA37C344559cebC73086DBfAe8fF8c7a7dFd5577C`, ERC-8414 contract `0xfA4ED44c3A06f9087D98BEfb99f69ff43b381908`; read and used, never changed |
| The round files | `deployments/finchain-sepolia-r3.round.json` for the first worker and `deployments/finchain-sepolia-r3-w2.round.json` for the second, bound as section 3 says; every record names its file by SHA-256 |
| Software | finchain-pouw from the commit of `main` that holds the bound round files; release 0.4.8 or later |
| Parameters | version 2 of the deployment, in force since epoch 1, unchanged: no new version is registered (`r3-plan.md` 4, P85) |
| Bounty | 0.0001 ETH, the version's minimum, in the native asset; the demander is the acceptance authority (P89) |

The budget of an epoch `e` is `1000 >> floor((e - 1) / 8)` test points, of which a tenth is the
G0 pool and the rest the G1 pool; an address takes at most a quarter of a pool. For example, in
epoch 125 (2026-12-09, 13:30 to 15:30 UTC) the budget is 0.030517578125 test points: at most
0.000762939453125 from the G0 pool and 0.006866455078125 from the G1 pool for the worker. The
figures are small and exact; the round check reads them from the policy. Test points are a figure
the ledger computes: nothing is issued, credited or claimable, and they carry no right to any
token.

## 3. The parties, and the values to bind

| Role | Who | Key and where | Does | Never |
| --- | --- | --- | --- | --- |
| Operator 1 | the owner | - | is the operator of record of the demander | appear as the worker |
| Demander | `r3-demander`, a plain wallet made for the round | `~/pouw-keys/finchain-sepolia-r2b` on E05 | is admitted and declared under operator 1; mints, funds and accepts the test tender; confirms it to the ledger; writes the close records | act for the worker |
| Worker 1 | Claire Yang, under operator 2 | `r3-worker`, made on her computer with `scripts/keys.js`, in `~/pouw-keys/r3` there; nobody else holds it | does the G0 job in both epochs; submits to her tender and is paid; may audit on her computer | hold or use any key of the project, or send for it |
| Worker 2 | Victor Zhou, under operator 2 with worker 1: the project's common control | `r3-worker`, made on his computer the same way, in `~/pouw-keys/r3` there; nobody else holds it | the same as worker 1, under his round file and on his own tender | the same |
| Steward | `steward` of round R2b | the same directory on E05 | admits the demander and both workers and declares their operators; funds each once (`scripts/r3-steward.js`, once per round file) | act for a party, or rewrite a recorded figure |
| Auditors | E05, the hosted runner, and the worker if she wishes | no key | recompute the epochs | - |

Each worker's key is new and for this round only. It is not the key of a Finchain node (Claire's
Node-D, Victor's Node-E), of a FOGA cell or of any wallet the worker uses: two programs sending
from one key collide on nonces, and a round key is not to hold anything of value. The nodes take no
part in the round, and their state - running, synced or not - is no condition of it; a worker
reaches the chain through the public endpoint like anyone else.

The values bound into the round file, once known, in one delivery:

| Member | Value |
| --- | --- |
| `parties.worker.address` | in each file, the address `scripts/keys.js` printed on that worker's computer - the address only, sent by any channel |
| `parties.demander.address` | the address of `r3-demander`, made on E05: the same in both files |
| `epochs.first`, `epochs.last` | the same in both files: two epochs one after the other, `last = first + 1`, at hours the owner (UTC+8) and both workers can act; the first not before the epoch after the steward's step. Epoch `e` runs from the deployment's genesis plus `e` times its duration, counted from 0 at the genesis; the numbers are bound only after `pouw status` on E05 has read the policy's genesis time, epoch duration and current epoch |
| `tender.tokenId` | in each file, its own tender, filled in after the mints (step 6), both in one second delivery before the round's first epoch |

The steward's step needs the first: round files bound with the parties and the epochs. A worker's
submission and the demander's acceptance need the second: the round file naming the tender, since
under a round a tender step is allowed only on the tender the file fixes.

## 4. The steps

On E05, in the checkout, after the bound round file is on `main`:

```
cd ~/finchip/finch/finchain-pouw && git pull --ff-only
M=deployments/finchain-sepolia-r2b.json; R=deployments/finchain-sepolia-r3.round.json
K=~/pouw-keys/finchain-sepolia-r2b; O=out/finchain-sepolia-r3; mkdir -p $O
P="--manifest $M --round $R"
```

On the worker's computer, in her checkout (section 5 makes it):

```
cd ~/finchain-pouw && git pull --ff-only
M=deployments/finchain-sepolia-r2b.json; R=deployments/finchain-sepolia-r3.round.json
W=~/pouw-keys/r3/r3-worker.key; O=~/pouw-out/r3; mkdir -p $O
P="--manifest $M --round $R"
```

| # | When | Where, who | What |
| --- | --- | --- | --- |
| 1 | before binding | the worker's computer | section 5: the checkout and the key; she sends her address |
| 2 | before binding | E05 | `node scripts/keys.js $K r3-demander` prints the demander's address; the executor binds both addresses and the epochs |
| 3 | any epoch before the first, with at least 10 minutes of it left when the first is the next | E05, steward | `node scripts/r3-steward.js plan $P --keys $K --out $O`, then `send ... --yes`: the two admissions, the two declarations, the two fundings |
| 4 | after step 3 | E05 | `node client/pouw.js round-check $P --phase ready --out $O/round-check-ready.json`: exit 0 |
| 5 | after step 4 | E05, demander | `node client/pouw.js tender mint $P --key-file $K/r3-demander.key --bounty-eth 0.0001 --label finchain-sepolia-r3 --out $O/tender-mint.json`, then `tender fund <tokenId> $P --key-file $K/r3-demander.key --amount-eth 0.0001 --out $O/tender-fund.json` |
| 6 | after step 5 | the executor | binds `tender.tokenId`; both machines pull |
| 7 | after step 6, before the first epoch | E05 | `round-check $P --phase tender --out $O/round-check-tender.json`: exit 0 |
| 8 | in the first epoch | the worker | `node client/pouw.js work $P --key-file $W --epoch <first> --out $O/work-<first>.json`; `node client/pouw.js tender submit <tokenId> $P --key-file $W --result-text "finchain-sepolia-r3 result" --out $O/tender-submit.json` |
| 9 | in the first epoch, after step 8 | E05, demander | `tender read <tokenId> $P` names the worker's submission; `tender accept <tokenId> <submissionId> $P --key-file $K/r3-demander.key --out $O/tender-accept.json` says `paid`; `node client/pouw.js bridge <tokenId> <submissionId> $P --key-file $K/r3-demander.key --epoch <first> --out $O/bridge.json` records the G1 receipt |
| 10 | in the second epoch | the worker | `node client/pouw.js work $P --key-file $W --epoch <last> --out $O/work-<last>.json`: it recomputes the first epoch |
| 11 | after the second epoch | E05, demander | `node client/pouw.js seal <first> $P --key-file $K/r3-demander.key` and `seal <last>`; then, once the close records are in a finalized block, `round-check $P --phase review --out $O/round-check-review.json` and `audit <first>` and `audit <last>`, each `$P --require-sealed --out $O/audit-epoch-<n>.json` |
| 12 | after step 11 | the hosted runner | the workflow by hand: manifest `deployments/finchain-sepolia-r2b.json`, epochs `<first> <last>`, require sealed, round `deployments/finchain-sepolia-r3.round.json`, phase `review` |
| 13 | after step 11, if she wishes | the worker | `audit <first>` and `audit <last>` with `$P --require-sealed`, on her computer |
| 14 | at the end | both | the records come back: E05's by `cat` as before; the worker's JSON files by any channel. None holds a key |

Every step that sends under `--round` is held to the round at the moment before its first
transaction, and says what it refused and why with nothing sent (`r3-plan.md` 5). A step run again
sends nothing that is done: a G0 job finds its receipt, a submission of the same result is not
sent twice, the steward's script reads its journal. A step that stopped after the endpoint took
its transaction is gone on from, never sent again: `tender <step> --resume <its record>` for a
tender step, `r3-steward.js send` again for the steward's, which waits for the transaction its
state names. Every `--out` creates a new file and refuses one that exists, so a step run again
is given another file name. A long wait on E05 runs under `setsid nohup`, as `pq3.md` 8 does.

### 4.1 Two workers

The second worker's round file runs the same steps, with its own variables:

```
R2=deployments/finchain-sepolia-r3-w2.round.json; O2=out/finchain-sepolia-r3-w2; mkdir -p $O2
P2="--manifest $M --round $R2"
```

on E05, and on the second worker's computer `R=deployments/finchain-sepolia-r3-w2.round.json` and
`O=~/pouw-out/r3-w2`. Where a step differs:

| # | For the second worker |
| --- | --- |
| 1, 2 | he makes his key on his computer and sends the address; the executor binds both files in one delivery, with the same demander and the same epochs |
| 3 | the steward's step once per round file, each with its own out directory: `plan $P ... --out $O` and `send`, then `plan $P2 ... --out $O2` and `send`. The second run finds the demander admitted, declared and funded and has nothing to send for it; it admits, declares and funds the second worker. Both runs before the demander mints anything, so that its balance is the one the first run left |
| 4 | the ready check for each file, `$P` and `$P2` |
| 5 | the demander mints and funds a second tender under `$P2`, label `finchain-sepolia-r3-w2`, records under `$O2` |
| 6 | the executor binds both tenders' ids, each in its file, in one delivery |
| 7 | the tender check for each file |
| 8 to 10 | he does under his file what the first worker does under hers; the demander accepts and bridges his submission under `$P2` |
| 11 | each epoch is sealed once; the review check for each file; each epoch audited once |
| 12 | the hosted runner once for each round file |
| 13, 14 | as for the first worker |

A worker who misses the first epoch takes nothing from the other: that worker's file is bound
again with later epochs, and the other round goes on as bound.

## 5. The worker's computer

What a worker needs is Node.js 22 and git; no Finchain node, FOGA or code of his or her own. On
macOS with Homebrew:

```
node -v || brew install node@22
git clone https://github.com/garyyang-finchip/finchain-pouw.git ~/finchain-pouw
cd ~/finchain-pouw && npm ci --omit=dev
node scripts/keys.js ~/pouw-keys/r3 r3-worker
```

If `node -v` printed a version below 22, `brew install node@22` and put its `bin` first on the path
(`export PATH="$(brew --prefix)/opt/node@22/bin:$PATH"`). The last command prints the address and
nothing else; the key file stays in `~/pouw-keys/r3`, readable by the worker alone, who sends the
address. Before being admitted each worker has read `r3-onboarding.md`, which says what the steward
can do. A worker who has the checkout already brings it up to date with `git pull --ff-only` and
`npm ci --omit=dev` before making the key.

## 6. The acceptance table

The rows of `r3-plan.md` 10, with what this round's worker changes:

| Row | What is accepted | Evidence | In this round |
| --- | --- | --- | --- |
| C1 | The parties | the ready check of each file (step 4); each round file bound to the manifest; every send held to its round | executed |
| C2 | The workers' control | each address made on its worker's computer; neither key ever held by the project; each worker's transactions sent by the client that worker ran; the funding of their gas recorded | executed, as employees' control of their own keys under the project's common control: internal operational verification |
| C3 | The G0 jobs | each worker's receipts in both epochs, the second recomputing the first, with the run records | executed |
| C4 | The tenders | each minted, funded, delivered, accepted, the bounty paid to its worker's address, from the events of the accepting transaction; the tender check of each file (step 7) | executed |
| C5 | The G1 receipts | each confirmed by the demander; the worker of record that tender's worker; the relation and eligibility as the ledger gave them | executed |
| C6 | No double entry | a step run again sends nothing for what is done; a stopped step gone on from by its record | executed |
| C7 | The figures | the ledger's and the audits' allocation, both workers under operator 2 | executed |
| C8 | The audits | E05 and the hosted runner, `--require-sealed`, agreeing, the runner's review check holding first; the report says whether the two used the same endpoint and who controls the runner; a worker's own audit, if made, named as that worker's | executed |
| C9 | The steward | every steward transaction listed with its hash (the records of `r3-steward.js`, one per round file); each worker's statement of having been told the steward's powers | executed |
| - | The deployment's code and wiring | `pouw verify` under the round | inherited from round R2b, read again |
| - | A participant from outside the project | - | not executed in this round: kept for a later round (A94) |
| - | The failure drills on Sepolia | - | not executed in this round |

## 7. When something goes wrong

- **The steward's script refuses** with the round's first epoch already reachable only late: the
  round file is bound again with later epochs, in a new delivery; nothing was sent.
- **A transaction's outcome is unknown** after a lost connection: look it up by the hash in the
  step's record or journal before anything is sent again. The steward's script stops by itself
  when its state names a transaction the endpoint does not know.
- **The worker misses the first epoch**: nothing she did is lost. The round is bound again with
  later epochs; the admissions stay in force, and the steward's script then has nothing to send.
- **Her key is lost before the round**: she makes a new one and sends the new address; the old
  address's admission is withdrawn by the steward, and the round file is bound again.
- **The demander's acceptance pays nothing to her address** (credited in the contract instead):
  the record says so from the events, and C4 counts it as not paid.

## 8. What the round changes nothing of

No contract is deployed, no parameter version registered, no chain node or FOGA node stopped,
restarted or reconfigured. The R2b deployment's records and labels stay as they are; the round's
records take the round file's environment and labels.
