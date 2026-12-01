# The first production increment: the build

Status: **design, release 0.2.5; the components of release 0.2.6 are built and tested
(`decisions.md` 28; rows L71 to L77). Nothing is on chain and no model is connected.** The
increment and its profile are
adopted as design (`production-service.md`; `decisions.md` A70); its independent components may be
built now (A79, A86), and on 2026-11-29 the owner adopted, on the advisor's recommendations, that
this line runs beside round R3 and that the model is chosen from a comparison of candidates, one
main and one in reserve, the first run connecting one supplier (A89). This document says what is
built in which release, and settles before the build what the advisor asked to be settled first:
the lifecycle of fixtures, the binding of an answer before it is seen, what a hashlock can and
cannot decide, the module and its audit, and the operating report with the reconciliation of
payments. Its choices of form are P92 to P97, each in force once ruled.

The increment is acceptance 1 of `roadmap.md` 8: the mechanism, on controlled fixtures. It needs no
third party and no FOGA cell, and round R3 does not need it (A87): the production module is a
precondition of a round only if that round chooses its profile.

## 1. What waits for the model, and what does not (P92)

| Built without the model | Locked once the model is chosen |
| --- | --- |
| the instruction, the output schema and the canonicalization rule | the tokenizer, and the vectors of counts it gives on the fixtures |
| the fixture sets and their commitments (section 3) | the chat template and the serving configuration, each pinned by version |
| the evaluator: C1 format, C2 grounding, C3 reference (`production-service.md` 2) | the procurement of the model service and the observation of its cost |
| the measurement interface: what a counter is given and returns, and the origin of every count | the counting version the profile publishes |
| the evidence envelope and its checks (`production-service.md` 4) | the real run of acceptance 1 |
| the recount: from the envelope, the content, the committed rule and fixture set, the counter named and the history the audit read - each dimension decided on its own (section 6) | |
| the operating report and the reconciliation of payments (section 6) | |
| a rehearsal of the whole with a deterministic stand-in for the model service | |

Until the model is chosen, the counter of the rehearsal is a stand-in, labelled as one in every
record it touches, and no count it gives is a count of any model's tokens.

**The choice of the model.** The conditions are those already adopted (`production-service.md` 3):
weights and tokenizer published under a licence that allows serving others; offered by more than
one service that an ordinary account can buy from; an identity that names a revision; small enough
to run later on one modest machine. They serve the three forms of supply in their order - a person
buying a service, an agent buying it, an operator running the model - and they are kept. That the
reference model can be bought from more than one source does not mean that the first acceptance
connects more than one: it connects one.

The comparison is made on the development fixtures and reports, for each candidate and service:
the rate of deliveries that pass C1, C2 and C3; whether the tokenizer, the template and the serving
configuration actually used can be pinned and recorded; the cost of each passing task, failures,
refusals and retries included; latency, refusals, timeouts and the stability of the output; and
whether the model can later be run by the operator. It is not ranked by the price of a million
tokens or by the number of parameters. Two services that name the same model are not thereby the
same revision, quantization or serving configuration; what cannot be verified is said so. The
candidates and the comparison come in a later package, and the owner chooses one main and one in
reserve.

## 2. The releases

| Release | What |
| --- | --- |
| 0.2.6 | Built. Off chain: the specification files - the instruction, the output schema, the canonical forms `text/1`, `result/1` and `task/1` - under `specs/g1.inference/1/`, with measurement rule version 1 and its stand-in counter; the development fixture set of six, each with its content key, its reference commitment and the set's root; the evaluator C1 to C3 with its published reasons; the measurement interface, every count naming its counter and origin, the stand-in labelled wherever its count goes; the envelope, its builder and its check; the recount from the content, with `unauditable` where content is missing (`client/lib/inference/`, rows L71 to L74). The economic records: the work record, the operating report and the consolidation (`specs/economics/1/`, `client/lib/economics/`, rows L75 to L77). The canonical form of a result writes numbers as RFC 8785 does, so that an amount of 14.5 can be delivered (P99) |
| 0.2.7 | Built. The corrections of the advisor's review of 0.2.6 (`decisions.md` 29): the recount decides each dimension on its own and binds the rule, the evaluator, the limits, the counter and the input serialization by content (`finchain-pouw.recount/2`, `finchain-pouw.envelope/2`); the result is read strictly and the schema's every keyword enforced; the economic records count a request once, offset an internal payment on both sides, list test payments and unattributed revenue apart and derive nothing from a missing figure; and the tools of round R3 hold a send to the round, check a finished round in a review phase, recover a tender step from its transaction and attribute a payment to its own acceptance. No module on chain |
| 0.2.8 | Built. The corrections of the advisor's review of 0.2.7 (`decisions.md` 30): the gate of a round refuses what it cannot decide; the review of a finished round requires the round's completion on the tender it fixes; a resumed tender step is shown to be the step; the recount's task identity decides, `default/1` is the one serialization of profile version 1 and the local qualification is told from the chain receipt status; the economic figures carry a missing figure into every subtotal, count one flow once across records, tell the procurement's cash, credit and test payments apart and judge the payer before the demand. No module on chain |
| 0.2.9 | Built (`decisions.md` 31). On chain and in the client, together (P101): the profile's acceptance path with its enforced timing - the commitment before the deadline, the reveal after it, the reference revealed after the reveals - as `InferenceVerifierV1`, the tender's acceptance authority, with every hash defined in `specs/g1.inference/1/commitments.md`; the profile's module, `InferenceModuleV1`, which records a settlement by that path alone, with the worker's envelope hash and the unit derived from the proofs against the version's roots; the client's audit re-deciding the module's receipts from the chain, the commitment recomputed from the reveal's transaction (`ledger-v2.md` 13.4); the deployment of the profile beside a v2 deployment (`deploy-inference.js`); the reference demander, worker and settling party as a library and as `pouw inference`; the rehearsal's part 5 with the stand-in; the ERC-8506 copies, the validator for their keywords, and the two Units and the Grade written and validated for the stand-in. A default tender's `Accepted` does not qualify a delivery under the profile. The ledger's frozen interfaces stay as they are. Not deployed on a public chain by this release |
| a later package | the candidates of the model and their comparison, for the owner's choice; then the counting version locked |
| the run | acceptance 1 on Finchain Sepolia, under an operation package of its own |

## 3. The life of a fixture (P93)

Two kinds of fixture are kept apart.

- **Development fixtures** have their answers published with them. They are for regression and for
  comparing models. A development fixture is never issued as a task of the profile and never
  counted.
- **Acceptance fixtures** are made new for a run. Their set is committed by one root in the profile
  version before the first task is issued (P55), and the root commits, for every fixture, to its
  task description and to its reference answer; the reference is revealed only after the delivery
  is bound to its worker (section 4) and the tender's window for deliveries has closed.

A fixture whose answer has been published is retired. It is not issued again as new work - not
under another profile version, another fixture set or another deployment - and a retired fixture
wrapped again is the same task unit. On one ledger a content key is counted once already
(`production-service.md` 7); the list of retired fixtures, published with the sets, carries the rule
across sets and deployments.

## 4. The answer bound before it is seen (P94)

Where a delivery shows its answer in a transaction, whoever sees that transaction can submit the
same answer. A worker's address hashed into the answer when it is revealed does not prevent this:
the copier hashes the revealed answer with its own address. What prevents it is a commitment that
binds the task and the worker before any answer to the task is seen.

The route of the profile is therefore commit and reveal:

1. Before the commit deadline, the worker submits `c = H(domain, contentKey, worker, H(canonical
   answer), salt)`, in which `contentKey` names the task unit and `worker` the delivering account.
2. After the deadline, and not before, the worker reveals the canonical answer and the salt.
3. The acceptance accepts a reveal only from the worker whose commitment, made before the deadline,
   it opens, and decides C1, C2 and C3 on the revealed answer.

A commitment opened by another account, or made after the deadline, is refused. The deadlines are
part of the tender's terms, and the reference is revealed after the reveals (section 3).

## 5. What a hashlock decides, and the module with its audit (P95, P96)

The World's hashlock verifier settles a submission whose hash equals the hash the demander committed
when it minted the tender. Set against the checks of the profile:

| Check | What a hashlock gives | What it does not give |
| --- | --- | --- |
| C1 Format | if the committed hash is of a reference in canonical form, equal hashes mean a delivery in that form | a reason for a rejection: it says equal or not |
| C2 Grounding | nothing of its own: a delivery equal to a grounded reference is grounded only as far as the reference is | a check against the input document |
| C3 Reference | equality with the committed reference, byte for byte in canonical form | anything beyond the reference: that the reference is right stays the demander's |
| The binding to the worker | the settlement is of a submission, and a submission names its fulfiller: the worker of record is bound to the address that submitted | the timing: the answer is readable in the submission before any commitment of the worker, so whoever submits it first is its fulfiller (section 4); the enforced order - commit before the deadline, reveal after - is what the module adds |

Equal hashes are no evidence of the quality of an extraction beyond the reference, of where it came
from, or that a model ran. The hashlock verifier settles before any commitment of the worker, so
it does not meet section 4 as it is. The comparison was made in release 0.2.9 (`decisions.md`
31.1): the hashlock verifier cannot carry a commitment before the reveal, since the submission's
hash is the answer's and is readable at once. The profile therefore has a verifier of its own,
`InferenceVerifierV1`, which the tender names as its acceptance authority and which the ERC-8414
contract calls inside `settleFulfillment`; the reference and its salt are the proof it is handed.
The ledger's frozen interfaces do not change: the profile's module records the settlement to the
ledger as `g1.tender`'s adapter does for the default path.

The module and its audit come together. The profile's module enters a deployment only when the
client's audit re-decides its receipts - the membership of the committed set and the named
demander - so that an epoch with such receipts is `complete`. An increment whose receipts the audit
could only list as undecided is not accepted. In release 0.2.9 the audit re-decides them (P113):
the epoch of the rehearsal's part 5 is `complete`, with each receipt's path read from the chain.

What section 4 wrote as `H(domain, contentKey, worker, H(canonical answer), salt)` is built as
`keccak256(abi.encode(COMMIT_DOMAIN, chainId, taskContract, tokenId, contentKey, worker,
keccak256(canonical answer), salt))`: the chain, the tender contract and the tender are in the
commitment too, so that a commitment made for one tender opens nothing on another (P108).

## 6. The operating report, and what is paid (P97)

The operating report and the reconciliation of payments are part of the first increment, not of a
later one (`production-service.md` 10, 11; `supply-and-payment.md` 3 to 8). Release 0.2.6 builds
their records, and the rehearsal writes them:

- the model service's actual cost, with failed, refused and retried requests in it;
- the Holder's funding kept apart from the tasks' payments;
- each payment in its state: accepted, withdrawable, withdrawn;
- prepaid credit: what it opened at, what was bought, used and adjusted, and what it closed at;
- gas, the model's cost, the tasks' income and the test points, each reported on its own;
- a figure that is missing reported as missing, never as zero.

A payment on Finchain Sepolia is a test payment: it is reported as such and never as income.

## 7. What it will show

As `production-service.md` 11 says: one specification, published; fixtures delivered under it that
passed published checks and were accepted by a stated route; their usage recorded with the origin
of every counter; the counts and the checks repeated elsewhere; a task unit counted once; the
contribution recomputed from the chain alone; and a report that tells the cost of the model service
apart from the bounty received and the Holder's funding. Not that the named model ran, not demand,
not external supply.
