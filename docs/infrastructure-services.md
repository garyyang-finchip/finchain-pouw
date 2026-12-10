# ECO-3: infrastructure services as purchasable PoUW work

Status: **profile version 1, built and tested off chain in release 0.4.6, for the advisor's
review.** Item ECO-3 of the node-economics round (`decisions.md` 43): the minimal specification of
the infrastructure services PoUW can buy - RPC and historical data, independent state
verification at fixed blocks, a standby with recovery drills, and protocol audit - with their
acceptance, the anti-cheat rules and the split of a fixed budget. It is the first of the four
classes of `role-payment-matrix.md` 0 made concrete; the other three classes, AI compute supply,
AI intelligence production and AI intelligence verification, are PoUW's main body and keep their
own profiles (`production-service.md`). No contract is deployed, no fund held, nothing issued: an
order and its evidence are records, and the acceptance is a computation over them.

## 1. What is bought, and what never is

An order buys a service for a window: a stated capability, judged against stated terms by a
purchaser who keeps a reference of its own. It never buys a node being online, a synced head, a
wallet held or a number of requests served as such. A chain verifier that runs for its own
benefit - verifying the chain for itself, depending on no endpoint - is paid by nobody for that,
and loses nothing by it; it earns when it provides an accepted service under an order (P147).

| Service | What the provider commits to | The purchaser's reference | Accepted when | Unit |
| --- | --- | --- | --- | --- |
| `rpc` | an endpoint answering within the window | block hashes at sampled heights; its own probers | the probers' probes show availability, correctness and p95 latency within the terms | one per accepted provider |
| `state-verification` | a check of the claims at the order's blocks | the claimed roots, and its own recomputation of the true ones | for each block, the provider's computed root equals the recomputation and its verdict on the claim is the true one | one per block checked correctly |
| `standby` | readiness to take over a service, and recovery drills | its own probers' checkpoints and drill timings | ready at the share of checkpoints the terms ask, with the drills within the recovery bound, and no takeover without authorization | one per accepted provider |
| `audit` | a recomputable audit of a named subject (an epoch, a revenue reconciliation) | its own recomputation's figures, by hash | the provider's figures agree with the recomputation, within the window | one per accepted provider |

The standby is paid for verified readiness even if it never takes over - the value it sells is
the capability, proved by checkpoints and drills. It never takes over by its own act: a takeover
in its evidence without an authorization is a violation that voids its acceptance. For the
sequencer of Finchain this is study only: a sequencer standby needs the authorization and the
switch-over accepted in M5 first (`decisions.md` 43.1).

## 2. The records

`specs/infra/1/service-order.schema.json` is the order: its service, the purchaser (a customer, or
public procurement with its operator and budget reference), the window, the budget fixed before
anyone delivers, the cap per operator, the eligibility rules (admission required, one provider
per failure domain, the purchaser's own operator excluded), the probers whose observations count,
the terms of the service and the purchaser's reference. `specs/infra/1/evidence.schema.json` is
one provider's evidence: the provider as declared - address, operator, admission, failure domain -
and its observations: probes, checkpoints and drills by the probers, reports and audits by the
provider, a takeover with its authorization. Both are validated against their schemas before
anything is judged, and an invalid one is refused.

## 3. The acceptance

`client/lib/infra/acceptance.js` `accept(order, evidences)` judges each provider, applies the
eligibility rules, consolidates and splits the budget:

1. **Judging.** Only observations inside the window count. Probes, checkpoints and drills count
   only when an order's prober made them: a provider's measurement of itself is listed and
   ignored. Each service's rule of section 1 gives the provider's units and every reason.
2. **Eligibility.** A provider not admitted, a provider under the purchaser's own operator when
   the order is public procurement, and evidence for another order are not eligible; they are
   listed with the reason.
3. **Consolidation.** One operator is one participant (P146): its addresses on one failure domain
   count once. When the order asks one provider per failure domain, two operators on one host count
   once too - the provider with most units, then the lowest address. Services that share a host,
   a region and a network fail together, and the order buys independence, not copies.
4. **The split.** The budget is split by accepted units among operators, each share capped at the
   order's share per operator; what caps and rounding withhold is kept and never redistributed.
   More providers make each share smaller and never make the budget larger.

The result names every provider with its units, whether it was counted and why, the amounts per
operator, what was paid and what was kept. A verifier who correctly finds a claim wrong is paid
like one who correctly finds it right (P144); one who echoes a wrong claim is not.

## 4. What the tests show

`test/infra.test.js`, rows L107 to L111 of `ledger-v2.md`, simulates each service and each cheat:

| Row | Scenario | Result |
| --- | --- | --- |
| L107 | five RPC providers: one good; one 95 percent available; one with three wrong answers; one that measured itself; one merely online with no service evidence | one accepted, taking half the budget at the cap; half kept |
| L108 | two verifiers of three blocks, the third block's claim wrong: one computes every root and says "disagree" on the third; one echoes the wrong claim | three units and two; the echo of the wrong claim not paid; 500 (capped) and 400, 100 kept |
| L109 | four standbys: one ready with a drill; one that took over without authorization; one lagging; one with an authorized takeover | the first and the last accepted; the rogue takeover a violation |
| L110 | one operator with five addresses on one host; another operator on the same host; the purchaser's own operator; an unadmitted provider; an independent one; then twenty more independent providers | two counted; the related party and the unadmitted listed; with twenty more, 22 shares of 45.454545 out of the same 1,000, the rounding remainder kept |
| L111 | three audits: agreeing, disagreeing, late; an invalid order and invalid evidence | one accepted; the invalid ones refused before judging |

## 5. Where it sits in the economy

An infrastructure order is paid in one of two ways, recorded apart: by a customer who bought the
service - commercial remuneration - or by public procurement from a named, funded budget for a
stated time. Its accepted units are also contribution facts of the first class of value; whether
they earn a PoUW protocol incentive beside the payment is the incentive's own rule (`tokenomics.md`
6.1), never automatic. The economic work record of the service names its work type,
chain-and-public-infrastructure, and the related-party line where the purchaser and the provider
share an operator.

## 6. What version 1 does not do

It does not measure anything itself: the probers are the purchaser's, and how they probe - from
where, how often, with which requests - is the purchaser's to publish with the order. It does not
prove that two declared failure domains are really independent, nor that two operators are not
one; declaration, admission and the caps bound what a hidden relation can take, as everywhere in
this repository. It does not pay or hold anything, and no order has been placed: the first order
is the owner's decision, with its budget, once a public capability is worth buying.

## 7. Proposals

| Id | Section |
| --- | --- |
| P149 | 1, 2: the infrastructure service profile, version 1 - four services, each with its commitment, reference, acceptance rule and unit; an order and its evidence as records under published schemas |
| P150 | 3: the acceptance - only the order's probers' observations count, eligibility before units, one operator and one failure domain counted once, the budget split by accepted units under a cap per operator, the remainder kept |
| P151 | 1: a standby is paid for verified readiness and drills, never for a takeover it made by its own act; a sequencer standby on Finchain waits for M5's authorization and switch-over |
