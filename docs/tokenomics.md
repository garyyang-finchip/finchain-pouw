# Finchain PoUW Tokenomics, version 0.1

Status: **draft of release 0.4.3, for the advisor's review; to be revised as ECO-4 on the basis
of `role-payment-matrix.md` (release 0.4.4, `decisions.md` 43), which governs where the two
differ.** Its frame is the owner's: on
2026-12-08 he adopted his advisor's three anchors for this version (`decisions.md` A94, C) -
structure before numbers, the order of FCT's functions, and packages, financing and protocol
rewards kept apart. What the frame leaves open is this repository's proposal, P133 to P141, each in
force once ruled. Nothing here is built, deployed, issued or sold, and no FCT exists. Where the
text says "is", read "is to be".

## 0. What this version settles, and what it leaves

| Settled here, as structure | Left to calibration from data | Decided elsewhere, and not reopened |
| --- | --- | --- |
| who holds an entitlement, and what happens to it across a change of key (section 1, PQ-1) | how much FCT is issued in all | Finchain's gas is ETH; FCT is a governance and utility token, not gas (owner, 2026-11-14) |
| the units, and that they are never one figure (2) | the release curve of each funding line | test points carry no right and convert into nothing (`genesis-mining-mvp.md` 8, A5, A26) |
| the roles and the flows of money (3), and each work type accounted apart (4) | subsidy rates and the coefficient of the growth line | the economic records of `specs/economics/1`: what a work record and an operating report hold |
| how a budget is bounded, who sets it and from when (5, 11) | bond sizes, fee shares, the total cap's value | the ledger's rules: caps per address and operator, one receipt per contribution |
| what FCT does, in order, and what governance cannot do (6) | | the post-quantum round's constraints (`decisions.md` 39) |
| packages, financing and protocol rewards apart (7); losses (8); abuse (9) | | |

Numbers appear in section 10 only, each marked as an example. They show who bears a cost when
demand falls, a subsidy declines or contribution concentrates; none is a parameter. FCT is a
working name.

## 1. Entitlements across a change of key (PQ-1)

The design constraint the post-quantum round put before every other part of the Tokenomics
(`decisions.md` A92, 39.4): a holder can change the scheme that authorizes it, what it earned
carries over, and it is paid once. PQ-3 showed the first case on Finchain Sepolia (`pq3.md` 9).

### 1.1 What an entitlement is, and what it belongs to

An entitlement is a right a contract records for an address: today a receipt's worker and an
epoch's allocation of test points, a figure the ledger computes; later any incentive, unclaimed
reward, lock, bond, delegation or weight in governance that a contract of value records. It
belongs to the address - an account without code or a contract account - and never to a key or a
signature scheme. A contract of value keys every record by address; no record names a public key
as its holder (P133).

### 1.2 The same address, a new credential

A contract account changes the credential that authorizes it and keeps its address. Nothing
moves: every entitlement stays where it is, and nothing in a contract of value has to happen. The
account itself makes the old credential worthless: in `PQWorkAccount` a generation counter that
each change raises and a nonce used before the call, so that a signature of an earlier generation,
or one used once, is refused. On 85422 the account kept receipts 13 to 15 through two changes; its
entitlement for epoch 98, 0.054931640625 test points, read before the first change, was the same
after the second; each bounty was paid once, and a second confirmation returned the receipt that
existed.

An account without code cannot change its key: an EIP-7702 delegation leaves the ECDSA key in
control (39.3). For such a holder a change of key is always the case of 1.3. A holder that expects
to change its scheme without moving what it holds holds it in a contract account whose credential
can be changed, within the gas the path it uses allows (1.7).

### 1.3 A new address: succession

A holder moves to a new address when it changes from an account without code to a contract
account, when its contract account cannot be upgraded in place - FOGA's cell account, whose route is
the succession of its ERC-8004 agent to a new account (genesis step T9) - or when its key is lost
or exposed and a recovery credential acts for it. The contract of value then records a succession:
the predecessor, the successor and the block, authorized by the predecessor's credential while it
is trusted or by a recovery credential the predecessor registered before (1.6). A predecessor has
at most one successor in a contract; a successor may have its own; a succession cannot be undone
or form a cycle. Its effects (P134):

| What | Across a succession |
| --- | --- |
| Earned, unclaimed entitlements | claimable by the successor, once; the predecessor's right to claim ends at the succession's block |
| Receipts and history | stay recorded under the predecessor; nothing is rewritten; an audit shows the link |
| Locks and bonds | move with their remaining term and conditions: no early release, no new term; a bond under an open dispute moves with the dispute |
| Delegations the predecessor gave | end at the succession; the successor gives them again if it wishes |
| Delegations given to the predecessor | end at the succession; those who gave them choose again |
| Admission and operator | the successor is admitted and declared from the next epoch, as any party is |
| Caps | the predecessor and the successor are one participant for the caps of the epoch of the succession and after: a move does not open a second cap |
| Weight in governance | follows the locked holdings it comes from, from the next period, never counted twice in one |

### 1.4 When an old authorization stops counting

For the same address, from the block of the change: every signature of an earlier generation is
refused, used or not. For a succession, from the block of its record: nothing the predecessor's
credential signed authorizes anything in that contract afterwards, and an order or permit it
signed that was not yet used is void. A contract of value that accepts signed statements binds
each to the signer's generation, or reads the address's succession before it accepts one (P135).

### 1.5 One payout per entitlement

A claim is state of the entitlement - its period, its address of record and its kind - and is set
once. A succession moves the right to claim and never copies it: of a claim by the predecessor and
one by the successor of the same entitlement, the second is refused. This is the rule the ledger
keeps for receipts (one per contribution key) and the tender keeps for bounties (one per accepted
submission), which PQ-3 exercised.

### 1.6 The timing rule

A migration is authorized while the old credential is still trusted, or by a recovery credential
registered before. Once a scheme is declared broken - a declaration naming the scheme and a date,
made on public evidence by the authority of 6.2 - a migration authorized by that scheme alone
after the date is not honored; one authorized by a recovery credential registered before the date
is. A recovery takes effect after a stated delay, during which the current credential, while still
trusted, can cancel it. Registering a recovery credential is the holder's choice; a holder without
one accepts that what it holds may be out of reach after such a date, and is told so before it
holds anything of value (P136).

### 1.7 What a contract of value provides

Before any contract of value is deployed - FCT, an incentive or claim contract, a bond, a
governance contract - it provides: records keyed by address; claim-once state; the succession
record with its two authorizations and its event; the optional recovery credential with its delay;
verification for accounts with code by ERC-1271 or ERC-7913, never by `ecrecover` alone; and a
statement of the gas each path gives a signature. Ledger v2 gives an account with code at most
200,000 gas on its delegated path, which an ETHFALCON verification does not fit; the direct path,
on which PQ-3 ran, has no such bound (39.3, `decisions.md` 42.1). Every succession and claim emits
an event, so that an audit replays them.

### 1.8 What this chapter does not cover

The assets an account holds - ETH and tokens - stay with it across a change of credential and move
by the holder's own transfer across a succession. The chain's operating keys are PQ-2's (finchain
`docs/key-inventory.md`). FOGA's cell succession is tested on its own on E06. Which scheme a
contract of value accepts, and from when, follows the comparison of ETHFALCON and ML-DSA on 85422;
the Finchain mainnet enables none in this round.

## 2. Units, kept apart

| Unit | What it measures | Recorded by | Is never |
| --- | --- | --- | --- |
| Model tokens, raw usage | what a model service reports it consumed | the work record, as the provider reports it | a basis of reward: tokenizers differ, retries and verbosity inflate it |
| Qualified delivery, task unit | what was delivered and accepted under a published specification | the profile's verifier, the ledger's receipt | priced by the protocol |
| GMU | recognized contribution under a policy version | the ledger | converted into FCT; GMU to SIG is a change of metering, not a conversion |
| Test points | the Genesis Mining schedule, simulated | a view of the ledger | held, transferred, claimed or redeemed |
| SIG | production capability under stated conditions, when calibrated | future work | a reward formula before it is calibrated |
| The pricing unit | prices and costs, for management: USD-equivalent | quotes, records, reports | a claim that a given stable asset exists on Finchain |
| ETH | gas, on both chains | the chain | replaced by FCT |
| FCT | the incentive, governance and bond functions of section 6 | its contracts, when they exist | a claim on revenue, a share or a price promise |

"Exchange rate" is four relations, each stated on its own: a conversion of metering, a relative
price between work types, the price of a service entitlement, and the rate of a payment asset
such as FCT to a stable asset. None is one coefficient for all.

## 3. Roles and money flows

### 3.1 Roles

| Role | Does | Is paid by |
| --- | --- | --- |
| Customer, demander | buys a defined service and accepts or refuses its deliveries | - |
| Worker: inference and model supply | supplies model output, its own or bought | the customer's payment for accepted deliveries |
| Worker: agent execution and orchestration | runs the task, procures, delivers, recovers | the same |
| Verifier | performs a published verification procedure, a "fail" verdict included | the customer's price where verification is part of it, or funded public procurement |
| Infrastructure operator | chain nodes, endpoints, data, monitoring, recovery | service contracts, or funded public procurement |
| Capability builder | new model sources, environments, tools | pre-approved experiment budgets |
| Holder | funds an agent's wallet or account | - (capital, never revenue) |
| Steward, governance | admissions, parameters and budgets within section 6.2 | - |
| Treasury | holds the protocol's budgets and reserves | the protocol fee and the incentive reserve |

One operator may hold several roles; each payment names the role it pays and its responsibility.

### 3.2 Flows

| Flow | From, to | What it is | Asset |
| --- | --- | --- | --- |
| Holder funding | a Holder, to an agent's wallet or account | capital, or an authority to spend | any |
| Procurement | a worker, to its suppliers | cost of production | the supplier's |
| Customer payment | a customer, to the worker for an accepted delivery | service revenue | the quote's: a stable asset or ETH by default, FCT if both choose it |
| Protocol fee | a share of a customer payment, to the treasury | the protocol's revenue | the payment's |
| Public procurement | the treasury, to a role it buys | payment for necessary work with too little commercial revenue | stable asset or ETH, from a funded budget |
| Start-up incentive | the incentive reserve, to qualified contributions | a capped, decreasing incentive | FCT |
| Bond | a bonded party, into a bond contract, and back | security for a provable duty | FCT, or a stable asset where the role says so |
| Gas | every sender, to the chain | the chain's cost | ETH |

No report adds two flows or shows one as another (`supply-and-payment.md` 1): Holder funding is
not revenue, an incentive is not service revenue, and a test payment is neither.

### 3.3 A customer's payment, split by responsibility

The price of an accepted delivery covers, as lines with a named payee each: supply, execution and
orchestration, verification where it is separate, base service, and the protocol fee. The same
cost is never counted again at each hand: a bounty a worker receives and pays on to its model
supplier is the worker's revenue and the worker's cost once each (`specs/economics/1` 4). Version
0.1 sets no rate for the protocol fee; in the pilots it is zero (P137).

## 4. Work types, accounted apart

The five work types of the economic records - inference and model supply; agent execution and
orchestration; verification; chain and public infrastructure; capability building - are accounted
on their own, each with its sub-ledger, before anything is consolidated, and each has its own
incentive pool and budget when it has one (5.2). Every figure separates four things that must not
be confused (A94, C):

| Kept apart | What it is |
| --- | --- |
| Customer payment | money from a customer the entity does not control, for an accepted delivery |
| Internal transfer | a payment between two addresses of one operator: listed and offset, neither revenue nor cost |
| Actual production cost | what the inference and execution cost, failures and retries included, with the nature of each figure (estimate, declared, billed, on chain) |
| Project subsidy | public procurement, start-up incentive or the project's own funding: never revenue, its dependence reported |

Related-party demand is reported on its own line and never as evidence of external demand.
ERC-8454's unit boundaries are the tool for an entity's boundary and attribution; ERC-8506's
supply records state what supply was promised and how it is metered.

## 5. The incentive budget

### 5.1 Two funding lines

Service remuneration comes from customers, priced in the pricing unit, and is the worker's for a
qualified delivery whatever the worker's own cost. The incentive comes from a capped budget of
FCT. They are reported apart, so that an operator sees its service profit, its start-up support
and its exposure to FCT's price separately.

### 5.2 A budget fixed before it is split

Each period's budget, per work type, is fixed before the period begins and then split by eligible
weight. New addresses or nodes do not enlarge it. What caps withhold, what rounding leaves and the
budget of a pool nobody worked in are allocated to nobody and stay in the reserve; eligibility is
never loosened to spend them. An entitlement once earned is never diluted afterwards. These are
the ledger's rules today (`genesis-mining-mvp.md` 7.4) carried to FCT (P138).

### 5.3 The shape over time

The incentive has two lines, as FPM01 asked: a start-up line that decreases on a published
schedule and dominates at the start, and a growth line whose budget for a period is set by a
published rule from the qualified, independent customer revenue of earlier periods. Related-party
revenue does not count for the growth line, so that it cannot be bought with one's own bounties.
Both lines stay within one total cap over all periods. The decrease is what gives early, qualified
contribution more: it is tied to contribution in an epoch, never to a seat bought or a date of
joining (7).

### 5.4 Who sets a budget, and from when

A budget, a cap or an eligibility rule takes effect from a later period, published before it
begins - as parameter versions do now - and never changes a period that has begun. Until a
governance of section 6.2 exists, the owner sets them as steward; the single-key steward is a
pilot's arrangement for non-redeemable points, and a contract of value has a steward that is not
one key in a file before it holds anything (`roadmap.md` 6).

### 5.5 Supply, as an identity

`S(t+1) = S(t) + M(t) - B(t)`: the supply after a period is the supply before, plus what was
issued, minus what was destroyed. Circulating supply - what is not locked, bonded, in the reserve
or unreleased - is reported apart. A burn or a buy-back comes, if ever, only after service
obligations and reserves are met, and is never a price promise.

## 6. FCT

The functions, in the order the owner adopted (A94, C).

### 6.1 First: the capped start-up incentive

FCT is allocated, per period and per work-type pool, to qualified contributions of admitted,
declared participants, under the caps per address and per operator, from the budget of 5.2. The
allocation is a share of the pool in FCT: who receives it bears its price. Three promises are
never confused - a fixed 10 FCT, FCT worth 10 of the pricing unit, and a share of a pool - and the
incentive makes only the third. An allocation is claimable after its period has closed and any
dispute window has passed; the claim follows section 1.

### 6.2 First: the boundaries of parameter and budget governance

| Governance can, within its charter | Governance cannot |
| --- | --- |
| set the budgets of later periods within the total cap | change a recorded receipt, status, total, allocation or claim |
| set caps and eligibility rules for later epochs | reduce an entitlement already earned |
| admit and withdraw admission under a published policy | decide whether an AI result is correct: that is the profile's verification and, in a dispute, the dispute procedure |
| register parameter versions for later epochs | spend escrow or restricted funds |
| declare a signature scheme broken, with a date (1.6) | raise the total cap except by the charter's own amendment |
| pause recording in an emergency, at once and on the record | give any holder a permanent multiplier or a share of revenue |

Holdings never decide whether a result is true. How weight in governance is counted is left to
version 0.2; this version fixes the boundaries (P139).

### 6.3 Second: responsibility bonds

A bond secures a duty whose breach can be proven and enforced. For each bonded role - a verifier,
an infrastructure operator under a service level, a worker on tasks above a stated value - the
role's terms say: the duty; the trigger, defined in advance; the adjudication, by the dispute
procedure on the evidence (ERC-8471); what is taken and where it goes - first to the party harmed,
then to the reserve, never burned as support for a price; and the return, at the end of the term
with no open dispute. An honest shortfall, an ordinary operating loss, a false report and
collusion are handled apart; a penalty follows a provable violation only.

### 6.4 Optional: payment

A customer and a worker may agree to settle in FCT. No service requires it: users and agents keep
buying with stable assets or ETH, and the protocol never makes FCT the only door to a service.

### 6.5 What FCT is not

Gas; a claim on the project's or the protocol's revenue; a share in Finchtech.ai; a promise of a
price or of a buy-back; the conversion of test points.

## 7. Packages, financing and protocol rewards: three things

| | What it is | What it carries |
| --- | --- | --- |
| A node package | a service sold for money: install of the node and FOGA, the customer's own identity and wallet, one model integration with its budget policy, one business workflow, monitoring, backup, one recovery drill, upgrades and support for a stated time; hardware, cloud, model usage and extra hours itemized | no FCT, and no right to any |
| Financing | an arrangement of its own, if the project ever makes one: amount, release, lock-up, rights, risks and use of proceeds in its own terms, assessed under Singapore's rules by its economic substance | nothing of the package or of the protocol's rewards |
| A protocol reward | the start-up incentive of 6.1, for qualified contribution | nothing of a package bought |

An early seat carries no FCT allocation by default, and the test points already allocated carry
no promise of conversion. If early participants are ever given something, its eligibility, budget
and terms are decided apart, tied to verifiable contribution and limited in time (P140).

## 8. Losses, and when an operator stops

A qualified delivery's remuneration under its contract is paid whatever the worker's cost, and a
real contribution gets no guarantee of its cost. Five kinds of loss are handled apart: a cost above
what the same service costs others; a temporary swing of demand, utilization or price; a payment
duty not met, by the protocol or a customer; necessary work with too little commercial revenue,
which is bought as public procurement from a funded, time-limited budget; and capability building,
from a pre-approved experiment budget. An operator's stop rules look at short-run avoidable cost,
long-run full cost and cash apart: a risk limit reached stops new orders, and existing duties are
still performed. FOGA keeps those judgments for its cell; the protocol never pays more because a
cost was reported higher.

## 9. Abuse and concentration

The loop to block is one party as customer, worker and verifier, farming the incentive on its own
turnover. What answers it: admission; declared operators with a cap per operator; related-party
demand counted apart and kept out of the growth line; independent verification with conflict
rules; caps per demander and per pair; a fixed budget; spot checks and disputes with consequences.
What does not: none of these finds a relation two parties hide. The total cap bounds what such a
party can take; it does not prove that demand is real, and version 0.1 claims no more than that.

## 10. Stress tests, with example numbers

Every number in this section is an example chosen to be read easily, and none is a parameter:
20 operators; a month as the period; 2,000 qualified deliveries a month at 1.50 a delivery in the
pricing unit; a model cost of 0.60 a delivery, retries included, and 40 a month of infrastructure
per operator; a start-up budget of 100,000 FCT a month; FCT at 0.01. An operator then makes 100
deliveries, a service profit of 150 - 60 - 40 = 50, and receives 5,000 FCT, worth 50.

| Scenario | Example | Per operator | Who bears it, and what the rules hold |
| --- | --- | --- | --- |
| Demand short | deliveries fall 60%, to 800 | 40 deliveries: service profit 60 - 24 - 40 = -4; 5,000 FCT still | the operators, in service profit; the budget does not grow; the incentive per delivery rises from 50 to 125 FCT, which makes the loop of 9 more tempting and the caps and demand quotas more important |
| Subsidy down | the start-up line halves, to 50,000 FCT | 2,500 FCT, worth 25; with short demand too, -4 + 25 = 21 | operators whose full cost is above the average stop taking new orders; the network shrinks toward its demand; nobody is made whole |
| Concentration | one operator holds 4 addresses | at most 25% of a pool per address and 50% per declared operator; undeclared, 4 x 25% could take it all | the other operators, whose shares fall: a fixed pool means concentration takes from them, not from the treasury; admission and declaration are the guard |
| FCT falls 80% | FCT at 0.002 | 5,000 FCT worth 10; service profit unchanged at 50 | whoever counted the incentive as income; an obligation priced in the pricing unit is paid from assets in that unit, never by selling FCT into its fall |
| Model cost doubles | 1.20 a delivery | service profit 150 - 120 - 40 = -10 | the worker: deliveries under quotes already given are paid as agreed, new quotes are priced again, there is no cost guarantee |
| Nodes 20 to 100, demand flat | 100 operators, 2,000 deliveries | 20 deliveries: 30 - 12 - 40 = -22; 1,000 FCT, worth 10 | the operators who joined without demand: the budget does not grow with nodes; expansion is judged on qualified delivery and independent demand |
| Verification above margin | a separate check costs 1.00, the margin is 0.90 | - | the price carries verification, or it is bought as funded public procurement for a stated time; it is never paid out of the incentive of the workers it checks |
| Three parties as one | demander, worker and verifier one party, undeclared | an incentive of 50 FCT, worth 0.50, a delivery against the loop's gas and its costs | the honest operators, as far as the caps per demander and per pair and the fixed budget let it go; the relation may stay hidden |

## 11. Parameters and who sets them

| Parameter | Proposed by | Decided by, until governance exists | Takes effect | Changes the past |
| --- | --- | --- | --- | --- |
| The total cap of the incentive | the executor, in version 0.2, from data | the owner | when the incentive contract is deployed; amended only by the charter | never |
| The budget of a period, per work type | the treasury | the owner as steward | a later period, published before it | never |
| Caps per address, operator, demander and pair | the treasury | the owner as steward | a later epoch | never |
| Eligibility: admission, declaration, minimum bounty, related parties | the treasury | the owner as steward | a later epoch | never |
| The coefficient of the growth line | the executor, from data | the owner | a later period | never |
| The protocol fee | the executor, from data | the owner | a later period; zero in pilots | never |
| A bonded role's terms | the role's operator and the treasury | the owner | for bonds posted after | never |
| The recovery delay; a scheme declared broken | the treasury | the owner, on public evidence | as published | never |

## 12. What the data must show before version 0.2

Version 0.2 sets the numbers this version leaves, from records the project already keeps: for each
work type, the full cost per qualified delivery and its spread across operators; the share of
independent and related demand; the dependence on subsidy; the cost of verification against the
margin; what operators did when a risk limit was reached; and the same from the OG nodes, round R3
and the first AI node of M6. It also needs a legal assessment of FCT's design before anything is
issued, and the ML-DSA comparison where section 1.7 depends on a scheme's cost.

## 13. The proposals of this version

| Id | Section |
| --- | --- |
| P133 | 1.1: an entitlement belongs to an address, never to a key or a scheme |
| P134 | 1.3: succession and its effects |
| P135 | 1.4: when an old authorization stops counting |
| P136 | 1.6: the timing rule, the declaration of a broken scheme, the recovery delay |
| P137 | 3.3: a customer's payment split by responsibility; no protocol fee in pilots |
| P138 | 5.2: a budget fixed before it is split, remainders kept, entitlements never diluted |
| P139 | 6.2: what governance can and cannot do |
| P140 | 7: packages, financing and protocol rewards apart; no FCT with a seat |
| P141 | 10: the stress tests of version 0.2 run on its numbers, with these scenarios at least |
