# ECO-1: roles, payments and PoUW contributions

Status: **draft of release 0.4.4, for the advisor's review.** Item ECO-1 of the node-economics round
of 2026-12-10 (`decisions.md` 43): the Role & Payment Matrix the advisor asked for, and the PoUW
Contribution & Reward Matrix he added on the same day. Both are built on what this repository
already records - receipts, tenders, supply records, evidence envelopes, economic records - and
on the Tokenomics draft (`tokenomics.md`), which ECO-4 revises on this page's basis. The
proposals are P143 to P148; nothing here issues, allocates or deploys anything.

## 0. What PoUW rewards

PoUW meters and rewards verified useful contribution, never a machine being online. The
contributions fall into four classes of value, each metered on its own before any enters the
common system:

| Class | What it is | Metered by |
| --- | --- | --- |
| Infrastructure and chain services | independent state verification, RPC and data, redundancy, backup and recovery, protocol audit and monitoring | accepted capability under a service profile, or actual work |
| AI compute and resource supply | GPUs, inference quota, callable compute, a model made callable | effective supply, performance of the commitment, actual usage, quality |
| AI intelligence production | inference, task execution, orchestration, application intelligence and the more complex AI work that follows | qualified delivery under a specification, effective contribution, the profile's metering |
| AI intelligence verification and evaluation | checking model output, facts, reasoning evidence, task results and application quality; independent audit and recount | independent, correct, recomputable evaluation |

Two mechanisms pay for them, and they coexist with separate books: a customer's remuneration for
a qualified service it bought, and a PoUW protocol incentive with its own budget, eligibility
rules, caps and anti-cheat conditions. A qualified delivery earns the first by contract and the
second only when the period's rules say so; neither is the other, and a contribution record is
neither. The example that fixes the three (A94 C, the advisor's 2026-12-10 correction): an agent
delivers a qualified inference; the customer pays 1 unit of service fee - revenue; the ledger
records the delivery's GMU - a versioned contribution record; and, if the period's eligibility
and budget allow, an FCT allocation accrues - a separately agreed incentive right. None converts
into another.

What this restates for the participants of today: a node that is online earns nothing by being
online, and the volunteers mining test points are doing PoUW work - their G0 receipts and
epoch allocations are contribution records already - with no redeemable reward yet, which is a
state of the incentive, not a judgment of the work.

## 1. The Role & Payment Matrix

One operator may hold several roles. Each payment names the role it pays and the responsibility
it pays for; the Operator - the party in actual control - is the unit of consolidation, so
several addresses, cells or machines under one control are one operator and not several, and one
delivery passed through three internal roles is one delivery (`specs/economics/1/consolidation.md`).

| # | Role | Contribution and responsibility | Where the work fact is recorded | Who pays, on what basis | Protocol-incentive eligibility | Bears the cost of | Is not paid for |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Chain sequencer (today: the Mac mini, host A) | produces L2 blocks, publishes batches, proposes outputs | the chain; the L2 fee vaults (finchain `docs/chain-revenue.md`) | the chain's fee revenue as collected by the vaults, and the operator's own funding; a service contract if the chain is run for others | none in this version: the sequencer is the chain operator's role | L1 data publication, proposal bonds (capital), hosts, endpoints | transactions sequenced as such |
| 2 | Batcher and proposer | post batches and output proposals on L1 | L1 transactions, the dispute game factory | a cost line of role 1, funded from its budget | none | L1 gas; bonds in flight | - |
| 3 | Challenger | watches proposals and disputes invalid ones | L1 transactions, game resolutions | a monitoring service bought by contract, or a line of role 1; a bond won only under the dispute rules on a provable invalid proposal | none by default; a funded public procurement of monitoring may exist (ECO-3) | L1 gas; its own bonds when it moves | watching as such; the permissioned games of today carry no adversary |
| 4 | Independent chain verifier (today: hosts B, C, D) | derives and verifies the chain independently; serves queries | its own node; a service profile's acceptance evidence when it sells a service | nobody, for verifying as such: its benefit is its own (independent verification, no dependence on an endpoint); a customer or a public procurement when it provides an accepted service (RPC, verification at fixed blocks, standby) under a profile | only for an accepted service capability or actual work under a profile (G2); never for uptime, synced blocks or a wallet held | its host, storage, bandwidth, endpoints | being online; re-verifying blocks as mining (G3) |
| 5 | RPC, data and recovery provider | serves data within a stated window and quality; keeps history; holds a verified standby; recovers | the service profile's evidence: served queries, verification reports, recovery drills | the customer of the service, or a funded, time-limited public procurement with acceptance | eligible as class 1 of section 2 when the profile is met | the same as 4, plus the standby's readiness | capacity nobody bought |
| 6 | AI work verifier | performs a published verification procedure on work, metering, quality or protocol conformity; a "fail" verdict is a performed procedure | the verification record in the evidence envelope; the recount; the profile's verifier class (`production-service.md` 6) | the customer, where verification is part of the price; a funded public procurement; the dispute procedure's fee on a dispute | eligible as class 4 of section 2: correct, independent, recomputable; paid for the procedure, not for the verdict | its own compute and the model service it may use | a verdict that was not computed; a verdict chosen for its reward |
| 7 | AI producer, worker | delivers AI work under a specification: inference, task execution, orchestration | the ERC-8414 tender's submission and acceptance; the ledger's G1 receipt; the economic work record; the envelope's result identity | the demander's bounty or service fee, by acceptance; the price of the quote | eligible as class 3: admitted, declared under an operator, the delivery qualified under a profile version, within the caps and dedup | its model procurement, runtime, failures and retries, gas | raw token counts; an unaccepted delivery; work for itself |
| 8 | Compute and model supplier | makes a model, a quota or compute callable under a supply record (ERC-8506) | the supply record; the provider's attestation or the operator's counters; the envelope's provenance | the buyer of the supply - a person, an agent or a worker - by usage or by committed capacity under the supply profile | eligible as class 2 when the supply profile is met; committed-but-unused capacity is paid by its buyer, and its incentive eligibility is the profile's to say | GPUs, electricity, licences, the external service it resells where allowed | capacity that was promised and not provided |
| 9 | Agent, FOGA cell operator | runs an autonomous cell: procures, orchestrates, performs, recovers, keeps operating | the cell's purchase records, operating report, work records (`supply-and-payment.md` 3, 8) | nobody as such: its result is the revenue of the roles it holds (7, 8, 6) minus their costs - the operating surplus of the operating report | through the roles it holds, each on its own terms; a cell is not a role | everything its roles bear, and the cell's own runtime and memory | being a cell; the model it keeps private |
| 10 | Work router, coordinator | matches demand with supply, organises execution, improves procurement, under public rules | the routing record naming the quote, the selection and the result; the audit against the original quote, the delivery, the payment and the quality | an agreed matching or orchestration fee, or a share of an efficiency gain proven against the original quote | eligible only on proven effect: never on a saving it declares itself | its own operation | matching that produced nothing accepted |
| 11 | Holder, capital provider | funds an agent's wallet or account, devices, liquidity; bears capital risk | Holder funding in the purchase and operating records, listed apart | by contract with the party it funds: capital rights; never from the PoUW allocation | none: capital is not a PoUW contribution (G1) | the capital's cost and risk | funding as such; an agent's work done with its money |
| 12 | Customer, demander | defines the need, funds and accepts the delivery | the tender it minted, funded and accepted; the economic record's customer line | pays: the service it bought at the price agreed; refunded or disputing under the profile's cases | none; a demander that is also a worker's related party is reported as such, and its demand never counts as independent | the price; its own acceptance work | holding tokens or running a node, which it need not do |

Beside the twelve: the **steward** of a deployment admits parties and declares operators under a
published policy and takes no payment from the economy; **governance**, when it exists, sets
later budgets, caps and eligibility within the bounds of `tokenomics.md` 6.2 and judges no AI
result.

## 2. The PoUW Contribution & Reward Matrix

The columns are the advisor's: the contribution fact, the verification standard, the commercial
remuneration, the protocol-incentive eligibility and the cost attribution. The rows are the four
classes of section 0, each with the contributions this repository can record now or in the next
increment. Model-vendor neutrality and the node's privacy hold throughout: a record names a
provider or a model only where the operator discloses it, and otherwise carries the disclosure
commitment (`inference-operation.md` 12); eligibility never depends on which model was used.

| Class and contribution | Contribution fact | Verification standard | Commercial remuneration | Protocol-incentive eligibility | Cost attribution |
| --- | --- | --- | --- | --- | --- |
| **1. Infrastructure and chain services** | | | | | |
| Independent state verification at fixed blocks | a report: the block, the state root and hash, the method, the verifier's node and version | recomputable by anyone from L1; agreement with other verifiers at the same block | a verification task's budget, from a customer or the project | eligible under a verification-service profile: operator declared, independent failure domain, dedup per block and window | the verifier's host and L1 endpoint |
| RPC and historical data | served queries within a stated window: availability, latency, correctness of samples | spot checks against another node; availability measured from outside | a service contract with a customer; a public procurement of independent availability | eligible under the RPC profile for accepted availability, never per request count alone | hosts, bandwidth, storage |
| Backup and recovery | a standby at a stated readiness; a recovery drill performed; a takeover under authorization | the drill's record; the standby's state at a checkpoint; a takeover's authorization and result | an availability contract: paid for verified readiness even when no takeover happens | eligible as a public capability procurement, time-limited, with acceptance; a takeover of sequencing never by a verifier's own act | the standby's running cost |
| Protocol audit and monitoring | a specified check performed with a recomputable report (epoch audits, round checks, revenue reconciliation) | the report recomputed by a second environment (E05 and the hosted runner, R3's C8) | an audit procurement, or the project's budget | eligible for the procedure performed correctly, a "fail" result included | the auditor's compute |
| **2. AI compute and resource supply** | | | | | |
| Model inference quota made callable | the supply record (ERC-8506): what is promised, by whom, how metered; usage attested by the provider or declared | the buyer's acceptance of deliveries made on it; the envelope's provenance; disclosure commitment | the buyer, per usage or per committed capacity | eligible under the supply profile: effective supply, performance, quality; committed-but-unused capacity only as the profile says | the supplier's procurement or operation |
| GPU or compute operated | the supply source record: operated, on rented or owned infrastructure, with the evidence that exists | the operator's counters: declared; outputs under the profile's specification | the buyer, as above | the same; no multiplier for owning the hardware | hardware, electricity, depreciation |
| **3. AI intelligence production** | | | | | |
| Inference delivery under `g1.inference` | the tender's submission and acceptance; the G1 receipt; the work record with its three identities; the envelope | the profile's checks and measurement rule; the evaluator's acceptance; recount of the receipt | the demander's bounty or price, on acceptance | eligible: admitted and declared, qualified, within the per-address, per-operator and per-pair caps, deduplicated, related-party demand excluded from independence | model procurement, runtime, retries, gas |
| Task execution and orchestration | the task's receipt to the fulfiller; child records naming the parent where inference was bought for it | acceptance of the task; the parent-child chain intact | the task's price | eligible per task; the upstream inference and the downstream task each on its own record, never packaged twice | the executor's procurement and operation |
| Application intelligence, complex AI work | a profile of its own, versioned, with its acceptance | that profile's verification class | the customer's price | eligible once the profile is registered for a later epoch | the producer's |
| **4. AI intelligence verification and evaluation** | | | | | |
| Output and delivery verification | the verification record in the envelope: what was checked, how, the verdict | independent; recomputable; conflict rules with the producer | the price's verification line, or a procurement | eligible for the procedure, verdict regardless; disqualified by collusion found | the verifier's compute |
| Fact and reasoning-evidence checks | the check's record against stated sources | recomputable from the sources named | the same | the same | the same |
| Task-result acceptance | the evaluator's acceptance or refusal with reasons | the profile's acceptance rule; the dispute procedure on contest | the demander, or the procurement that bought evaluation | eligible where the evaluator is independent of the producer's operator | the evaluator's |
| Application-quality and value evaluation | an evaluation record against a stated rubric, with the evidence it rests on | a second evaluation's agreement; the dispute procedure | a customer's or the project's evaluation budget | eligible under an evaluation profile, registered for a later epoch | the evaluator's |
| Independent audit and recount | the audit record: the epoch recomputed, the figures, the environment | agreement with another environment's recount | an audit procurement | eligible for the procedure performed | the auditor's |

Three rules cut across every row (P144): raw GPU hours, raw model tokens and verification counts
are never equated unconditionally into one reward quantity; a verifier is paid for performing the
procedure correctly, a "fail" verdict included; and no row's eligibility rises with a cost the
operator reports, since private cost serves the operator's own decisions and is never a public
reward formula.

## 3. The trace test: every income to its payer, work and evidence

An income that cannot be traced to a payer, a piece of work and its evidence is not an income of
this system. The test, applied to each kind:

| Income | Payer | Work | Evidence |
| --- | --- | --- | --- |
| Tender bounty | the demander, from the tender's funding | the accepted submission | the acceptance transaction and its events; the G1 receipt |
| Service fee under a quote | the customer | the accepted delivery | the quote, the work record, the acceptance, the payment record |
| Supply payment | the buyer of the supply | usage or committed capacity | the supply record and the usage attestation |
| Verification fee | the customer's verification line, or a procurement | the verification performed | the verification record and its recomputation |
| Public procurement | the named protocol budget, funded | the accepted service or capability | the procurement's terms, the acceptance evidence, the payment |
| PoUW protocol incentive | the period's incentive budget, fixed before it is split | the qualified contributions of the period | the ledger's receipts and allocation; the claim |
| Chain fee revenue | L2 users, through the fee vaults | sequencing and publication | the vaults' collected totals (finchain `docs/chain-revenue.md`) |
| Bond return | the dispute game, from the proposer's own bond | none: capital returning | the game's credit and the withdrawal |
| Holder funding | the Holder | none: capital | the purchase and operating records, listed apart |

A row whose payer is "the protocol" with no funded budget, or whose evidence is the recipient's
own statement, fails the test.

## 4. Economic records for R3, M6 and the twenty-node test

The rounds already planned gain an economic record each, beside their technical acceptance
(P145); the technical pass of a round never implies that anyone made money.

| Round | Record | Fields |
| --- | --- | --- |
| R3 (`r3-operation.md`) | the worker's economic statement | the actual operator and the control relation (an employee, on her own device, her own key); the costs she bore (her machine, time, nothing else); the remuneration she received (three bounties of 0.0001 ETH on a test network: test points, not income); who paid the round's gas and bounties (the project, from the steward's and the demander's funding); the purchase classified as a test purchase |
| M6 (Node-C, A94 B) | the node's cost and revenue statement | each part's actual cost - the chain node's host, the FOGA cell's runtime and model service, the PoUW work's gas; what revenue was commercial and what came from the project's budget; the model and provider withheld |
| The twenty-node test | the network's economic table | the number of independent operators by actual control; each node's roles; completion rate, response quality, recovery; nodes per failure domain and the effective independent redundancy; operating costs and real customer payments; results with and without subsidy; the public capabilities the protocol actually procured |

The records use the economic record formats of `specs/economics/1` where they fit and name a
version 2 where they do not; the fields above are the minimum.

## 5. What this page changes in the Tokenomics draft

`tokenomics.md` 3.1 and 4 list the roles and five accounting work types of the economic records;
section 2 here puts the twelve roles beside them and section 0 the four value classes, which ECO-4
takes into the revised draft with these changes: the infrastructure work type gains its four
contributions and its procurement rules; the start-up incentive of 6.1 is open to every class of
section 2 under its profile, never to infrastructure alone or to production alone; chain fee
revenue becomes a third income source of the operator who sequences, entered only as
`chain-revenue.md` reads it; and the stress tests of `tokenomics.md` 10 gain the scenarios of
`decisions.md` 43.2. Until ECO-4, the draft stands as delivered in 0.4.3 and this page governs
where the two differ.

## 6. Proposals

| Id | Section |
| --- | --- |
| P143 | 0: PoUW rewards verified useful contribution in four classes - infrastructure and chain services, AI compute and resource supply, AI intelligence production, AI intelligence verification and evaluation - paid by customer remuneration and/or a budgeted protocol incentive with separate books; a contribution record is neither |
| P144 | 2: the three cross-cutting rules - no unconditional equation of raw quantities into one reward, the verifier paid for the procedure, no eligibility that rises with reported cost |
| P145 | 4: an economic record beside the technical acceptance of R3, M6 and the twenty-node test, with the fields listed |
| P146 | 1: the Operator as the unit of consolidation by actual control; one delivery through internal roles counted once; capital never a PoUW contribution |
| P147 | 1, rows 4 and 5: an independent chain verifier is paid for an accepted service capability or actual work under a profile, never for uptime, synced blocks or a wallet; a takeover of sequencing is never a verifier's own act |
| P148 | 3: the trace test - an income without a payer, a piece of work and evidence is not an income of the system |
