# Round R3 on Finchain Sepolia: the operation package

Release 0.4.3. The package of round R3 as `r3-plan.md` designs it, for the worker the owner named
on 2026-12-08: Claire Yang, operations director of Finchtech.ai, on her own computer with a work key
she makes and keeps there (`decisions.md` A94). It is general where the round's values are not yet
known - the worker's and the demander's addresses, the round's epochs, the tender's id - and those
are bound into the round file as section 3 says. Once they are bound, the steps run under the
chain's clock (A94, D). No transaction here is sent by the executor.

## 1. What the round shows, and what it does not

It shows, from the chain alone: an address under operator 2, run by a person with the reference
client on her own computer and a key nobody else holds, admitted beside the R2b deployment's
parties; its G0 job in two epochs, the second recomputing the first; its delivery to a test tender
of a demander under operator 1, accepted and paid to its address; the ledger's first G1 receipt
between declared operators that differ, with the relation and eligibility the ledger gave; and
the round's epochs recomputed alike on E05 and by the hosted runner (`r3-plan.md` 1, 10).

The worker is an employee of the project. The round is recorded as internal operational
verification: the evidence of a participant from outside the project - a person the operator
does not employ, holding her own key, paid a bounty - is kept for a later round with such a
participant (A94, A). It does not show independence in any sense the chain can see, external
demand (the demander is the operator's and the tender a test purchase), an agent acting by
itself, a production service, redeemable points or token rights, or PoUW on mainnet.

## 2. Fixed versions

| What | Value |
| --- | --- |
| Network | Finchain Sepolia, chain id 85422, RPC `https://rpc.finchain.one` |
| Deployment used again | `deployments/finchain-sepolia-r2b.json`, SHA-256 `0845e85c7a7555fdbb30c798b5491ed57d1343fbb80ef351b7185368b5a69804`: ledger `0xA37C344559cebC73086DBfAe8fF8c7a7dFd5577C`, ERC-8414 contract `0xfA4ED44c3A06f9087D98BEfb99f69ff43b381908`; read and used, never changed |
| The round file | `deployments/finchain-sepolia-r3.round.json`, bound as section 3 says; every record names it by SHA-256 |
| Software | finchain-pouw from the commit of `main` that holds the bound round file; release 0.4.3 or later |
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
| Worker | Claire Yang, under operator 2 | `r3-worker`, made on her computer with `scripts/keys.js`, in `~/pouw-keys/r3` there; nobody else holds it | does the G0 job in both epochs; submits to the tender and is paid; may audit on her computer | hold or use any key of the project, or send for it |
| Steward | `steward` of round R2b | the same directory on E05 | admits the demander and the worker and declares their operators; funds both once (`scripts/r3-steward.js`) | act for a party, or rewrite a recorded figure |
| Auditors | E05, the hosted runner, and the worker if she wishes | no key | recompute the epochs | - |

The worker's key is new and for this round only. It is not the key of her Finchain node (Node-D),
of a FOGA cell or of any wallet she uses: two programs sending from one key collide on nonces, and
a round key is not to hold anything of value. Her node takes no part in the round; she reaches the
chain through the public endpoint like anyone else.

The values bound into the round file, once known, in one delivery:

| Member | Value |
| --- | --- |
| `parties.worker.address` | the address `scripts/keys.js` printed on the worker's computer - the address only, sent by any channel |
| `parties.demander.address` | the address of `r3-demander`, made on E05 |
| `epochs.first`, `epochs.last` | two epochs one after the other, `last = first + 1`, at hours both the owner (UTC+8) and the worker (US Eastern) can act; the first not before the epoch after the steward's step |
| `tender.tokenId` | filled in after the mint (step 6), in a second delivery before the round's first epoch |

The steward's step needs the first: a round file bound with the parties and the epochs. The
worker's submission and the demander's acceptance need the second: the round file naming the
tender, since under a round a tender step is allowed only on the tender the file fixes.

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

## 5. The worker's computer

What the worker needs is Node.js 22 and git; no Finchain node, FOGA or code of her own. On macOS
with Homebrew:

```
node -v || brew install node@22
git clone https://github.com/garyyang-finchip/finchain-pouw.git ~/finchain-pouw
cd ~/finchain-pouw && npm ci --omit=dev
node scripts/keys.js ~/pouw-keys/r3 r3-worker
```

If `node -v` printed a version below 22, `brew install node@22` and put its `bin` first on the path
(`export PATH="$(brew --prefix)/opt/node@22/bin:$PATH"`). The last command prints the address and
nothing else; the key file stays in `~/pouw-keys/r3`, readable by her alone. She sends the address.
Before she is admitted she has read `r3-onboarding.md`, which says what the steward can do.

## 6. The acceptance table

The rows of `r3-plan.md` 10, with what this round's worker changes:

| Row | What is accepted | Evidence | In this round |
| --- | --- | --- | --- |
| C1 | The parties | the ready check (step 4); the round file bound to the manifest; every send held to the round | executed |
| C2 | The worker's control | her address made on her computer; her key never held by the project; her transactions sent by the client she ran; the funding of her gas recorded | executed, as an employee's control of her own key: internal operational verification |
| C3 | The G0 jobs | her receipts in both epochs, the second recomputing the first, with her run records | executed |
| C4 | The tender | minted, funded, delivered, accepted, the bounty paid to her address, from the events of the accepting transaction; the tender check (step 7) | executed |
| C5 | The G1 receipt | confirmed by the demander; the worker of record hers; the relation and eligibility as the ledger gave them | executed |
| C6 | No double entry | a step run again sends nothing for what is done; a stopped step gone on from by its record | executed |
| C7 | The figures | the ledger's and the audits' allocation, the worker under operator 2 | executed |
| C8 | The audits | E05 and the hosted runner, `--require-sealed`, agreeing, the runner's review check holding first; the report says whether the two used the same endpoint and who controls the runner; the worker's own audit, if made, named as the worker's | executed |
| C9 | The steward | every steward transaction listed with its hash (the record of `r3-steward.js`); the worker's statement that she was told the steward's powers | executed |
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
