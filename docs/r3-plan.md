# Round R3 on Finchain Sepolia: the design

Status: **design, release 0.2.5. Not an operation package: nothing in it is run, deployed, signed
or sent.** The direction is the owner's, adopted on 2026-11-29 on the advisor's recommendations
(`decisions.md` A89); the choices of form that the direction leaves open are this repository's,
marked P85 to P91, each in force once ruled. The operation package of the round is written when
its third party is known, from this design and the tools of release 0.2.6, and is reviewed before
any of its steps is taken.

## 1. What the round shows, and what it does not

Round R3 shows that a party the operator does not hold can take part in the ledger as a worker,
with an account and a client of its own and no node: that it is admitted and declared under an
operator of its own, that its G0 job and a delivery to a tender are recorded in its name, that a
confirmation from another operator's demander gives the ledger's first G1 receipt between
declared operators that differ, and that the epochs are recomputed alike in more than one place of
execution (`roadmap.md` 3; matrix rows T1, T2, T5 and V5).

It does not show that the party is independent of the operator in any sense the chain can see:
the ledger records a declaration, and `none-found` means that no declared relation was found, not
independence (`acceptance-matrix.md` 1). It does not show external demand: the demander is the
operator's, and a test tender bought by the operator is a test purchase, not a market. It does not
show agent software acting by itself, a production AI service, redeemable points, token rights or
PoUW on mainnet. Test points stay a function of the ledger: nothing is issued, credited or made
claimable.

## 2. The parties

| Role | Who | Holds | Does | Never does |
| --- | --- | --- | --- | --- |
| Operator 1 | the owner | - | is the operator of record of the demander, and of the cells of round R2b | appear as the third party |
| Demander | a plain wallet of operator 1, made for this round on E05 (`scripts/keys.js`) | its own key; the bounty | is admitted and declared under operator 1; mints, funds and accepts a test tender; confirms it to the ledger with its own key | act for the third party |
| The third party | a participant that controls its own account and its own client, under operator 2 | its own key, on its own machine; nobody else holds it | is admitted and declared under operator 2; does the G0 job; delivers to the tender and is paid from its escrow; may run its own read-only audit | send for the operator, or hold the operator's keys |
| Steward | the key `steward` of round R2b, on E05 | the policy's steward key | admits the demander and the third party and declares their operators; registers a test parameter version if one is needed (section 4); writes close records | act for a party, or rewrite a recorded figure (`architecture.md` 3) |
| Auditors | E05, the hosted runner and, if it wishes, the third party | no key | recompute the epochs from the public endpoint | - |

The third party needs no node, no FOGA installation, no Cell Account and no client of its own
making: the reference client of this repository is enough (adopted, A89). The project may fund the
third party's gas on the test network; that is recorded as what it is, and it neither makes the
third party a party the operator holds nor turns a test purchase into demand.

Why a plain demander wallet and not the OG's account (P88): the permits of round R2b are void after
epoch 2, so a confirmation through the OG's delegate would need a new permit signed by the OG's
owner key on E06. A plain wallet keeps the round to what it is about - a party from outside - and
leaves the FOGA hosts alone. The OG's route remains possible, with a new bounded permit in the
round's operation package, if the owner wants to show the OG ordering from an outside worker.

## 3. The deployment: round R2b's ledger, used again

Round R3 uses the deployment of round R2b - ledger `0xA37C344559cebC73086DBfAe8fF8c7a7dFd5577C`,
`deployments/finchain-sepolia-r2b.json` - and deploys nothing (adopted, A89; P85). Its clock does
not change: the genesis stays 2026-11-29T03:30:00Z and the epochs stay two hours long; a later
epoch is the round's, and no epoch already passed is written again. Its profiles are the round's:
`g0.ref` (AuditV1) and `g1.tender` (the ERC-8414 adapter); the production module is not a
precondition of this round (A87, A89).

**The round's own view of the deployment (P86).** The manifest of round R2b and its records stay as
they are; round R3 does not reuse its labels. Those labels say `controlled-self-test`, and from
them the audit's reader says that every party of the deployment belongs to one operator
(`client/lib/report2.js`) - which is untrue once operator 2 takes part. Round R3 therefore has a
round file of its own, `deployments/finchain-sepolia-r3.round.json`, schema
`finchain-pouw.round/1`, which:

- names the deployment and binds it by the SHA-256 of its manifest
  (`0845e85c7a7555fdbb30c798b5491ed57d1343fbb80ef351b7185368b5a69804`) and by the ledger's address;
- gives the round's own environment and labels (`public-testnet`, `third-party-pilot`,
  `third-party-integration`), which the records and the reader take in place of the manifest's;
- names the epochs of the round, the parameter version and the budget it expects in them, and the
  parties with the operator each is to be declared under;
- holds the steward's scope of section 7.

The same ledger used again is not written as a deployment that supersedes itself: the round file
is a view of the deployment, not a manifest. The client of release 0.2.6 takes it with `--round`
on `status`, `verify`, `audit`, `work` and `bridge`, refuses it when the manifest given is not the
one it binds, and the hosted workflow gets the same input.

## 4. The budget: computed first, reset only if needed

The policy halves an epoch's budget every `halvingInterval` epochs from the parameter version's
`activeFromEpoch` (`GenesisPolicyV2.budgetFor`). Round R2b's version 2 is in force from epoch 1,
with a base of 1000 test points and a halving every 8 epochs - 16 hours. With the epoch of a day
at 03:30 UTC:

| Day (03:30 UTC) | Epoch | Halvings | Budget, test points |
| --- | --- | --- | --- |
| 2026-11-30 | 12 | 1 | 500 |
| 2026-12-01 | 24 | 2 | 250 |
| 2026-12-03 | 48 | 5 | 31.25 |
| 2026-12-06 | 84 | 10 | 0.98 |
| 2026-12-13 | 168 | 20 | about 0.001 |

The default is to use the deployment as it is, without a new budget (adopted, A89). The operation
package computes the budget of the epochs it plans and what the third party could be allocated in
them - at most a quarter of each pool under the address cap. Only if that is too small to observe
does it register one test parameter version, with the steward's `registerParams`, in force from a
named later epoch: its budget, halving interval and caps written out; the standard mode;
`subsidizeDeclaredRelated` false, since a round between declared operators that differ does not
open the subsidy of related parties; the old versions and round R2b's evidence kept. A new version
restarts the halving from its own epoch and changes nothing before it.

This is the configuration of non-redeemable test points for a test. It is no rule that a budget is
restored for every round, and nothing of it is a rule of issuance for FCT: the contracts set no
cumulative limit over parameter versions, and none is claimed.

## 5. The state checked before the round (P87)

An admission and an operator declaration take effect from the epoch after the transaction that
makes them (`setAdmission`, `declareOperator`: `nextEpoch()`), so two transactions on either side
of an epoch's end take effect in different epochs. `pouw verify` checks the deployment - code,
sources, clock, modules, guards - and none of the round's new state. Before the round's first
work, a read-only check at a finalized block (`pouw round-check`, release 0.2.6) establishes:

- the third party admitted, and declared under operator 2, for every epoch of the round;
- the demander admitted, and declared under operator 1, for those epochs;
- the parameter version and the budget of those epochs those the round file names;
- the tender: its owner the demander, its acceptance authority as section 6 sets it, its asset the
  native one and its bounty at least the parameter version's minimum (0.0001 ETH in version 2);
- that no party's operator is the same as another's where the round needs them to differ.

Its record carries the block, read once, as the permit check's does.

## 6. The tender, and what its receipt will say (P89)

A new tender, minted, funded, delivered and accepted in the round - not tender 5 of round R2b and
no settlement recorded before. The default (P89) is a test tender of the kind round R2a used
(`scripts/lib/tender.js`): the demander mints it on the World's ERC-8414 contract with a bounty in
the native asset and itself as the acceptance authority, the third party submits a fulfilment, and
the demander accepts it, which pays the bounty from the escrow. A test tender carries no task and
settles a fixed result: it exercises settlement and bridging between two operators, and is
evidence of nothing else. The alternative is the World's hashlock verifier, which settles a
submission whose hash matches the demander's committed answer, as in the business loop of
2026-11-13; it shows a machine settlement, and needs a task whose answer the third party can
produce. The operation package says which.

The third party has no command for its side of a tender today: `scripts/round.js` drives both sides
for two wallets one operator holds. Release 0.2.6 adds the worker's side - read the tender, submit
a fulfilment, read the settlement and the payment - and the demander's - mint, fund, accept - as
commands of the client.

What the G1 receipt will say is observed, not presumed. The ledger calls it `declared-related`
when the worker's operator is the demander's or the judge's (`GenesisLedgerV2._judgeG1`). With the
third party under operator 2, the demander under operator 1 and the demander as the judge, the
expected relation is `none-found` and the receipt eligible if every other rule holds - the
delivery after the genesis, both admitted and declared, the native asset, the minimum bounty, the
demander's and the pair's caps. The round check reads the judge's operator before the tender is
minted; the acceptance records the relation and the eligibility the ledger actually gave.

## 7. The steward of this round

`roadmap.md` 6 says that a deployment whose admissions matter to third parties needs a steward that
is not one key in a file. Round R3 is the first to admit a third party. The owner adopted, on the
advisor's recommendation, that round R3 is a permissioned pilot for non-redeemable test points that
may keep the existing steward - one key in a file on E05 - on these terms (A89): the third party is
told, before it is admitted, what the steward can do - admit and withdraw admission, declare
operators, register parameter versions, pause recording - and that it cannot edit a recorded
receipt, status, total or allocation; every steward transaction of the round is recorded with its
hash; and the round file states the scope. This is not the governance of a public operation, which
still needs a steward that is not one key in a file before admissions matter beyond a pilot; the
policy's two-step transfer of stewardship is how a later steward is installed. Finchain's decision
to defer its Safe is Finchain's and is not this repository's ruling.

## 8. The audits

The epochs of the round are recomputed in at least two places of execution: on E05 and by the
hosted runner, each with `--require-sealed` once the close records are finalized, and by the third
party on its own machine if it wishes (T5, by a third party). Where the third party also audits,
the record says it twice: the worker recomputed the ledger in another place of execution. That is
not a check of quality independent of the supplier, which is another kind of evidence and is not
part of this round; no verifier role, admission or reward is designed for it here. A runner on the
same public endpoint is another place of execution, not another source of the chain's state.

## 9. The run, in outline

The operation package fixes each step's command, wait and stop. In outline: the round check of the
existing deployment; the steward's admissions and declarations, a test parameter version only as
section 4 says; the round check again once they are in force; in one epoch, the third party's G0
job and the tender minted, funded, delivered, accepted and confirmed; in the next, the third
party's G0 job again, which recomputes the epoch before; the close records; the audits on E05, by
the hosted runner and by the third party. A run of this shape took about a day of chain time in
round R2b; that is an estimate for scheduling, not a promise - the admissions' epochs, the tender's
windows and the finalized block decide.

## 10. The acceptance table, proposed

| Row | What is accepted | On what evidence |
| --- | --- | --- |
| C1 | The parties | the round check: the third party and the demander admitted and declared under operators 2 and 1 for the round's epochs; the round file's binding to the manifest |
| C2 | The third party's control | its address made on its own machine, its key never held by the operator; its transactions sent from its account by the reference client it ran; the funding of its gas, if any, recorded |
| C3 | The G0 jobs | the third party's receipts in two epochs, the second recomputing the first, each with its run record from the third party's machine |
| C4 | The tender | minted, funded, delivered, accepted and paid on chain; the bounty arriving in the third party's account |
| C5 | The G1 receipt | confirmed by the demander; the worker of record the third party; the relation and eligibility as the ledger gave them, with the judge's operator read before |
| C6 | No double entry | a job run again finds its receipt and sends nothing |
| C7 | The figures | the ledger's and the audits' allocation, with the third party under operator 2 |
| C8 | The audits | E05 and the hosted runner, `--require-sealed`, agreeing; the third party's own audit, if made, agreeing, and named as the worker's |
| C9 | The steward | every steward transaction of the round listed with its hash; the third party's statement that it was told the steward's powers |

## 11. What is decided and what is proposed

Decided (A89): the profiles `g0.ref` and `g1.tender`; the deployment of round R2b used again, its
budget not reset by default; the third party as an outside participant with its own account and
client; the steward's scope of section 7; the two lines of the next stage in parallel, of which
this round is one.

Proposed, each in force once ruled: P85 the deployment used again without a new budget unless
section 4 asks for one; P86 the round file; P87 the round check; P88 the plain demander wallet;
P89 the test tender with the demander as acceptance authority, the hashlock verifier the
alternative; P90 the audits of section 8; P91 the acceptance table of section 10.
