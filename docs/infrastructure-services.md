# ECO-3: infrastructure services as purchasable PoUW work

Status: **profile version 2, release 0.4.7, with the counting and the latency rule corrected in
release 0.4.8: an off-chain experimental prototype, built and tested off chain, for the advisor's
review. It is not the acceptance of a real payment**, and nothing in it is to be read as an
anti-cheat acceptance a real order may rely on until the advisor accepts version 2 and the owner
decides the first order (`decisions.md` 44, 45). Item ECO-3 of the
node-economics round (`decisions.md` 43): the minimal specification of the infrastructure
services PoUW can buy - RPC and historical data, independent state verification at fixed blocks, a
standby with recovery drills, and protocol audit - with their acceptance, the anti-cheat rules and
the split of a fixed budget. It is the first of the four classes of `role-payment-matrix.md` 0
made concrete; the other three classes, AI compute supply, AI intelligence production and AI
intelligence verification, are PoUW's main body and keep their own profiles
(`production-service.md`). Version 1 (release 0.4.6, `specs/infra/1/`) trusted a record's own
words in four places the advisor found on 2026-12-11; version 2 replaces it, and version 1's
schemas stay only as the record of what was reviewed. No contract is deployed, no fund held,
nothing issued: an order and its evidence are records, and the acceptance is a computation over
them.

## 1. What is bought, and what never is

An order buys a service for a window: a stated capability, judged against stated terms by a
purchaser who keeps a reference of its own. It never buys a node being online, a synced head, a
wallet held or a number of requests served as such. A chain verifier that runs for its own
benefit - verifying the chain for itself, depending on no endpoint - is paid by nobody for that,
and loses nothing by it; it earns when it provides an accepted service under an order (P147).

| Service | What the provider commits to | The purchaser's reference | Accepted when | Unit |
| --- | --- | --- | --- | --- |
| `rpc` | an endpoint answering within the window | block hashes at sampled heights, public; its own probers, each with a signing key | every prober attested; the probes show availability, enough checkable samples, correctness and p95 latency within the terms | one per operator or verified instance |
| `state-verification` | a check of the claims at the order's blocks | the claimed roots, public, some wrong on purpose; a commitment to its recomputation of the true ones, revealed after commitBy | for each block, the provider's committed root equals the revealed one and its verdict on the claim is the true one | one per block checked correctly, per operator or verified instance |
| `standby` | readiness to take over a service, and recovery drills | its own probers' checkpoints and drill timings, attested; the order's authorizers | ready at the share of checkpoints the terms ask, with the drills within the recovery bound, and no takeover without an authorizer's valid signature | one per operator or verified instance |
| `audit` | a recomputable audit of a named subject (an epoch, a revenue reconciliation) | a commitment to its own recomputation's figures, revealed after commitBy | the provider's committed figures agree with the revealed ones | one per operator or verified instance |

The standby is paid for verified readiness even if it never takes over - the value it sells is
the capability, proved by checkpoints and drills. It never takes over by its own act: a takeover
the probers saw that no valid authorization covers is a violation that voids its acceptance. The
authorization is checked as a signed record and nothing more; the authority to switch Finchain's
sequencer stays with M5, which controls the switch-over on its own terms. For the sequencer of
Finchain this is study only: a sequencer standby needs the authorization and the switch-over
accepted in M5 first (`decisions.md` 43.1).

## 2. The records

Four records, each under a published schema in `specs/infra/2/`, bound together by hashes and
signatures (`client/lib/infra/records.js`):

1. **The order** (`service-order.schema.json`): its service, the purchaser with the key that signs
   receipts and the reveal, the window and, for an answered service, the moment `commitBy`; the
   budget fixed before anyone delivers and the cap per operator; the eligibility rules; the
   metering - whether a unit is counted on an operator or on an admitted instance, and how many
   instances an operator may count; the admissions - each provider address with its operator,
   instance and failure domain as the purchaser recorded them, and whether and how the purchaser
   verified the failure domain; the probers with their keys; the terms, a standby's target and
   authorizers among them; and the reference: block hashes, which are public chain data, the
   claims to check, and commitments to the answers a provider must work out. The order is named by
   the SHA-256 of its canonical text, and every signature names it, so a record made for one order
   counts for no other.
2. **The evidence** of one provider (`evidence.schema.json`): its address and nothing it declares
   about itself; the probers' attestations about it; its submissions, each a commitment it signed,
   the purchaser's receipt of it, and its opening; and the authorizations of any takeover.
3. **The attestation** of a prober: everything the prober observed of one provider in the window -
   probes with the height asked, the answer's hash and the latency, checkpoints, drills, takeovers,
   each with its time - signed as EIP-712 typed data over the order, the provider, the prober and
   the hash of the observations.
4. **The reveal** (`reveal.schema.json`): the purchaser's reference answers with their salts,
   signed by the purchaser's key at or after `commitBy`; each opens a commitment of the order.

| Signature | By | Over | What it prevents |
| --- | --- | --- | --- |
| Attestation | a prober of the order | the order, the provider, the prober, the observations | a provider writing a prober's name on its own record; a record altered, moved to another provider or another order |
| Commitment | the provider | the order, the provider, the key, the commitment | another provider's commitment taken over; an answer slipped in under someone's name |
| Receipt | the purchaser's key | the order, the provider, the key, the commitment, the moment received | a provider dating its commitment before it existed, or making its answer after the reveal - unless the purchaser dates it so with it (6) |
| Reveal | the purchaser's key | the order, the values, the moment | a reference published early or changed after the commitments |
| Takeover | an authorizer of the order | the order, the provider, the target, the action, the validity | a takeover on an authorization nobody gave, or given for something else |

## 3. The acceptance

`client/lib/infra/acceptance.js` `accept(order, evidences, { reveal })` checks the order, opens
the reveal, judges each provider, applies the eligibility rules, counts the units and splits the
budget:

1. **The order and the reveal.** The order is checked against its schema and for what a schema
   cannot say: no address admitted twice, no instance with two failure domains, probers and
   authorizers unique, `commitBy` inside the window, a claim and a commitment for every block
   asked. For state verification and audit nothing is judged without the reveal, and a reveal
   that is not the purchaser's, is earlier than `commitBy` or does not open the order's
   commitments is refused.
2. **Observations (P156).** An observation counts only inside an attestation that the order's
   prober signed for this order and this provider over exactly these observations, and only when
   every prober of the order attested, once: a provider cannot leave out the prober that saw it
   fail, and a record cut short, altered, replayed or of another order makes the probers' record
   of that provider incomplete and nothing is accepted. Observations outside the window are
   listed and not counted.
3. **Answers (P157).** The order publishes commitments to its reference answers, never the
   answers. A provider commits to its answer with a salt and signs the commitment; the purchaser's
   key receives it and signs the receipt with the moment, which must lie in the window, not after
   `commitBy` and before the reveal; after the reveal the provider opens its commitment. An answer
   counts when the commitment opens to it for this provider and it agrees with the revealed
   reference. Copying what the order publishes gives a commitment, not an answer; an answer made
   after the reveal has no receipt in time; another provider's commitment opens for nobody else.
   The claims a verifier checks include, unannounced, claims the purchaser knows to be wrong: a
   verifier that echoes the claims instead of computing is caught by them, and one that finds a
   claim wrong is paid like one that finds it right (P144).
4. **Each service's rule** of section 1. For RPC (P158) a sample is checkable when the probe
   answered at a height the reference holds. A failed probe counts against availability; an
   answer at a height the reference does not hold is no failure of availability and no evidence of
   correctness; a wrong answer counts against correctness. The provider is accepted only with at
   least the order's number of checkable samples and their share of the answered probes: one
   checkable answer of a hundred is not 100 percent correct, it is too few to judge. Every answered
   probe is to be timed (P164): one without a latency counts as slower than the bound, so the p95
   holds only when at least 95 percent of the answered probes were timed within it - one timed
   probe of a hundred is no p95. For a standby
   (P160) each takeover the probers saw must be covered by an authorization in the evidence signed
   by an authorizer of the order for this provider, the order's target and the action "takeover",
   with the takeover's moment inside its validity; any other is a violation.
5. **Eligibility.** An address the order did not admit, a provider under the purchaser's own
   operator when the order excludes it, and evidence for another order are not eligible; they are
   listed with the reason.
6. **Counting (P159, P163).** A provider's operator, instance and failure domain are the order's
   admissions, never its own declaration. Units are counted on entities, by the order's basis: on
   the operator, so that its addresses and failure domains count once and the same work once; or
   on the instance, when the purchaser buys several instances of one operator - only instances
   whose failure domain the purchaser verified count as instances, those it did not verify count
   together as one, and an operator counts at most the order's number of instances. When the order
   wants one provider per failure domain - services sharing a host, a region and a network fail
   together - an operator's instances in one failure domain count as one, and every counted entity
   holds a failure domain of its own. The counted set is then a largest set of entities that can
   each be given a different failure domain among its providers', no operator past its number;
   among the largest, the one taking entities in order: verified first, then more units, the lower
   operator, the lower key. So a place in another's failure domain gains nothing: an entity counted
   in a domain of its own never takes a domain from one that has no other, and where two have only
   one domain between them, one of them counts. A failure domain no counted entity holds counts
   for the counted entity whose providers there add most work to it.
7. **The split.** The budget is split by accepted units among operators, each share capped at the
   order's share per operator; what caps and rounding withhold is kept and never redistributed.
   More providers make each share smaller and never make the budget larger.

The result names every provider with its operator, instance and failure domain from the order,
its units, whether it was counted and why, the amounts per operator with the instances counted,
what was paid and what was kept.

## 4. What the tests show

`test/infra.test.js`, rows L107 to L118 of `ledger-v2.md`. L112 to L116 are the advisor's
counterexamples of 2026-12-11, each built as he built it against version 1; L117 and L118 those
of his review of release 0.4.7, with the two cases of L117 found while correcting them; all in the
fixed test matrix:

| Row | Scenario | Result |
| --- | --- | --- |
| L107 | five RPC providers: one good; one 95 percent available; one with three wrong answers; one that signed its own record under the probers' names; one merely online with no record | one accepted, taking half the budget at the cap; half kept |
| L108 | two verifiers of three blocks, the third block's claim wrong on purpose: one computes every root and says "disagree" on the third; one echoes the claims | three units and two; the echo of the wrong claim not paid; 500 (capped) and 400, 100 kept |
| L109 | four standbys: one ready with a drill; one the probers saw take over without authorization; one lagging; one with an authorizer's signed authorization | the first and the last accepted; the rogue takeover a violation |
| L110 | one operator with five addresses on one host; another operator on the same host; the purchaser's own operator; an address not admitted; an independent one; then twenty more independent providers | two counted; the related party and the address not admitted listed; with twenty more, 22 shares of 45.454545 out of the same 1,000, the rounding remainder kept |
| L111 | three audits: agreeing, disagreeing, received after commitBy; an invalid order, invalid evidence, no reveal | one accepted; the invalid ones refused before judging |
| L112 | the probers' names written by the provider on unsigned observations; the same signed by the provider's own key; the prober that saw failures left out; a signed record altered; another provider's record; a record of another order | the first refused by the schema; every other judged incomplete and nothing accepted; the honest complete record accepted |
| L113 | an audit copying the order's published commitment; figures taken from the reveal and committed after it; another provider's commitment signed again; a receipt by a key not the purchaser's; a reveal before commitBy, by another key, or that does not open | only the honest audit accepted; each reveal fault refused |
| L114 | RPC with 1 of 100 answers checkable; 30 of 100; 60 of 100; 60 of 100 with one failed probe | the first two refused for too few checkable samples; the last two accepted |
| L115 | 1,000 split 500 and 500; the first operator spread to a second failure domain (666.67 under version 1); a provider declaring its own operator and failure domain; a purchaser buying instances: three verified instances of one operator under a limit of two, two not verified, two operators on one verified failure domain; one address admitted twice | 500 and 500 still; the declaration refused by the schema; 666.666666 and 333.333333 for two instances against one, the third beyond the limit; the unverified ones one unit; one operator for the shared domain; the order refused |
| L116 | a takeover authorized by a string; by the standby's own signature; by an expired, misdirected or other-action authorization; by another provider's; by an authorizer the order does not name; by a valid one | the strings refused by the schema; each other a violation; the valid one accepted |
| L117 | counted on instances, one operator's second instance in the same failure domain (666.666666 under 0.4.7); the same with no independent domains asked; an operator counted in a domain of its own placing an address, or an instance under a limit of one, in another operator's only domain (the whole budget under 0.4.7); two operators with one domain between them; one provider's evidence twice | 500 and 500; 666.666666 and 333.333333, as the purchaser bought; 500 and 500 in both; one of the two counted; refused |
| L118 | RPC with one of 100 answered probes timed (accepted under 0.4.7); 96 of 100 timed within the bound; 94 of 100 | the first and the last refused for latency; 96 accepted; the untimed probes no failure of availability or correctness |

## 5. Where it sits in the economy

An infrastructure order is paid in one of two ways, recorded apart: by a customer who bought the
service - commercial remuneration - or by public procurement from a named, funded budget for a
stated time. A payment under public procurement is the provider's service revenue, the treasury's
expense and, in the network's consolidated view, no evidence of independent demand
(`tokenomics.md` 4.2). Its accepted units are also contribution facts of the first class of value;
whether they earn a PoUW protocol incentive beside the payment is the incentive's own rule
(`tokenomics.md` 6.1), never automatic. The economic work record of the service names its work
type, chain-and-public-infrastructure, and the related-party line where the purchaser and the
provider share an operator.

## 6. What version 2 does not do

A moment the purchaser signs is the purchaser's word. Its signature on a receipt shows that it
vouches for the moment received, not that it signed at that moment; the same holds for the moment
of the reveal. A purchaser and a provider acting together could date a commitment made after the
reveal as made before it. Before a real payment rests on the moment of a commitment, an anchor of
time the purchaser does not control is needed - the commitment's hash in a block, or the signature
of an independent witness; this version names the limit and does not close it.

It does not measure anything itself: the probers are the purchaser's, and how they probe - from
where, how often, with which requests - is the purchaser's to publish with the order; a prober's
key held by someone else, or a prober that lies, is outside what a signature can prove. It does not
prove that an endpoint is served by the provider's own node rather than relayed from another one,
nor that two operators are not one: the purchaser's admission, its verification of failure
domains, declaration and the caps bound what a hidden relation can take, as everywhere in this
repository. Two providers that share their answers before committing are not told apart from two
that worked alike; the planted wrong claims and the count per operator bound what that can take.
Where every prober must attest, one prober that fails stops every provider's acceptance: the
purchaser then attests again or places the order again, and a provider is never accepted on a
partial record. It does not pay or hold anything, and no order has been placed: the first order
is the owner's decision, with its budget, once a public capability is worth buying and the
advisor has accepted this version.

## 7. Proposals

| Id | Section |
| --- | --- |
| P149 | 1, 2: the infrastructure service profile - four services, each with its commitment, reference, acceptance rule and unit; an order and its evidence as records under published schemas |
| P150 | 3: the acceptance - eligibility before units, one operator and one failure domain counted once, the budget split by accepted units under a cap per operator, the remainder kept; corrected in version 2 by P156 to P160 |
| P151 | 1: a standby is paid for verified readiness and drills, never for a takeover it made by its own act; a sequencer standby on Finchain waits for M5's authorization and switch-over |
| P156 | 2, 3: an observation counts only in an attestation the order's prober signed for this order and this provider, and only when every prober attested |
| P157 | 2, 3: the order publishes commitments to its reference answers; an answer counts when committed, signed and received before commitBy, opened after the reveal and agreeing with it; planted wrong claims |
| P158 | 3: an RPC acceptance needs the order's number and share of checkable samples; failed, uncheckable and wrong samples each counted their own way |
| P159 | 2, 3: operator, instance and failure domain from the order's admissions; units on operators or verified instances, never on addresses; a limit of instances per operator |
| P160 | 1, 3: a takeover is authorized only by an authorizer's signature for this provider, target and action, inside its validity; the switch-over itself stays with M5 |
| P163 | 3: with one provider per failure domain, an operator's instances in one domain count as one and the counted set is a largest set of entities each holding a domain of its own, taken in a stated order; a domain no entity holds counts for the one it adds most to |
| P164 | 3: an answered probe without a latency counts as slower than the bound; the p95 holds only with 95 percent of the answered probes timed within it |
