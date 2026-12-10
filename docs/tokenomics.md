# Finchain PoUW Tokenomics, version 0.1, revision 2

Status: **draft, revision 2 of release 0.4.7 (ECO-4), for the advisor's review.** Revision 1
(release 0.4.6) took in the node-economics round of 2026-12-10 - what PoUW rewards in four
classes of value, the six principles, the twelve roles of `role-payment-matrix.md`, the three
ledgers, public procurement with the infrastructure profile of `infrastructure-services.md`, the
chain's own revenue as ECO-2 measured it and five more stress scenarios (`decisions.md` 43).
Revision 2 takes in the advisor's review of 2026-12-11, which passed its direction in principle
(`decisions.md` 44): public procurement in three views (4.2), the route of three stages and five
segments against the contributions, the procurement and the costs (4.3), and what version 0.2
must still simulate (10). Section 14 lists every change and section 15 every parameter left open.
Its frame is the owner's: on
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

Numbers appear in section 10 only, each marked as an example, and in section 3.4, which gives
the chain's revenue as measured. The examples show who bears a cost when demand falls, a subsidy
declines or contribution concentrates; none is a parameter. FCT is a working name.

### 0.1 What PoUW rewards

PoUW meters and rewards verified useful contribution, never a machine being online, in four
classes of value (`role-payment-matrix.md` 0, P143): infrastructure and chain services; AI compute
and resource supply; AI intelligence production; and AI intelligence verification and evaluation.
AI intelligence production and verification are PoUW's main body; infrastructure is one class
among the four, never a reward system of its own. Two mechanisms pay for a contribution and
coexist with separate books: a customer's remuneration for a qualified service it bought, and a
protocol incentive with its own budget, eligibility, caps and anti-cheat conditions. A qualified
delivery earns the first by contract and the second only when the period's rules say so; a
contribution record is neither. A participant of today mining test points is doing PoUW work: its
receipts are contribution records already, and no redeemable reward exists yet.

### 0.2 Six principles

The advisor's six principles of 2026-12-10 (`decisions.md` 43.1), adopted by the owner with the
four classes of value of 0.1 on 2026-12-11 as design principles - not an approval of any FCT
issuance (A95):

| | Principle |
| --- | --- |
| G1 | capital, infrastructure and useful-work contributions are kept apart: none is the other |
| G2 | no node earns FCT for being online, synced or holding a wallet |
| G3 | chain verification and AI-work verification are different work types; verifying the same block again is not mining |
| G4 | one PoUW economy, no mandated way of production: an own model, a remote service and an own GPU are all compatible, and a model's identity is private by default |
| G5 | the protocol incentive is a budgeted allocation, not all of anyone's income |
| G6 | PoUW changes neither Finchain's sequencing nor its finality |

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
The full matrix of twelve roles - sequencer, batcher and proposer, challenger, independent chain
verifier, RPC, data and recovery provider, AI work verifier, AI producer, compute and model
supplier, agent cell operator, work router, Holder, customer - with where each work fact is
recorded, who pays on what basis and what is never paid for, is `role-payment-matrix.md` 1; this
table summarises it by who pays. The chain operator who sequences is paid by the chain's fee
revenue as section 3.4 measures it, and otherwise by its own funding; a work router by an agreed
fee or a gain proven against the original quote, never one it declares itself.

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

### 3.4 The chain's own revenue, as measured

ECO-2 read Finchain mainnet's fee vaults and its operating roles on 2026-12-10, 21.5 days after
its genesis (finchain `docs/chain-revenue.md` 7, `decisions.md` 43.4): the four vaults had
collected 0.0000387 ETH, none withdrawable; the batcher, the proposer and the challenger had spent
0.3709 ETH on L1. The chain's fee revenue was about 0.0104 percent of its L1 operating spend, before
any host, power, upkeep or inference cost. It is not zero; it does not support operations. So the
chain's fee revenue is no source of an operating budget or of the incentive at this stage, and the
chain runs on the owner's capital (P152). Whether that changes is a question of real demand: the
fee parameters, the batch cadence and the vaults' terms stay as they are until the data of real
use says otherwise, and the next reading takes the difference of two records over a whole window
of the present cadence, never the averages of the first weeks.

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
| Public procurement | a payment from a named, funded protocol budget for an accepted service: the provider's service revenue, the treasury's expense, and no external demand in the network's consolidated view (4.2) |
| Project subsidy | the start-up incentive or the project's own funding of an operation: never revenue, its dependence reported |

Related-party demand is reported on its own line and never as evidence of external demand.
ERC-8454's unit boundaries are the tool for an entity's boundary and attribution; ERC-8506's
supply records state what supply was promised and how it is metered.

The four classes of value of 0.1 meet the five accounting work types this way:

| Class of value | Accounting work type |
| --- | --- |
| Infrastructure and chain services | chain and public infrastructure |
| AI compute and resource supply | inference and model supply |
| AI intelligence production | inference and model supply; agent execution and orchestration |
| AI intelligence verification and evaluation | verification |
| (capability building, which is no class of value until it delivers) | capability building |

### 4.1 Three ledgers, and the rules between them

The service ledger holds customer revenue, procurement, refunds, operating costs, receivables,
payables and cash; the contribution ledger holds the identity of the work, its specification, the
verification result, the recognized contribution and its GMU; the reward ledger holds the
incentive budget, eligibility, allocations, claims and what is owed and not yet paid. Five rules
hold between them (P153):

| Rule | What it prevents |
| --- | --- |
| A qualified contribution does not by itself earn a protocol incentive: it earns the customer's payment by contract, and the incentive only under the period's eligibility and budget | the contribution ledger read as a claim on the reward ledger |
| A public capability - an independent endpoint, a standby, a verification service - may be bought per verified window, not per transaction (`infrastructure-services.md`) | readiness that is never used going unpaid, or paid per request inflated for it |
| A higher cost earns no higher reward: an operator that delivers the same service at a greater cost bears the difference | rewards that rise with a cost the operator reports |
| A purchase between related parties is listed apart from independent demand and is never a basis for more incentive | the loop of section 9 |
| A contribution's metering, a service's market price, an incentive allocation and an asset's exchange price are recorded apart | one figure standing for four relations (section 2) |

### 4.2 Public procurement, in three views

A payment under public procurement is one flow that three readers see differently, and each view
is reported on its own (P161, amending the reading of P153):

| View | What the payment is | Reported as |
| --- | --- | --- |
| The provider, an operator independent of the purchaser that delivered an accepted service | service revenue, earned by contract against acceptance | revenue from public procurement, on its own line beside customer revenue, with the share of the provider's revenue it makes - its dependence on procurement |
| The treasury | an expense of a named, funded budget | procurement expense per budget and per capability bought, against what was accepted |
| The network, consolidated | a transfer of the project's own funds to a provider | neither external customer demand nor income the network earned: eliminated from external revenue and listed as project-funded activity |

No view stands in for another. Summing what providers earned from procurement does not show what
the ecosystem earns from its customers, and the treasury's expense does not mean the provider
earned nothing. A payment to a provider under the purchaser's own operator is an internal transfer
in every view, and such a provider is not eligible under an order that excludes it
(`infrastructure-services.md` 3). The economic records already keep project procurement apart from
customer revenue, the Holder's capital and start-up subsidies, never netted
(`specs/economics/1/consolidation.md`).

### 4.3 The route: three stages and five segments

The economic route of A41 - Stage 1 in three segments, then Expansion and Maturity - against the
contributions that carry each segment, who procures the supply, where the costs come from and
which income lines are at work (P162). The forms coexist: an earlier form stays usable when a
later one appears, one deployment can hold several at once, and no segment has a date, an adoption
share, a revenue threshold or a mandatory move to hardware. A segment describes how funding,
procurement and supply work; it is not a gate and not reached by finishing an engineering round.

| Segment | Contributions that carry it | Who procures the supply | Where the costs come from | Income lines at work | What the records must show |
| --- | --- | --- | --- | --- | --- |
| 1A, Stage 1 early: Startup - people buy model service | AI intelligence production on external models; its verification and recount; infrastructure from the project's own nodes | a person - the operator or a Holder - buys model service with fiat and renews it by hand | the person's model bills, hosts and power; the chain's L1 cost on the owner's capital (3.4) | test points, which redeem nothing; customer payments few and often related; public procurement only for a necessary capability | each cost with its nature (billed, declared); related demand on its own line; the receipts as contribution records |
| 1B, Stage 1 middle: Development - agents procure | production and its verification, now with the agent's own procurement; routing begins | the agent, within a budget a Holder delegates to its wallet or a funded payment account | the agent's purchases, recorded as it makes them; gas; the Holder's funding is capital, never revenue | customer payments for accepted deliveries; public procurement; the start-up incentive once it exists | the purchase records; the Holder's funding apart; who authorizes and renews purchases (payment autonomy) |
| 1C, Stage 1 late: Pre-expansion - own GPUs begin | AI compute and resource supply appears as its own class beside production; verification of supply | as 1B; a small group of suppliers sells capacity of its own GPUs and models, most supply still external | for the GPU suppliers, hardware with its depreciation, power and upkeep; for the rest, external model service | buyers of capacity pay per usage or for committed capacity; the incentive under the supply profile | the supply records: what was promised and how it is metered, committed against delivered capacity, hardware cost with its depreciation |
| Stage 2: Expansion | all four classes at scale; verification and evaluation grow with the work's complexity; infrastructure bought as a public capability where commercial revenue is short | mixed: agents, work routers and suppliers, own GPUs scaling beside external services under one standard | mixed; the cost of verification against the margin becomes a line to watch | customer revenue the main line; public procurement for public capabilities; the growth line set from independent revenue | independent against related demand; verification cost; each operator's result with and without subsidy |
| Stage 3: Maturity | more complex intelligence production, application value and its evaluation; infrastructure largely commercial | cells, procuring, routing, budgeting, renewing and reconciling within explicit authority | the cells' own operating economy | customer revenue dominant; the start-up line ended and the incentive a bounded supplement; procurement only for public goods | each cell's operating surplus; its authority and limits; how a replica's costs and revenue are kept apart |

## 5. The incentive budget

### 5.1 Two funding lines

Service remuneration comes from customers, priced in the pricing unit, and is the worker's for a
qualified delivery whatever the worker's own cost. Public procurement comes from a named, funded
budget for a stated time and buys necessary work with too little commercial revenue - an
independent capability, a verification service, a standby. The incentive comes from a capped
budget of FCT. The three are reported apart, so that an operator sees its service profit, what it
was paid as a public supplier, its start-up support and its exposure to FCT's price separately.
The chain's fee revenue is not among them at this stage (3.4).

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
declared participants, under the caps per address and per operator, from the budget of 5.2. Every
class of value of 0.1 is eligible under its profile, and none merely by existing: an endpoint
earns as an accepted capability under an order, a verifier for a correct check, a producer for a
qualified delivery, a supplier for supply performed (P154). The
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
collusion are handled apart; a penalty follows a provable violation only. Bonds are for such
roles only, and not a stake every participant must put up: nobody buys or stakes FCT to run a
node, to verify the chain for itself or to join.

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
| Public RPC revenue short | an independent endpoint costs 40 a month; customers pay 10 | - | the provider, unless the endpoint is bought as a public capability under an order for a stated time; it is then paid for accepted availability, from that budget alone |
| Host A down, the standby started | the sequencer's host fails for a day; an authorized standby takes over | the standby's availability contract pays its readiness whether or not it takes over | the chain operator, for the authorization and the switch-over; the standby is never paid more for having taken over by its own act, which voids its acceptance (P151) |
| Nodes trading orders to fake demand | ten operators place orders with one another at the minimum bounty | each pays a bounty and gas to collect a share of a pool its own trades enlarge only if they count as independent | the honest operators, as far as declaration, the caps per pair and the exclusion of related demand from the growth line hold; undeclared trading among strangers is the residue no rule finds |
| Gas revenue below the L1 cost | measured, not an example: 0.0000387 ETH of fee revenue against 0.3709 ETH of L1 spend in 21.5 days (3.4) | - | the chain operator's capital; no budget is written against the chain's fees, and no node is promised a share of them |
| After the subsidy ends | the start-up line reaches zero; customers pay 1.50 a delivery, costs as above | the operators whose service profit is positive keep working: with demand at 2,000 a month among 20 operators, 100 deliveries and a service profit of 50 each, all of them | everyone whose margin was the subsidy; the network's size after the subsidy is what its customers pay for, which is what the subsidy was to find out |

Every scenario reports, for the operators and for the treasury, the operating profit, the cash
burned, the funding gap, the dependence on subsidy and whether the budget is sustainable, and none
presumes that most operators profit. This section is scenarios with example numbers, one at a
time. The full numerical simulation - cash flow per operator and for the treasury period by
period, the funding gap and the budget's sustainability with the scenarios combined, on the
numbers of section 12 - is version 0.2's work, and not done here.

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
| P152 | 3.4: the chain's fee revenue is no source of an operating budget or of the incentive at this stage; it is entered as measured, beside its cost |
| P153 | 4.1: the three ledgers and the five rules between them |
| P154 | 6.1: every class of value is eligible for the incentive under its profile, none merely by existing |
| P155 | 10: the stress tests of version 0.2 include the five scenarios added in revision 1, and report profit, cash, funding gap, subsidy dependence and budget sustainability |
| P161 | 4.2: a public procurement payment is the provider's service revenue, the treasury's expense and no external demand in the network's consolidated view, each reported on its own |
| P162 | 4.3: the route of three stages and five segments against the contributions, the procurement, the costs and the income lines |

## 14. What revisions 1 and 2 changed

| Where | Change | From |
| --- | --- | --- |
| Status, 0 | revision 1; section 3.4's measured figures named beside the examples | ECO-4 |
| 0.1 (new) | what PoUW rewards: four classes of value, two mechanisms, the main body named | `role-payment-matrix.md` 0; the correction of 2026-12-10 |
| 0.2 (new) | the six principles G1 to G6, as the advisor's recommendation | `decisions.md` 43.1 |
| 3.1 | the twelve roles referred to, the chain operator and the work router placed | `role-payment-matrix.md` 1 |
| 3.4 (new) | the chain's own revenue as measured, and its boundary | ECO-2, `decisions.md` 43.4 and 43.6 |
| 4 | the four classes mapped to the five work types | ECO-1 |
| 4.1 (new) | the three ledgers and the rules between them | the advisor's recommendation of 2026-12-10 |
| 5.1 | three income lines - customer, public procurement, incentive - and the chain's fees not among them | ECO-1, ECO-2, ECO-3 |
| 6.1 | every class of value eligible under its profile, none by existing | P143, P147 |
| 6.3 | bonds for duty-bearing roles only; no universal staking | the advisor's recommendation of 2026-12-10 |
| 10 | five scenarios added and what every scenario reports | the advisor's list of ten |
| 13 | P152 to P155 | this revision |
| Status | revision 2 | the advisor's review of 2026-12-11 |
| 0.2 | G1 to G6, with the four classes of 0.1, adopted by the owner as design principles | A95 |
| 4 | public procurement on a line of its own; project subsidy narrowed to the start-up incentive and the project's own funding | the advisor's review of 2026-12-11 |
| 4.2 (new) | public procurement in three views | the same; P161 |
| 4.3 (new) | the route of three stages and five segments against contributions, procurement, costs and income lines | the same; P162 |
| 10 | the full numerical simulation named as version 0.2's work | the same |
| 13 | P161, P162 | revision 2 |

## 15. Parameters and questions left open

| Open | Who decides | What it waits for |
| --- | --- | --- |
| The total cap of the incentive, the budget per period and per class, the decreasing schedule, the growth line's coefficient | the owner, on the executor's proposal in version 0.2 | the data of section 12 |
| The caps per address, operator, demander and pair under FCT | the owner as steward | the same, and the concentration seen in the twenty-node test |
| The protocol fee | the owner | real customer revenue; zero in pilots |
| The first infrastructure order: which service, which budget, which window | the owner | a public capability worth buying, and the advisor's acceptance of the profile's version 2 (`infrastructure-services.md` 6) |
| The bonded roles and their terms | the owner | a duty whose breach can be proven, and the dispute procedure that judges it |
| Weight in governance | the owner | version 0.2 (6.2) |
| Finchain's fee parameters and batch cadence | the owner | kept as they are; real demand data first (3.4) |
| The fee vaults' minimum withdrawal of 10 ETH | the owner | a separate study of the vaults' version, 1.6.1, and who can change it; no upgrade for amounts this small |
| The signature schemes a contract of value accepts | the owner | the ML-DSA comparison on 85422 and the security review (1.7) |
| Any right for early participants | the owner | its own decision on eligibility, budget and terms (7); none by default |
| A legal assessment of FCT's design | the owner | before anything is issued |
