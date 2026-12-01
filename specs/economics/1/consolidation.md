# Economic records, version 1: what is recorded, and how it adds up

Versioned, off-chain records beside the ledger (`docs/production-increment-1.md` 6, P97; the
advisor's program of 2026-11-28 as the owner adopted its direction on 2026-11-29, A89). They change
no receipt, no total and no allocation: the ledger says what was recorded and allocated; these
records say what each piece of work cost, who was responsible for what, what was paid and in which
state, and how it adds up per work type and per operating entity. Figures that are missing are
recorded as missing, never as zero.

## 1. The four judgments, kept apart

For every piece of work four questions are answered on their own, and none stands for another:

| Question | Where it is answered | What answers it |
| --- | --- | --- |
| Is the work qualified? | the evaluator and the recount (`g1.inference`), the ledger's receipt | the published checks; the receipt's verdict and eligibility |
| Was the remuneration obtained, and is the money usable? | `payment` of the work record | the payment's state: accepted, paid, credited, withdrawn, refunded; restricted balances apart |
| Is there an additional incentive eligibility? | the ledger's receipt | eligibility and the test points allocated - non-redeemable, and never revenue |
| Is this work type, and this operator, profitable? | the operating report | revenue received against the full cost, per work type and per entity |

A high cost does not take away the remuneration of a qualified delivery; a qualified contribution
does not oblige the protocol to cover a private loss.

## 2. The work record (`work-record.schema.json`)

One record per piece of work - one request, through all its attempts - with:

- the versions: the profile and its version, the specification's records, the model, the tokenizer
  and the template where a model was used, the measurement rule, the evaluator;
- the identities: the request id, every work id (a retry under another tender is another work id
  of the same request), the content key, the tender and the submission, the ledger and the receipt
  where one exists;
- the parties and their roles: worker, demander, judge, funder of the model service, payer of the
  bounty, recorder, each with its address and its declared operator where the policy declares
  one; whether the work is related-party (the worker's operator is the demander's or the judge's);
- the attempts: every call to the model service, with its outcome (completed, refused, timed out,
  failed), whether it was a retry, its usage, its quality result and its cost;
- the quote: the price, its unit, its validity, and who bears the payment duty;
- the payment: the bounty with its state; restricted balances and conditional receivables apart
  from money received; credit in the tender contract apart from money that moved; refunds;
- the costs: each with its kind (model service, execution, verification, infrastructure, gas,
  refund, support) and the nature of its evidence - `estimate`, `declared`, `billed` or `onchain`
  - and, where the cost is drawn from a prepaid purchase, the purchase by reference;
- supplier credentials by reference only; private cost need not be published.

Payment credentials, keys and API secrets never enter a record.

## 3. The operating report (`operating-report.schema.json`)

For one entity and one period, three ledgers with per-work-type sub-ledgers:

| Ledger | Holds |
| --- | --- |
| Service operating ledger | revenue received from customers, by work type; the full cost by kind; failed, refused and retried attempts included in the cost |
| Contribution ledger | qualified deliveries, task units counted, GMU measured |
| Incentive ledger | test points allocated, non-redeemable; any later incentive apart, with its own terms |

The fixed outputs: the qualified delivery rate; the delivery time; the cost of retries; the full
cost per qualified delivery, `undefined` when no delivery qualified; the marginal contribution; the
service operating profit; the cash available; and the dependence on subsidy. The unit cost divides
every related cost - failures and retries included - by the number of qualified deliveries.

Kept apart, never netted: customer revenue, project procurement, the Holder's capital and start-up
subsidies; the API credit bought and the API credit consumed; a GPU's purchase and its
depreciation; a bond's principal and the gas, the cost of capital and any slashing. Where the
platform token has no realized proceeds the report says so and counts them as none; a token held
and not sold is listed and is not cash. A payment on a test network is a test payment and is never
income.

Every figure names the nature of its source - `estimate`, `declared`, `billed`, `onchain` - and a
figure that could not be obtained is `missing`.

## 4. Consolidation

1. **By work type first.** Inference and model supply, agent execution and orchestration,
   verification, chain and public infrastructure, capability building: each is accounted on its
   own before any consolidation, so that a bottleneck in one is not hidden by another.
2. **By operating entity.** The records of every address declared under one operator are
   consolidated under that operator. A payment whose payer and recipient are both under the
   operator is an internal transfer: it is listed and offset on both sides - the payment received
   and the purchase that paid it, where a cost line names it - and it is neither revenue nor cost
   of the entity. Both ends must be the entity's: a payment to an address of the entity from an
   address whose operator is not the entity's is not internal whoever the demander is, and a payer
   whose operator is not known makes the payment unattributed, not internal and not revenue.
3. **One economic flow, one count.** The same money is counted once along a chain of roles and
   across records: a bounty paid to a worker that pays a model supplier is the worker's revenue
   and the worker's cost, not new output at each hand; a cost line of one record that names the
   payment of a procurement record of the same entity (by its request id, a work id or the
   payment's reference) is that procurement and no second cost; a record given twice is one
   record, and two differing records of one request are a conflict, listed and counted nowhere.
4. **Related-party and independent demand apart, and the money's source apart from both.**
   Revenue from a demander under the same operator as the worker, or related as the ledger says,
   is reported on its own line and never as evidence of external demand, whoever paid it; revenue
   is independent only when the demander and the payer are both known and neither is the
   entity's nor related. An outside payer does not make a related demand independent, and a
   related demand does not make outside money internal. The payer's operator is shown for both.
5. **Nothing is derived from a missing figure.** A total that needs a missing figure is missing,
   and so is every subtotal the figure is part of - the cost by kind, the retry cost - with the
   part that is known shown as known and the coverage named. A cost not recorded and a cost in a
   currency not converted are missing figures; a test payment is listed as one on either side and
   is never revenue nor cost; a bounty not yet paid is a commitment and not a cost; cash paid and
   credit owed in the contract are two figures, and what was earned or bought is their sum.

## 5. What these records are not

They are not the ledger, which alone records receipts and allocations; they are not a Tokenomics
ruling; they set no price, no rate and no issuance. They are the accounts from which such rulings
are later argued with real figures.
