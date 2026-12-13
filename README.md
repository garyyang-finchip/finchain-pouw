# finchain-pouw

AI Proof of Useful Work (PoUW): a chain-neutral protocol and reference implementation that lets
independent AI cells and other workers do useful work, have it verified, have the contribution
measured, and be rewarded for it on an EVM chain. Finchain is the first reference deployment
chain (Finchain Sepolia first, Finchain mainnet after acceptance); the protocol itself does not
depend on Finchain.

Status: **v0.5.1 - round R1 passed with conditions; round R2a passed advisor technical
acceptance; ledger v2 is built and tested on a local network, its interfaces are frozen, its
builds are committed with their record, its deployment tooling and manifest and the client for a
v2 deployment - work and confirmation through a delegate included - are built, corrected after
the advisor's reviews and rehearsed on a development network; under the operation package of
round R2b (`docs/r2b-operation.md`) ledger v2 was deployed on Finchain Sepolia on 2026-11-28 with
release 0.2.3 and the round run on 2026-11-29 - both permits signed by the cells' owner keys, two
epochs worked through the delegates, sealed and audited at a finalized block, each a MATCH
(`evidence/r2b/`), and the hosted runner, holding no key, found the same. Round R2b passed
advisor technical acceptance on 2026-11-29, B1 to B8 (`docs/decisions.md` 26); the owner
adopted it the same day (`docs/decisions.md` A89). Release 0.2.6 builds the tools of round R3 and
the components of the first production increment that do not depend on the model, with the
economic records; releases 0.2.7 and 0.2.8 correct them on the advisor's reviews; release 0.2.9
builds the increment's on-chain path - the profile's verifier and module beside the frozen
contracts, the client's steps for it, the audit's re-decision of its receipts - and rehearses it
with a stand-in on a development network (`docs/decisions.md` 28 to 31). Under the operation
package of round I1 (`docs/inference-operation.md`) the profile was deployed beside the R2b
deployment on Finchain Sepolia on 2026-12-01 and worked on 2026-12-02 with the stand-in: two
deliveries settled by the reference and confirmed as whole task units, one refused on the record,
epoch 38 sealed and audited, a MATCH (`evidence/i1/`, `docs/decisions.md` 34). In round I2 a
hosted model answered: on 2026-12-02 five tenders answered by MiniMax-M3.1-Flash were all settled
by the reference and confirmed as whole task units, and epoch 41 audited, a MATCH (`evidence/i2/`,
`docs/decisions.md` 37). For both rounds advisor review and owner adoption are pending. Release
0.3.8 prepares phase 1 on the Finchain mainnet (`docs/mainnet-operation.md`, A90, A91): an
ERC-8414 contract of its own from a build whose code is the Sepolia World's, ledger v2 and the
profile beside it, one round and a G0 job. The owner ran it on 2026-12-05 and 2026-12-06: five
tenders answered by MiniMax-M3.1-Flash settled by the reference and confirmed, the worker's G0
job, epochs 2 and 3 sealed and audited at a finalized block, each `ok` (`evidence/p1/`,
`docs/decisions.md` 40); adopted by the owner on 2026-12-07 on his advisor's recommendation,
closing phase 1, with item PQ-2, the key inventory (A93). Release 0.4.0 builds item PQ-3 of the
post-quantum round - a work account that moves from ECDSA to ETHFALCON-512 and rotates its key
under one address - and runs it on the in-process network (`docs/pq3.md`); release 0.4.1 adds its
run on Finchain Sepolia (`docs/pq3.md` 7, 8). The owner ran it on 2026-12-07: three tenders worked
by the account under ECDSA, key A and key B, the old credentials refused, every condition holding,
the costs with each receipt's L1 data fee (`evidence/pq3/`, `docs/pq3.md` 9); the advisor's review
of 2026-12-08 recommended its closure, which the owner adopted on 2026-12-11 with option A for
the mainnet, closing PQ-3 (`docs/decisions.md` A95). Release 0.4.3 drafts the Tokenomics version
0.1 with PQ-1 as its first chapter (`docs/tokenomics.md`) and writes round R3's operation package
for its worker, an employee of the project (`docs/r3-operation.md`, A94). Release 0.4.4 records the
node-economics round of 2026-12-10 and delivers ECO-1, the roles, payments and PoUW contributions
(`docs/role-payment-matrix.md`); ECO-2, the chain's revenue and cost reconciliation, is in the
finchain repository and ran on the mainnet on 2026-12-10: fee revenue 0.0000387 ETH against an L1
operating spend of 0.371 ETH in 21.5 days (`docs/decisions.md` 43). Release 0.4.6 delivers ECO-3,
infrastructure services as purchasable PoUW work with an off-chain acceptance
(`docs/infrastructure-services.md`), and ECO-4, revision 1 of the Tokenomics draft
(`docs/tokenomics.md`). Release 0.4.7 corrects both on the advisor's review of 2026-12-11
(`docs/decisions.md` 44): ECO-3's profile version 2, still an off-chain experimental prototype
and not the acceptance of a real payment, binds every observation, answer and authorization by
signatures and commitments and counts units on operators or verified instances; the Tokenomics
revision 2 reports public procurement in three views and maps the route of three stages and five
segments. Release 0.4.8 corrects ECO-3's counting and latency rule on the advisor's review of
release 0.4.7 (`docs/decisions.md` 45) and prepares round R3 with two workers, the owner's
employees under one operator, for the weekend (`docs/r3-operation.md` 4.1). Release 0.4.9 records
the owner's strategic alignment of 2026-12-11 (`docs/decisions.md` A97, 46): M6, the complete AI
Node as the PoUW base unit, is the first priority, and its integration design and implementation
package is `docs/m6-ai-node.md` - the capability and gap matrix, the interfaces and authorization
paths, the five steps M6-0 to M6-4, the two integration hosts E05 and Node-C, and the first
end-to-end task on 85422; round R3 goes on as an auxiliary line. Release 0.5.0 builds the first
part of M6-1 under this repository: the frozen cell adapter specification `specs/cell-adapter/1/`
with its vectors, the read-only readiness check `pouw cell-check`, the task payload in the
tender's URI and the envelope fetched by hash (`docs/m6-ai-node.md` 5.2; rows L120 to L123).
Release 0.5.1 begins M6-0: `cell-b`'s worker part read on E05 and kept in `evidence/m6/`, the
one-key rule of the readiness check, and the steward's tool `scripts/cell-admit.js` for the
Node-C cell's admission (`docs/decisions.md` 48; row L124).**
The Genesis Mining kernel runs on a local network: workers, G0 and G1 work, GMU, epochs closed by
time, and an audit from the chain alone that agrees with the ledger on every figure. The kernel's
contracts are those of v0.1.2. Release 0.1.3 added what a public deployment needs - committed
builds, a deployment that records code hashes, a check of deployed code, an operator's round, the
identity check - and rehearsed round R2 with them. Round R2a, the operator-wallet integration,
was run on Finchain Sepolia on 2026-11-24 from release 0.1.3. Its manifest is
`deployments/finchain-sepolia-r2.json` and its records are under `evidence/r2a/`, with an index
that sets what was observed against what was expected. The advisor accepted R2a on 2026-11-24
after reviewing evidence commit `b53e52f`; the scoped outcome and its provenance are recorded in
`docs/decisions.md` 6.11 and `docs/acceptance-matrix.md` 9. The strategic baseline is FPM01 /
FPM01-G v0.2 (the owner's PoUW strategy and Genesis Mining design record); `docs/decisions.md`
lists what is approved, what this repository proposes, what is still open for the owner's ruling,
and which figures are only illustrative.

Release 0.1.4, with design revision v0.1.10 (2026-11-25), is the first change of the software
since 0.1.3. It follows the owner's rulings of 2026-11-25 on how a contract account takes part,
on the next version of the ledger and on the client's audit (`docs/decisions.md` A73 to A79,
section 14). Two things are in it:

- **The reference client reads one block.** An audit and a check of a deployment take one
  finalized block and read every log, view and piece of code at it; the record names the block
  and has a canonical form with two hashes; the authority at a settlement is reported as far as
  a tender's log settles it; work that is recorded is not sent again. This runs against the
  kernel as it is deployed for round R2a.
- **Ledger v2** (`contracts/v2/`, `docs/ledger-v2.md`): a second set of contracts beside the
  kernel, with a bounded delegation that an account signs, a cap on a declared operator's
  aggregate, work facts apart from receipts and the receipt fields of the production line. It is
  written and tested on a local network. It is not deployed, no build of it is committed, and
  nothing was signed.

Release 0.1.5, with design revision v0.1.11 (2026-11-25), follows the advisor's review of that
implementation and the owner's rulings on it (`docs/decisions.md` A80 to A86, section 15). The
interfaces of ledger v2 are frozen: `contracts/v2/interfaces.frozen.json` is the record, and a
test fails when the tree differs from it. The deployable build is a separate matter and is not
made: it waits for a compile boundary of v2 with a compiler of its own. Three tools are
corrected. The signing script could overwrite its own key file when `--out` named it, directly
or through a link, and now writes to a new file only. The canonical form of a record refuses
an array with an empty slot. The second program for a record's hashes refuses a member named
twice. No contract and no compiled interface changed.

Release 0.2.3, with design revision 0.2.3 (2026-11-28), takes in the advisor's review of 0.2.2
(`docs/decisions.md` 24). The read-only check of a permit asks the endpoint's gas estimate at
the block it names, stops when the endpoint cannot serve one of its reads instead of recording a
refusal, and makes every read before it asks for the block's hash again; each point was
reproduced on 0.2.2 first. The operation package of round R2b says what each step waits for, in
finalized blocks, and what stops it: the genesis chosen once, the epoch named with the client's
new `--epoch`, the funds of the delegates and the steward checked against the fee cap, the data
fee and a margin with the new read-only `scripts/chain-reading.js`, a cell's key located from
its node's configuration and its address shown alone by `sign-permit.js address` before it
signs, and the repeat that B5 of its acceptance table asks for. No contract of the ledger,
compiled interface or build changed; nothing is deployed, signed or sent.

Release 0.2.4 (2026-11-29) takes in the run of round R2b with release 0.2.3 and the advisor's two
reviews of 2026-11-28, of release 0.2.3 and of the round's preflight (`docs/decisions.md` 25).
`scripts/chain-reading.js` reads the data fee from the oracle's upper bound alone: where that is
not answered the data fee is unavailable and the funds check NOT ESTABLISHED, no longer the fee
of made-up bytes, which since Fjord bounds no other transaction. The operation package writes in
what the run established: the steward funded from host A, the funds check used only with an
upper bound read and COVERED, the steward's check at 32,768 bytes, a cell's key located from the
command its node's service is started with, the deployment sent by a reviewed script, the limit
of `--epoch`, and an epoch's close record written by the opening of the next. No contract,
compiled interface or build changed; the release deploys, signs and sends nothing.

Release 0.2.8 (2026-12-01) corrects release 0.2.7 on the ten boundaries the advisor's review of
it left open, V027-01 to V027-10 (`docs/decisions.md` 30), and builds nothing else. The tools of
round R3: every constraint of the gate is required, and one that could not be decided - the
chain's epoch not read, a fact not given, a read the endpoint did not serve - refuses as one that
fails; the review of a finished round requires the round's completion on the tender it fixes -
the worker's submission accepted, paid or credited, and its receipt - and `--token-id` may name
no other tender than the fixed one; a resumed tender step is shown to be the step it is said to
be, by its sender, its call and its events. The production components: the identity of the task
is a dimension of the recount that decides; `default/1` is the one input serialization of profile
version 1, rebuilt by the recount and never taken from a text given; `localQualification` and
`chainReceiptStatus` are two statuses, neither implying the other. The economic records: a
missing figure reaches every subtotal with the known part named; one economic flow is counted
once across records; the procurement's cash paid, credit owed and test payments are three
figures; the money's source is judged before the demand's relation. One test row, L86, five rows
extended; 19 changes that should break the tests, all killed; 72 rehearsal checks. No contract,
compiled interface or build changes; the release deploys, signs and sends nothing. The module of
the first increment (P101) is release 0.2.9.

Release 0.2.9 (2026-12-01) carries out P101 (`docs/decisions.md` 31). Two contracts beside the
frozen set, which is byte for byte that of 0.2.8: `InferenceVerifierV1`, the acceptance
authority of a tender of the `g1.inference` profile - configured once with the set's root and
two deadlines, it takes the ERC-8414 submission as the worker's commitment, opens it at the
reveal with a membership proof and the envelope's hash, and settles or refuses by the reference
revealed after the reveals close; and `InferenceModuleV1`, which records to the ledger a
settlement by that path alone, with the worker's envelope hash and the task unit derived from the
proofs against the version's roots. Every hash of the path is defined in
`specs/g1.inference/1/commitments.md`. The audit re-decides each such receipt from the chain, the
commitment recomputed from the reveal's transaction; `scripts/deploy-inference.js` adds the
profile beside a v2 deployment and writes a manifest that extends the deployment's; `pouw
inference demand | commit | reveal | decide | confirm | read` are the reference parties' steps;
the rehearsal's part 5 runs the whole with a deterministic stand-in (83 checks). The four
ERC-8506 schemas of the pin are copied with their hashes, the validator enforces their keywords,
and the two Units and the Grade of the mapping are written and validated for the stand-in. Ten
test rows, L87 to L96, three more, L97 to L99; 212 tests; 25 changes that should break the tests,
M266 to M291, all killed (one withdrawn as equivalent). The release deploys nothing on a public
chain, signs and sends nothing.

Release 0.3.1 (2026-12-02) prepares round I1, the profile on Finchain Sepolia
(`docs/inference-operation.md`, `docs/decisions.md` 32): `scripts/make-acceptance-set.js` makes
an acceptance set with fresh salts outside the repository; `deploy-inference.js` takes the
steward's admissions, declarations and funding into the same planned deployment and names the
set by name and SHA-256 only; `client/lib/inference/provider.js` and `scripts/model-run.js` open
the worker to any model through a small provider configuration (the chat-completions request
shape, or the stand-in) and record runs side by side without ranking them. No contract is added
or changed; nothing is sent on a public chain.

Release 0.3.2 (2026-12-02) follows the first run of a hosted model (`docs/decisions.md` 32.4): a
provider configuration may carry `requestExtras`, every answer keeps the provider's finish reason,
and the run record keeps each delivered text.

Release 0.3.3 (2026-12-02) prepares round I2, acceptance 1 with the owner's model
(`docs/inference-operation.md` 10, `docs/decisions.md` 33): `deploy-inference.js --add-version`
registers a new version of the profile with a new set; `scripts/model-answer.js` is the worker's
model step; and `pouw inference commit` builds and checks its record before it sends, correcting a
0.3.2 defect that lost the salt of an answer whose amount had a fraction.

Release 0.3.4 (2026-12-02) adds the records of round I1 (`evidence/i1/`, its manifest as
`deployments/finchain-sepolia-i1.json`) and corrects two things the round found
(`docs/decisions.md` 34): `pouw inference commit` takes the tender's task document with `--task`,
held to the task hash the tender binds, so that the envelope names the demander's request id,
which the command line's envelopes had left empty; and the operation package reads a tender's id
from its record by a relative path. Row L102; the rehearsal 88 checks.

Release 0.3.5 (2026-12-02) follows the first attempt of round I2, whose five commitments were
never revealed because the reveal window closed while no one was at the terminal
(`docs/decisions.md` 35): `scripts/inference-round.js` runs a round as one process that waits
for the verifier's deadlines itself; `pouw inference recover` releases a delivery that can no
longer be decided, cancels the tender and reclaims its escrow; and an envelope states that the
counter is a stand-in and, only for a stand-in's delivery, that no model produced the output
(0.3.4 and earlier made one statement of both, false for a model's delivery). The rehearsal 91
checks.

Release 0.3.6 (2026-12-03) adds two read-only views for showing the work: `scripts/chain-watch.js`
prints each block of one or more chains as it is made, with the safe and finalized heads behind
it, and `scripts/pouw-live.js` prints where a PoUW deployment stands - the profiles in force and
every epoch's receipts, GMU and seal - with the last round's tenders. The rehearsal 92 checks.

Release 0.3.7 (2026-12-03) adds the records of round I2 (`evidence/i2/`, the manifest of version 2
as `deployments/finchain-sepolia-i2.json`): the first round in which a model's answers, five of
five, were settled by the reference and confirmed (`docs/decisions.md` 37). No code changed.

Release 0.3.8 (2026-12-03) prepares phase 1 of PoUW on the Finchain mainnet
(`docs/mainnet-operation.md`, `docs/decisions.md` 38, A91). The mainnet has no ERC-8414 contract:
`scripts/build-erc8414.js` builds the standard's reference contract from the pinned copies the way
its own repository does, and the runtime code comes out byte for byte that of the covenant World's
contract on Finchain Sepolia; `scripts/deploy-task-token.js` deploys it and `deploy-v2.js
--task-token` points a deployment at it. The mainnet configuration, an envelope statement for a
bounty off a test network, and the endpoint's head age in the chain reading complete it. Rows L103
and L104; 219 tests; the rehearsal's part 6 runs the package's sequence, 98 checks. Nothing is
sent on a public chain.

Release 0.3.9 (2026-12-06) adds the records of phase 1 on the Finchain mainnet (`evidence/p1/`,
the manifests as `deployments/finchain-mainnet-p1.json` and
`deployments/finchain-mainnet-p1-inference.json`): the ERC-8414 contract, ledger v2 and the
profile deployed on 2026-12-05, five tenders at 0.0001 ETH answered by the model and all five
settled and confirmed in epoch 2, the G0 job in epoch 3, both epochs audited at a finalized block
(`docs/decisions.md` 40). It pins the `ws` package that `ethers` brings to 8.23.1, outside a
published advisory (P128); no file of the repository changed otherwise. 219 tests; the rehearsal
98 checks with the pin.

Release 0.4.0 (2026-12-07) builds PQ-3 (`docs/pq3.md`, `docs/decisions.md` 41): the ETHFALCON
verifiers copied byte for byte under `third_party/ethfalcon` and built into `build/pq`, a signer
built from the reference C sources (`tools/pqsign`), the work account `PQWorkAccount` beside the
frozen contracts, and its run on the in-process network - work under ECDSA, under ETHFALCON key A
and under key B, the old credentials refused, the receipts and the rewards once, the gas of each
step. A provider configuration can withhold the provider, the model and the endpoint from every
record meant for publication, which then carries a salted commitment (P130,
`docs/inference-operation.md` 12). 227 tests. Nothing is sent on a public chain.

Release 0.4.1 (2026-12-07) adds `scripts/pq3-run.js`, PQ-3's operation on the R2b deployment on
Finchain Sepolia: the steward funds a relayer made for the run and admits the account, the demander
of round I1 pays three tenders, and the account works under ECDSA, key A and key B in three epochs
one after another; the record holds the checks and the costs with each receipt's L1 data fee
(`docs/pq3.md` 7, 8, P131). 228 tests.

Release 0.4.2 (2026-12-08) records PQ-3's run on Finchain Sepolia of 2026-12-07 (`evidence/pq3/`,
`docs/pq3.md` 9, `docs/decisions.md` 41.6): every condition held at block 1124981, in epochs 98,
102 and 103; `test/pq3.evidence.test.js` recomputes each authorization of the record. The scripts
that wait for epochs or deadlines, `pq3-run.js` and `inference-round.js`, ignore a hangup
themselves and in the Node.js processes they start, which `nohup` does not achieve (P132). 235
tests.

Release 0.4.3 (2026-12-08) records the advisor's review of PQ-3 and the owner's adoption of the
order of the next work (`docs/decisions.md` 42, A94). It drafts the Tokenomics version 0.1 for
review (`docs/tokenomics.md`, P133 to P141): first PQ-1 - an entitlement belongs to an address and
carries over a change of credential or a recorded succession, and is claimed once - then the
units, roles, flows and work types kept apart, a budget fixed before it is split, FCT's functions
and governance's boundaries, packages and financing apart from protocol rewards, and stress tests
with example numbers. It writes round R3's operation package for its worker (`docs/r3-operation.md`)
with the steward's part as a script (`scripts/r3-steward.js`, P142). 238 tests.

Release 0.4.4 (2026-12-10) records the node-economics round the owner brought on 2026-12-10 - the
comparison with Ethereum under proof of stake, the advisor's six principles, the twelve-role
matrix, infrastructure procurement, the fee-vault audit and the deliverables ECO-1 to ECO-4, with
the correction that PoUW rewards every verifiable useful contribution and not infrastructure
alone (`docs/decisions.md` 43, advisor recommendations pending the owner's adoption) - and
delivers ECO-1 (`docs/role-payment-matrix.md`, P143 to P148): what PoUW rewards in four classes
of value, the Role & Payment Matrix, the Contribution & Reward Matrix, the trace test and the
economic records of R3, M6 and the twenty-node test. ECO-2 is delivered to the finchain
repository. 238 tests.

Release 0.4.5 (2026-12-10) records ECO-2's first run on the Finchain mainnet (`docs/decisions.md`
43.4): in 21.5 days the chain's four fee vaults collected 0.0000387 ETH, none withdrawable, while
the batcher, the proposer and the challenger spent 0.371 ETH on L1 - chain base revenue is zero
for any budget, and the chain runs on the owner's capital. 238 tests.

Release 0.4.6 (2026-12-10) records the advisor's ruling on ECO-2 (`docs/decisions.md` 43.6) and
delivers ECO-3 and ECO-4 (43.7, P149 to P155). ECO-3 (`docs/infrastructure-services.md`,
`specs/infra/1/`, `client/lib/infra/acceptance.js`): RPC, state verification at fixed blocks, a
standby with drills and an audit as purchasable work, each judged against the purchaser's own
reference and probers, one operator and one failure domain counted once, a fixed budget split by
accepted units under a cap per operator - never a node for being online. ECO-4: revision 1 of
`docs/tokenomics.md`, with what PoUW rewards, the six principles, the chain's revenue as measured,
the three ledgers, five more stress scenarios, a change table and the parameters left open.
243 tests.

Release 0.4.7 (2026-12-11) records the owner's adoption of four items (`docs/decisions.md` A95):
G1 to G6 with the four classes of value, ECO-1's framework, PQ-3's closure with P132, and option A
for the mainnet. It carries out the advisor's review of release 0.4.6 (44.1). ECO-3's profile
version 2 (`specs/infra/2/`, `client/lib/infra/records.js`, `client/lib/infra/acceptance.js`): an
observation counts only in an attestation every prober of the order signed for this order and
this provider; the order publishes commitments to its reference answers, and an answer counts when
committed and received before commitBy and opened after the reveal; RPC needs enough checkable
samples; units are counted on operators or on instances the purchaser verified, never on addresses;
a takeover is authorized only by an authorizer's signature for its provider, target and action.
The advisor's counterexamples are rows L112 to L116 of the test matrix. It remains an off-chain
experimental prototype, not the acceptance of a real payment. The Tokenomics revision 2
(`docs/tokenomics.md` 4.2, 4.3): public procurement as the provider's revenue, the treasury's
expense and no external demand for the network; the route of three stages and five segments
against contributions, procurement, costs and income lines. 248 tests.

Release 0.4.8 (2026-12-11) takes in the advisor's review of release 0.4.7 (`docs/decisions.md`
45). ECO-3: when an order wants one provider per failure domain, an operator's instances in one
domain count as one and the counted set is a largest set of entities each holding a domain of its
own, so that a place taken in another's failure domain gains nothing; an answered probe without a
latency counts as slower than the bound; one provider brings one evidence; the purchaser's
timestamps are named as the purchaser's word (`docs/infrastructure-services.md` 3, 6; rows L117 and
L118). Round R3: a second worker, Victor Zhou, under a round file of his own
(`deployments/finchain-sepolia-r3-w2.round.json`) with the first worker's demander, epochs and
operator - the two workers under the project's common control, their nodes no condition of the
round (A96, L119). The weekend's epochs are bound after the policy is read on E05. It records the
rehearsal of release 0.4.7 from a clean copy of `main`. 251 tests.

Release 0.4.9 (2026-12-11) is a design release: the owner's strategic alignment with his
advisor, adopted as the program (`docs/decisions.md` A97, 46) - PoUW as Proof of Useful Work, the
network in Stage 1A, the order M6, the first independent customer, 1B, Tokenomics v0.2, a capped
FCT pilot - and the M6 package (`docs/m6-ai-node.md`, P165 to P172): the unit defined as Node +
FOGA + Agent(Model) + PoUW work interface; two integration units, E05 and Node-C; what exists and
what is new in each part; the adapter as FOGA's optional `pouw` module against a frozen
`specs/cell-adapter/1/` this repository will publish, with the authorization path by allow-list
pairs, configuration, admission and direct entry; the task-URI payload and the served envelope;
the plan, acceptance checklists and tests of M6-0 to M6-4; the first task on the i2 deployment
with a wrong-reference fixture. Round R3 is demoted to an auxiliary line, its files unchanged.
Nothing is built in this release; questions Q34 and Q35 were open for the owner (ruled with
release 0.5.0, A98). 251 tests.

Release 0.5.0 (2026-12-14) builds the first part of M6-1, the finchain-pouw side of the adapter
(`docs/m6-ai-node.md` 5.2; `docs/decisions.md` 47; P173 to P176): `specs/cell-adapter/1/`, the
specification a FOGA cell - or any worker on another machine - is built against, frozen from this
release: the deployment's reads, the readiness of an account, the task payload a tender's URI
carries (`task-uri.schema.json`), the worker's flow with every encoding, the served envelope, the
records, and `vectors.json` written by `scripts/cell-adapter-vectors.js` from the development
fixtures and fixed stand-in inputs, with six ABI fragments copied from the client's own. The
client gains `pouw cell-check --account` (read-only, one block: admission, operator, guard, the
profile in force, the account's revision-3 views, the two allow-list pairs by selector, the
balance; exit 2 on a finding), `inference demand --publish data|<https base>` (the payload in the
URI, under an 8192-byte cap, or served), `inference task <tokenId>` (the payload read as a worker
reads it and checked against the task hash, the verifier's root and the specification) and
`inference confirm --envelope-url` (the envelope fetched from where the cell serves it; file or
URL, its hash must be the one revealed). `MockFogaCellAccount` stands in for the account in the
tests: through its `execute` the operator key commits and reveals under the specification's
encoding and the account is paid (L120 to L123). No contract of the deployment changes; FOGA's
side of M6-1 is the next delivery, in the `foga` repository. The owner ruled Q34 and Q35 as
suggested on 2026-12-14 (A98): `cell-b` to the current FOGA release at M6-0, the Node-C cell
born now, both units under operator 1. 255 tests.

Release 0.5.1 (2026-12-14) begins M6-0 (`docs/decisions.md` 48; `docs/m6-ai-node.md` 5.1). The
owner's first read on E05 - `pouw cell-check` of `cell-b` at the finalized block 1387621 - is
kept as he made it in `evidence/m6/m6-0-cell-b-cell-check.json`: admitted, operator 1, the guard
bound, the profile in force, revision 3, one key as owner, operator and guardian, the
`submitFulfillment` pair allowed and the `reveal` pair not. He keeps the one key for M6 (A99), so
the check gains the one-key rule: an account whose owner and operator are one key acts as its
owner and the allow-list, validity and cap are recorded, not findings (`specs/cell-adapter/1` 3).
`scripts/cell-admit.js plan|send` is the steward's part of M6-0 for a cell account - admit,
declare under an operator and bind the deployment's cell guard, each only where the policy does
not have it so for the next epoch, only with `--yes`, journaled and never twice (L124). The RPC
of E05's node is bound to the host's private address, which 5.1 now says how to find. 256 tests.

Release 0.2.7 (2026-11-30) corrects release 0.2.6 on the eight groups of the advisor's review
of it, V026-01 to V026-08 (`docs/decisions.md` 29), and builds nothing else. The tools of round R3:
every step that sends under `--round` is held to the round at the moment before its first
transaction - the file filled in, the party of record, the epoch, the parameter values by hash,
the admission and operator, the tender contract and the tender fixed - with nothing sent
otherwise and the constraints in the record (P103); `pouw round-check --phase review` is the check
of a finished round for its audit, which the hosted workflow now runs first; a tender step is done
as that step defines it - a mint gone on from with `--resume` by its transaction, a deposit by
this key's event and none into a complete tender, a submission the same result and a new attempt
after a rejection (P104); a payment's state is read from the events of its own accepting
transaction, never from the address's aggregate credit. The production components: the recount
decides each dimension on its own and binds the rule, the evaluator, the limits, the counter and
the input serialization by content (`finchain-pouw.recount/2`, `finchain-pouw.envelope/2`;
P105); a delivered result is read strictly and the published schemas are enforced keyword by
keyword, members the object's own, numbers compared exactly (`client/lib/json.js`,
`client/lib/jsonschema.js`; P106). The economic records: a request counted once and a conflict
counted nowhere, both sides of an internal payment offset, test payments and unattributed revenue
apart, nothing derived from a missing or unconverted figure, the entity's own deliveries the
denominator (P107). Eight tests, the rows L78 to L85, each the advisor's case written as a
regression; five rows rewritten; 32 changes that should break the tests, all killed; the rehearsal
gains a part that runs the R3 tools at the command line, 72 checks. No contract, compiled
interface or build changes; the release deploys, signs and sends nothing.

Release 0.2.6 (2026-11-30) builds, in three groups that are reviewed apart (`docs/decisions.md`
28). The tools of round R3: a round file (`deployments/finchain-sepolia-r3.round.json`, schema
`finchain-pouw.round/1`) that binds the deployment of round R2b by its manifest's SHA-256, the
chain, the ledger, the tender contract and the parameter version with every value, and that the
client takes with `--round`, its records then carrying the round's labels and naming it; `pouw
round-check`, the read-only check of a round at one block in two phases - the parties'
admissions and operators for each of its epochs as the policy's log registered them, in force or
planned, the parameter values hashed, the steward, and in the second phase the tender itself;
`pouw tender mint`, `fund`, `submit`, `accept` and `read`, both sides of a tender as commands,
each sending nothing that is done, with accepted and paid recorded apart; and the hosted
workflow's `round` input (`docs/ledger-v2.md` 13.3). The components of the first production
increment that do not depend on the model: the specification of `g1.inference` version 1 -
instruction, output schema, canonical forms, six development fixtures, measurement rule version
1 (`specs/g1.inference/1/`)
- with the task identities, the evaluator C1 to C3, the measurement interface and its labelled
stand-in, the evidence envelope and the recount (`client/lib/inference/`). The economic records
beside the ledger: the work record, the operating report and the rules of consolidation
(`specs/economics/1/`, `client/lib/economics/`). Eleven tests, the rows L67 to L77. The advisor's
corrections of release 0.2.5 are applied; its assessment of the next stage is recorded. No
contract, compiled interface or build changes; the release deploys, signs and sends nothing.

Release 0.2.5 (2026-11-29) is a release of design. It records the owner's adoption of round R2b's
technical acceptance, of P83 and P84 and of the next stage (`docs/decisions.md` A89), and designs
that stage's two lines, in parallel: round R3, a third party as a worker on the deployment of round
R2b, with a round file of its own, a check of the new state before it, a new test tender and a
steward kept within a stated pilot (`docs/r3-plan.md`, and a guide for the third party,
`docs/r3-onboarding.md`); and the build of the first production increment - what waits for the
model and what does not, the life of a fixture, an answer bound to its worker before it is seen,
what a hashlock decides, the module with its audit, the operating report
(`docs/production-increment-1.md`). Its choices of form are P85 to P97. No code changes.

Release 0.2.2, with design revision 0.2.2 (2026-11-28), closes the three points the advisor's
review of 2026-11-28 found still open in 0.2.1, each reproduced there first (`docs/decisions.md`
23). A deployment whose journal cannot be written stops and lists every transaction it took on the
standard error, where each event of the journal is shown first. The start of the tenders' log is
held to the ERC-8414 contract's own history - no code before it, or its creation transaction -
and is reported as not verified otherwise. A direct entry is labelled by its evidence: by the
participant's key, by the participant's account, or not known. `pouw check-permit` checks a
signed permit read-only at one block, as the ledger checks it when its delegate sends. With it
comes the operation package of round R2b on Finchain Sepolia - configuration, roles, transactions
and fees, preflight, runbook, expected figures, acceptance table and recovery - rehearsed on a
development network. The probe's first record is now confirmed to be the host's file, byte for
byte. No contract of the ledger, compiled interface or build changed; nothing is deployed, signed
or sent.

Release 0.2.1, with design revision 0.2.1 (2026-11-27), corrects what the advisor's reviews of
releases 0.1.10 and 0.1.11 found - eight groups, each reproduced on release 0.1.11 first
(`docs/decisions.md` 22). A full signing record is read by its form alone, so a record whose
typed data is null or empty is not read through the message beside it, by the audit or by the
client. Before any transaction, the deployment holds every parameter version and profile to what
the policy takes and the built-in modules can do; a journal, created before anything is sent,
writes down each transaction when it is taken and its outcome after it, so that one whose answer
was lost is named and not sent again blindly. The check of a manifest holds each contract to the
transaction that created it, each log start to its contract's block, and the guards to every
binding the policy made. The probe asks for its block's hash again at the end, refuses an
account whose registry cannot be read, and reports a call's gas, its success with the bound and
its answer apart. The first probe record of the cells of OG and cell-b is kept as an initial
observation, read again by the advisor on the same endpoint; the corrected probe runs in the
preflight of round R2b. In the client, before the epoch is opened, the audit job asks the ledger
without a transaction what it would refuse, and checks that the function of the profile in force
is AuditV1 bound to this ledger, by its code and not by the profile's name; a refusal after the
opening says that the opening was sent. Every transaction of a run is written down when the
endpoint takes it and again with its outcome, and the receipt is held to what the client
computed. The run record keeps what the run was given apart from the receipt's own route,
sender, permit and origin, and the signer a permit's record declares apart from the key that
signed it. The place of `--out` is taken before anything is read or sent. From this release the
packages are numbered from 0.2.1 (A88). No contract of the ledger, compiled interface or build
changed - two stand-ins that only the tests deploy did; nothing is deployed on a public chain.

Release 0.1.11, with design revision v0.1.19 (2026-11-27), is the client for a v2 deployment
(`docs/decisions.md` 21). The client's commands take a v2 manifest: `status`, `verify`, `audit`
and `seal`; `work` and `bridge` send for the key itself or, with `--permit`, as the delegate a
participant's permit names - the record that `scripts/sign-permit.js` wrote where the
participant's key is. What the ledger or the adapter would refuse is meant to be refused before
anything is sent (narrowed in 0.2.1 to what is known when the client asks, with the opening of
an epoch a transaction of its own). Each run can leave a record that keeps participant, sender
and origin apart and is labelled `delegated-by-owner-permit` or `direct-by-key`; it is no
evidence of which program decided to do the work. An audit that agrees but left receipts
undecided has an exit status of its own. Every output on a v2 manifest is a new file. No
contract, no compiled interface and no build changed; nothing is deployed on a public chain.

Release 0.1.10, with design revision v0.1.17 (2026-11-26), is the deployment of ledger v2 as
local development, as the owner's ruling A87 has it (`docs/decisions.md` 20). v2 gets its own
copies of the audit function and of the seed sources, compiled inside its boundary and held by a
test to the kernel's text and answers. `scripts/deploy-v2.js` deploys v2 from `build/v2/`; its
manifest names every contract with its code, where each log starts, the guard of each contract
account with the guard's code hash, and the deployment it supersedes; the check of a deployment
against its manifest and the audit both read that manifest. The rehearsal makes such a
deployment with the command. `scripts/cell-probe.js` reads, without a key and without sending,
what the cell guard would answer for each contract account and the gas of the guard and of the
signature check against the ledger's bounds; on 2026-11-26 it was run against the cells of OG
and cell-b on Finchain Sepolia, and in the recorded calls the guard allowed both operations and
the account refused a foreign signature within the gas each call was given (corrected in 0.2.1).
Three residual cases of the reading of full signing records are closed. No contract of the
ledger and no compiled interface changed; nothing is deployed on a public chain, no participant
key was read and no operational permit was signed.

Release 0.1.9, with design revision v0.1.16 (2026-11-26), is the second correction of the audit
of ledger v2, after the advisor's review of 0.1.8 (`docs/decisions.md` 19): a profile version
that the policy replaced while it was still ahead is replayed as the policy replays it, instead
of being refused as a gap in the log; a full signing record given to the audit is read as it
is, its structure checked before its digest, and one that would need repair is unusable. The
same revision records the owner's adoption of the advisor's recommendations on P71 to P76, P69,
Q33/P70, Q32 and P68 (A87): Q32 and Q33 are ruled, and the deployment of v2 is the next
delivery. No contract, no compiled interface and no build changed.

Release 0.1.8, with design revision v0.1.15 (2026-11-26), is the small correction that the
advisor's functional review of 0.1.7 asked for (`docs/decisions.md` 18): the audit reads the
policy's log from the deployment's first block and refuses a log that does not reach back to
what it needs instead of auditing a shorter history; a transaction that is the entry's own call
is held to its receipt in full, and an invalid permit in it is a difference, not a missing one;
a signing record given to the run is read by its own domain and types, and one for another
chain or ledger, or one that contradicts itself, is listed and not used. The mutation runner
reads its verdicts from the test summary alone. Three tests are added and one bounds the gas of
its refused transactions. No contract, no compiled interface and no build changed.

Release 0.1.7, with design revision v0.1.14 (2026-11-25), is the first part of the client for a
v2 deployment (`docs/decisions.md` A86, section 17): the audit of an epoch of ledger v2, as a
library (`client/lib/audit2.js`) with its record (`client/lib/report2.js`). At one block it
re-decides every receipt whose work it can read again, holds each delegated receipt to its
permit - read from the delegate's own transaction, or given to the run - and compares every
figure with the ledger. What it cannot read again it lists as undecided, apart from the
differences. It is not yet a command: the commands take a manifest, and the manifest of a v2
deployment comes with the deployment. No contract, no compiled interface and no build changed.

Release 0.1.6, with design revision v0.1.12 (2026-11-25), gives ledger v2 a compiler of its own
(`docs/decisions.md` A82, section 16). Everything under `contracts/v2` is compiled by solc
0.8.39 and imports nothing from outside that directory; the kernel is compiled by solc 0.8.24
as before, and its six builds under `build/` are unchanged, byte for byte. Both compilers are
packages that the lock file pins, so `npm ci` installs them and nothing is downloaded at build
time. The builds of v2 are under `build/v2/`, with a record of how they were made and a record
of what the compiler's own list of known bugs held for that compiler on the day it was read.
`npm ci && npm run export-abi` writes the same bytes again. No rule of the ledger and no
compiled interface changed.

On 2026-11-25 the client of release 0.1.5, on a hosted runner and with no key, checked and
audited the deployment of round R2a on its public endpoint, at one finalized block, and found
every figure of the round (`evidence/hosted-ci-4/`). That run is a check of the client; it
reopens nothing of the round.

The contracts of the kernel and their committed builds are unchanged, byte for byte. Round R2a
ran from software 0.1.3, and its records stay as made.

Design revisions v0.1.4 to v0.1.9 (all 2026-11-24) are revisions of the documents; v0.1.9 also
adds the records of round R2a. None of them changed the software. The runbook's normal-path
command blocks stay unchanged; its fallback and evidence instructions are made explicit.
v0.1.4 records the alignment of the owner and the advisor on the production line - model-token
generation as the first production commodity, the economic stages, the three operating
dimensions, the complete AI Node, production roles, evidence, procurement and payment - and adds
the plans for carrying it out. v0.1.5 applies the review of those plans: the measurement, the
rules that count a task unit once, the state of a purchase and the budget of an agent, the staged
acceptances, and the pinned revision of ERC-8506 the records follow. v0.1.6 applies the review of
v0.1.5: the advisor's recommendations are recorded as recommendations until the owner adopts
them, and four conventions are written exactly - what a content key is made of and which
confirmation takes the one counting of a task unit, the attempts inside a purchase, work facts
beside receipts, and the one linked chain of evidence that closes the first production milestone.
v0.1.7 applies the review of v0.1.6: the fallback of the runbook of round R2a is worded exactly -
which epochs the round works in, which epochs are audited, when the budget first halves - and two
points are written into the plans for the next implementation. v0.1.8 records the owner's
adoption of the advisor's recommendations on the thirteen questions of the production line (Q17
to Q29; `docs/decisions.md` A70): the plans are approved as design. Nothing of the production
line is built.

This consolidated v0.1.8 also brings the remaining document clarifications together
(`docs/decisions.md` 6.8): the full halving schedule; the same-deployment and actual-epoch rules
for audits; and the distinction between adopted design, pending implementation choices and
acceptance that has not run. Q16 is partly settled through Q26; the current R2a hosted audit
continues under P38. No new ruling or software release is made by this consolidation.

v0.1.9 records the run of round R2a and the review of that run (`docs/decisions.md` A72, 6.10):
the records of the round and their index, the first runs of the tests and of the independent
audit on a hosted runner, and the condition on the finality of the close records, which the
runbook and the acceptance of round R2 now name. It also records the review of v0.1.7 and where
the consolidated documents of v0.1.8 came from (A71, 6.9). At evidence commit `b53e52f`, acceptance
was still pending. The dated close-status addendum records the advisor's subsequent technical
acceptance (`docs/decisions.md` 6.11). This documentation update changes no software, deployment,
raw evidence or open owner decision.

## What this repository is for

| Repository | Responsibility |
| --- | --- |
| `finchain` | The EVM Layer 2: OP Stack configuration, deployment, operation, the covenant World, manifests and running evidence. It integrates verified PoUW versions, configurations and deployment evidence; it does not develop the PoUW economics. |
| `foga` | The autonomous AI cell (Finch OG Agent): an independent implementation that runs on any EVM chain. A cell takes part in PoUW as its Cell Account, by a route that keeps its key inside its own software (`docs/decisions.md`, A37), and never depends on this repository or on Finchain. |
| `finchain-pouw` (this one) | The PoUW work protocol: Genesis Mining, work receipts, the GMU contribution ledger, epoch rewards, later SIG, IPC and the FCT economy, with a reference implementation and its tests. Protocol independent, chain-native integration. |

The protocol is written to be chain-neutral: no chain id, FOGA identity or FCT address is hard
coded; a deployment is described by a manifest. Finchain is the first complete reference chain,
not the only chain that may adopt the protocol.

## What is here

```
contracts/             the kernel
  GenesisPolicy.sol      the epoch clock; versioned profiles and parameters; admissions, operators; the pause
  GenesisLedger.sol      receipts, GMU, the epoch's allocation as a view
  TenderAdapter8414.sol  reports a settled ERC-8414 submission; only the tender's owner can call it
  functions/AuditV1.sol  the first G0 function: the audit of the previous epoch
  seed/                  where an epoch's seed material comes from (any EVM chain; OP Stack)
  interfaces/            the kernel's interfaces and the part of ERC-8414 it reads
  testing/               contracts used by the tests and the rehearsal only
  vendor/erc8414/        the ERC-8414 reference contracts, pinned byte for byte, as test fixtures
  v2/                    ledger v2, beside the kernel: deployed for round R2b; interfaces frozen;
                         compiled apart from everything else, by solc 0.8.39
    interfaces.frozen.json   the record of the frozen interfaces, held by a test
    GenesisPolicyV2.sol      the policy with the operator cap, the task-unit rule and guard bindings
    GenesisLedgerV2.sol      permits checked at each use, operator aggregation, facts and receipts
    TenderAdapter8414V2.sol  a fact by anyone; a confirmation by the owner or its delegate
    guards/FogaCellGuard.sol an optional guard for FOGA cells; nothing of the kernel names it
    pq/PQWorkAccount.sol     release 0.4.0, beside the frozen set: the work account of PQ-3, one
                             address under an ECDSA or ERC-7913 credential that it can rotate
    inference/               release 0.2.9, beside the frozen set: InferenceVerifierV1 (the profile's
                             acceptance authority: commit, reveal, the reference) and InferenceModuleV1
                             (its receipts to the ledger), with MerkleV1 and the interfaces they read
    external/                v2's own copies of the three kernel interfaces it calls
    testing/                 fixtures of the v2 tests; never deployed
build/                 the deployable contracts of the kernel as compiled: what a deployment is made from
  v2/                    the same for ledger v2, by its own compiler, with build-record.json and
                         known-bugs-check.json
  erc8414/               release 0.3.8: the ERC-8414 reference contract as the standard's repository
                         compiles it, its runtime code the Sepolia World's, with build-record.json
  pq/                    release 0.4.0: the two Falcon-512 verifiers of PQ-3, from
                         third_party/ethfalcon, with build-record.json
third_party/ethfalcon/ the ETHFALCON verifiers and the C reference signer, byte for byte at
                       one commit, with NOTICE, licences and SHA256SUMS; the protocol imports none
tools/pqsign/          the PQ-3 signer: keys and ETHFALCON-512 signatures; build.sh makes out/pqsign
client/                the reference client: pouw.js, lib/, abi/
  lib/canonical.js       the one byte form of a record, and its two hashes
  lib/permit.js          the three signed statements of ledger v2 as typed data
  lib/ledger2.js         the encodings and the allocation of ledger v2, off chain
  lib/audit2.js          the audit of an epoch of ledger v2 at one block; a library, not yet a command
  lib/report2.js         the record of that audit
  lib/manifest2.js       the manifest of a v2 deployment, and the check of a deployment against it
  lib/client2.js         work and confirmation on ledger v2, for a key itself or through a delegate
                         under a permit, and the record of each run
  lib/inference/         the first production profile: task identities and fixture sets, the
                         evaluator, the measurement, the envelope, the recount; and from 0.2.9 the
                         commitments and proofs (commit.js), the reference parties' steps on chain
                         (chain.js, cli.js) and the ERC-8506 mapping (erc8506.js); from 0.5.0 the
                         task payload of a tender's URI (task-uri.js) and the readiness check of a
                         cell account (cell-check.js)
  lib/jsonschema.js      the validator of the published schemas: every keyword enforced or refused
  lib/falcon.js          Falcon-512 keys and signatures, from the NIST encodings to the verifiers'
test/                  the test suite; v2.*.test.js for ledger v2, vectors/ for the typed statements
scripts/               the tooling of a deployment and a round
  sign-permit.js         one statement of ledger v2, signed off line from a key file; no network;
                         its record goes to a new file and overwrites nothing. `address` prints a
                         key's address and nothing else
  report-hash.py         the two hashes of a record, computed again from its file
  keys.js                key files for a deployment's parties, made on the host that uses them
  deploy.js              a deployment from a configuration file and build/, with a read-back
  deploy-v2.js           a deployment of ledger v2 from a configuration file and build/v2/, with a
                         read-back; its manifest and record are created and overwrite nothing
  build-erc8414.js       build/erc8414 from the pinned copies of the standard's contracts;
                         --check compares it with what is committed
  deploy-task-token.js   the ERC-8414 reference contract deployed from build/erc8414 on a chain
                         that has none, read back against the build; deploy-v2.js --task-token
                         takes its record
  deploy-inference.js    the g1.inference profile added beside a v2 deployment: its two contracts,
                         the version registered, the set's committed form published, a manifest
                         that extends the deployment's
  erc8506-records.js     the two Units and the Grade of the profile for one execution object,
                         validated against the pinned ERC-8506 schemas
  make-acceptance-set.js an acceptance set for a public round: synthetic documents, references
                         checked, fresh salts, written outside the repository with mode 0600
  model-run.js           a fixture set through one or more model providers: verdicts, reported
                         usage, latency and cost side by side, no ranking
  model-answer.js        the worker's model step for one fixture: the answer file and the supply
                         file that pouw inference commit takes
  inference-round.js     a round of the g1.inference profile in one process: tenders, model
                         answers and commitments, then reveals, decisions and confirmations, each
                         when the verifier's deadline read from the chain has passed (ignores a
                         hangup)
  build-ethfalcon.js     build/pq from the vendored ETHFALCON verifiers; --check compares it with
                         what is committed
  pq3-run.js             PQ-3 on a v2 deployment: the run's keys, the verifier, the account and its
                         admission, then three epochs of work under ECDSA, key A and key B, and the
                         record with the checks and the costs (resumable, ignores a hangup)
  r3-steward.js          the steward's part of round R3: the round's demander and worker admitted
                         and declared for its first epoch, each funded once, every transaction
                         journaled and listed (resumable)
  pouw-live.js           where a PoUW deployment stands, from the chain now: the current epoch,
                         the profiles in force, every epoch's receipts, GMU and seal, the last round
  chain-watch.js         blocks as they are made on one or more chains, with the safe and
                         finalized heads behind them (read-only, any EVM endpoint)
  round.js               an operator's round: test tenders, confirmations, audit jobs, close records
  identity-check.js      who is who on a chain whose agents are contract accounts (read-only)
  cell-probe.js          what the cell guard would answer for each contract account, and the gas
                         of the guard and the signature check against the bounds (read-only)
  cell-adapter-vectors.js  specs/cell-adapter/1/vectors.json from the client's code and fixed
                         stand-in inputs; --check compares it with what is committed
  cell-admit.js          M6-0, the steward's part for a cell account: admit, declare under an
                         operator, bind the cell guard - plan read-only, send only with --yes,
                         journaled, never twice (resumable)
  chain-reading.js       an endpoint's head age, finality lag, fee cap and data fee, and whether an
                         address's funds cover a budget of gas and transactions (read-only)
  local-run.js           the rehearsal of round R2 on a development network
  export-abi.js          client/abi, build/ and build/v2/ from the compilers' output
deployments/           the manifest format; the configuration and the manifest of round R2a
evidence/              records, as in finchain: local-run-<time>.json, and r2a/, the records of
                       round R2a on Finchain Sepolia
docs/                  decisions, architecture, the MVP specification with the production extension
                       design, ledger v2, the plans of the first production service and of the
                       supply and payment interfaces, roadmap, acceptance matrix, the runbook of
                       round R2a
.github/workflows/     the tests and the rehearsal on a hosted runner; the independent audit
```

## Run it

Node.js 20 or later, and nothing else: the two Solidity compilers - solc 0.8.24 for the kernel,
solc 0.8.39 for ledger v2 - are the solc-js builds pinned in `package.json` and in the lock
file, so nothing is downloaded when the tests run.

```
npm ci
npm test            # the kernel, the client and its audit, deployment, ledger v2; on an in-process network
npm run local-run   # the rehearsal of round R2 on a development network; writes evidence/local-run-<time>.json
```

To run the client or to deploy - a worker, a demander, an auditor or the host of a round needs
nothing else - install without the build tools: `npm ci --omit=dev` brings in `ethers` and its
dependencies only. A deployment is made from `build/`, or for ledger v2 from `build/v2/`, and
needs no compiler.

The rehearsal starts its own development node and runs round R2 on it with the commands of a
public deployment, each as a process of its own: keys, the identity check, the deployment from
the committed builds and the configuration of round R2a, the check of the deployed code, an
operator's round over a controlled self-test epoch and a standard one - behind an endpoint whose
finalized block lags, as a rollup's does - close records and audits. It then makes a second
deployment in which two contract accounts take part as themselves, and a third, of ledger v2
from its own builds, which supersedes the first, is checked against its manifest from the
outside, and is worked with the client's commands through a delegate under permits that the
signing script signed. Keys are made for the run outside the checkout and deleted after it. It
ends with `PASS` and the number of checks, and prints the epochs' tables as an auditor sees
them.

The same tests and the same rehearsal can be run on a hosted runner from a clean checkout
(`.github/workflows/ci.yml`): Actions, `ci`, "Run workflow". It first ran there on 2026-11-24,
with success; the run, its commit and its record are in `docs/decisions.md`, section 3.

## The reference client

```
node client/pouw.js status --manifest <manifest>
node client/pouw.js verify --manifest <manifest> [--out record.json]
node client/pouw.js work   --manifest <manifest> --key-file <file> [--account <address>]
node client/pouw.js bridge <tokenId> <submissionId> --manifest <manifest> --key-file <file> [--account <address>]
node client/pouw.js seal   <epoch> --manifest <manifest> --key-file <file>
node client/pouw.js audit  <epoch> --manifest <manifest> [--out record.json]
```

It speaks JSON-RPC only and runs on any machine; the endpoint is the manifest's unless `--rpc`
names another. An audit and a check of a deployment read one block - `finalized`, or the block
`--tag` names - and nothing after it, so the endpoint must be able to serve the state of that
block; where it cannot, the client stops with exit status 4 and reads no other block. A key is read
from a file on the machine that holds it - a file only its owner can read - never from the command
line, and never leaves that machine. `verify` and `audit` need no key. `verify` checks that the
code at the manifest's addresses is this repository's build and that the contracts are wired as the
manifest says. `audit` re-decides every receipt of an ended epoch from the chain's log, recomputes
the totals and every allocation, and reports each figure in which the ledger differs. Its record
names the block it read by number, hash and time, and carries two hashes of its canonical form;
`python3 scripts/report-hash.py <record>` computes them again. `work` does the same audit of the
previous epoch before it submits, and submits nothing over a difference; `work` and `bridge` first
look for the receipt by its contribution id, and send nothing when it is recorded.

A participant is the address that sends. With `--account` the client acts through a contract
account, and the worker of record - and the owner that confirms a tender - is the account, not
the key. Do not give the client a key that a running agent node also sends from: two programs
sending from one key collide on nonces, and a key beside an agent is not the agent
(`docs/genesis-mining-mvp.md`, section 5.5).

On a deployment of ledger v2 the same commands take its manifest. `work` and `bridge` send for the
key itself, or with `--permit <file>` as the delegate that a participant's permit names - the file
being the record that `scripts/sign-permit.js` wrote where the participant's key is; the key file
given to the client is then the delegate's own. What the ledger or the adapter would refuse when
the client asks is refused before anything is sent; the opening of an epoch is a transaction of
its own, and each transaction is shown when it is taken and with its outcome. `--out` writes the
run's record, which keeps what the run was given apart from how the receipt was entered; on a v2
manifest the file is created before anything is read or sent, holds the journal of the run's
transactions while it runs, and a path that exists or cannot be created is refused. `--epoch <n>`
makes `work` and `bridge` send nothing unless the chain is in epoch n. `check-permit` checks a
signed permit read-only at one block, as the ledger checks it when its delegate sends, before any
work under it; it reads no key and sends nothing, exits 3 at a block before the genesis and 4 when
the endpoint cannot serve one of its reads. `audit` exits with 5 when the audit
agrees with the ledger but left receipts undecided
(`docs/ledger-v2.md` 13.2).

## What the rounds show, and what they do not

Round R1 shows that the loop Work -> Verify -> GMU -> Epoch -> Test Reward runs end to end, that
an epoch closes without anyone supplying a figure, and that a party with no role can recompute
every receipt, total and allocation from the chain alone. Round R2a adds that what is deployed on
a public chain is this repository's code, and that another environment - a hosted runner, with
the same reference client and the same public endpoint - recomputes every figure from the
finalized chain. That is another run, not another implementation and not another source of the
chain's state. The round's records are under `evidence/r2a/`; the advisor's technical acceptance
is recorded in `docs/decisions.md` 6.11. R2b and production retain their own acceptance scopes.

Neither shows computation (an accepted G0 receipt is evidence of presence and of a conforming
submission), demand (a settled tender is evidence of a settlement confirmed by its owner; the
parties of the rehearsal and of round R2a are one party, and its tenders carry no task), an agent
(round R2a is worked by wallets an operator holds; no cell takes part), the absence of
self-dealing (the rule reads a tender as it stands when it is bridged), resistance to one party
holding several admitted addresses, an unpredictable seed, or an economy. Test points are the
value of a view function: nothing is issued, held or claimable, and they carry no right to any
future asset. `docs/acceptance-matrix.md`, section 10, has the full list.

## Documents

| Document | Content |
| --- | --- |
| `docs/decisions.md` | Approved rulings; the two reviews of the kernel and how each ruling was applied; the alignment of 2026-11-24 and the reviews of design revisions v0.1.4, v0.1.5 and v0.1.6, and how each is applied; the owner's adoption of the advisor's recommendations on Q17 to Q29; this repository's proposals, each open to a veto; the questions put to the owner, open and adopted; illustrative figures |
| `docs/architecture.md` | Position; the first production commodity and what is implemented against what is future design; the economic stages and the three operating dimensions; actors, production roles and the complete AI Node; modules as built and future responsibilities; identity and admission; interfaces between the repositories; data flow, the three records, GMU and SIG, the ledgers; the trust and abuse model; chain neutrality |
| `docs/genesis-mining-mvp.md` | The specification of what is built (sections 1 to 12): data, the life of a receipt, the two profiles, GMU, epochs and the allocation, the complete rules for duplicates, lateness and versions, the audit. The designs kept for what is deferred (13). The production extension design and its proposed acceptance (14, 15): not implemented |
| `docs/ledger-v2.md` | Ledger v2 as built on a local network: participant, sender and origin; the permit and the two statements that end one; the check at each use; guards; ending permits and taking a key's signing right away; the receipt and the order of the reasons; the operator cap; work facts and confirmations; the authority at settlement; the frozen interfaces, with every encoding, and what the freeze leaves open; the client's audit at one block, and its audit of an epoch of ledger v2; the test matrix with its results; what is not built |
| `docs/production-service.md` | Plan, adopted as design (A70) and not built: the first production profile - its task class, published checks and enumerated task units; the pinned choices; the evidence envelope, the three identities of a piece of work with the task description behind the content key, and the pinned revision of ERC-8506 its records follow; the measurement rule; the evidence class of every claim; the contribution record and the rules that count a task unit once; three forms of supply under one profile |
| `docs/supply-and-payment.md` | Plan, adopted as design (A70) and not built: the records a worker's side keeps for supply, purchasing policy, purchases and funding; the three parts of a purchase's state - payment, service credit, adjustments - with the attempts under a purchase, and what settlement means per channel; the budget book of an agent's purchases and the recovery after a crash; failure and recovery; the customer's payment; the operating report; the later adaptations |
| `docs/roadmap.md` | What is reused, what is new, the rounds R0 to R4, round R2 as two acceptances and the figures round R2a must show; economic stages beside engineering numbers; the first production increment, the staged acceptances after it and the linked chain of evidence that closes the first production milestone; the later increments and the order |
| `docs/acceptance-matrix.md` | Every acceptance row with its state and its test; the rehearsal's checks; when round R2 is accepted; what the rounds prove and do not prove; the staged acceptance of the production extension, every row planned and not run |
| `docs/r2-runbook.md` | Round R2a on Finchain Sepolia, one command at a time, with the clock and what to do when something goes wrong |
| `docs/r2b-operation.md` | Round R2b on Finchain Sepolia: the operation package, its steps and their waits, the funds check, the expected figures and the acceptance table B1 to B8 |
| `docs/mainnet-operation.md` | Phase 1 of PoUW on the Finchain mainnet: the ERC-8414 contract from its build, ledger v2 and the profile beside it, a round and a G0 job, two epochs audited; the endpoint, the roles, the cost, the steps and the acceptance table |
| `docs/inference-operation.md` | Round I1 on Finchain Sepolia: the g1.inference profile beside the R2b deployment, worked for one epoch with the stand-in; roles, transactions and gas, steps, acceptance table (release 0.3.1, for the owner's ruling) |
| `docs/pq3.md` | PQ-3 of the post-quantum round: the scheme and its source, the work account, the path the work takes, the signer, the run on the in-process network, the costs measured, the run on Finchain Sepolia |
| `docs/r3-plan.md` | Round R3, a third party as a worker on the deployment of round R2b: the design - the parties, the round file, the budget, the state checked before, the tender, the steward's scope, the audits and the acceptance table proposed. Not an operation package |
| `docs/r3-onboarding.md` | A guide for the third party of round R3: what it needs, what happens, what the steward can do, what is published |
| `docs/m6-ai-node.md` | M6, the PoUW base unit, the integration design and implementation package of release 0.4.9: what the unit is and is not, the two integration hosts, the capability and gap matrix of Node, FOGA, Agent(Model) and PoUW, the interfaces and authorization paths of the adapter, the plan and acceptance of M6-0 to M6-4, the first end-to-end task on 85422, what waits |
| `docs/r3-operation.md` | Round R3's operation package for its two workers, employees of the project under its common control: what the round shows and what it does not, the fixed versions, the parties and the values bound into the two round files, the fourteen steps from a worker's key to the records and where the second worker's differ, a worker's computer, the acceptance table, what goes wrong and what the round changes nothing of |
| `docs/tokenomics.md` | Tokenomics version 0.1, revision 2, a draft for review: what PoUW rewards and the six principles, then PQ-1 as chapter 1 - entitlements across a change of credential or a succession, claimed once - then units, roles and flows, work types accounted apart, the incentive budget, FCT's functions and governance's boundaries, packages and financing apart from protocol rewards, losses, abuse, stress tests with example numbers, parameters and who sets them; the chain's own revenue as measured; the three ledgers; public procurement in three views; the route of three stages and five segments; the change table and the parameters left open |
| `docs/role-payment-matrix.md` | ECO-1: what PoUW rewards in four classes of value and two mechanisms with separate books; the Role & Payment Matrix of twelve roles with where each work fact is recorded, who pays on what basis, incentive eligibility and cost attribution; the PoUW Contribution & Reward Matrix by class; the trace test; the economic records of R3, M6 and the twenty-node test; what ECO-4 changes in the Tokenomics draft |
| `docs/infrastructure-services.md` | ECO-3: infrastructure services as purchasable PoUW work - RPC, state verification at fixed blocks, a standby with drills, an audit - with each one's commitment, reference, acceptance rule and unit; the order, evidence, attestation and reveal records and the signatures that bind them; the acceptance, its counting on operators or verified instances and the split of a fixed budget; the scenarios tested, the advisor's counterexamples among them; what version 2 does not do |
| `specs/cell-adapter/1/` | The cell adapter specification, version 1 (M6-1, frozen from release 0.5.0): what a FOGA cell or any worker on another machine reads, computes and sends to take a tender of the g1.inference profile - the readiness of an account, the task payload (`task-uri.schema.json`), the flow, the served envelope - with six ABI fragments and the vectors (`vectors.json`, written by `scripts/cell-adapter-vectors.js`) |
| `specs/g1.inference/1/` | The specification of the first production profile, version 1: the instruction, the output schema, the canonical forms (`canonicalization.md`), the commitments of the on-chain path (`commitments.md`), the development fixtures, measurement rule version 1 with its stand-in counter, and the ERC-8506 records written for the stand-in (`erc-8506/`) |
| `specs/erc-8506/2b62b617/` | The four record schemas of ERC-8506 at the pinned commit, byte for byte, with NOTICE and SHA256SUMS (P59, P114) |
| `specs/economics/1/` | The economic records: the work record and the operating report schemas, and the rules of consolidation (`consolidation.md`) |
| `specs/infra/2/` | The infrastructure service order, evidence and reveal schemas, profile version 2 (ECO-3) |
| `specs/infra/1/` | The infrastructure service order and evidence schemas of profile version 1, kept as the record the advisor reviewed; no longer read |
| `docs/production-increment-1.md` | The build of the first production increment: what waits for the model and what does not, the releases, the life of a fixture, the answer bound before it is seen, what a hashlock decides, the module with its audit, the operating report |
| `deployments/README.md` | The deployment manifest, the configuration a deployment is made from, the files of this directory |
| `evidence/README.md` | The records kept in this repository and what each is |
| `evidence/pq3/README.md` | The records of PQ-3 on Finchain Sepolia, and their index: the parties, the deployment of the run, the three phases, the ten checks at block 1124981, and the interruption and the resumption |
| `evidence/p1/README.md` | The records of phase 1 on the Finchain mainnet, and their index: the endpoint and the funds, the ERC-8414 contract, ledger v2, the profile, the round in epoch 2 and the G0 job in epoch 3, where the run differs from the package, the audits, the acceptance table against the records, the gas |
| `evidence/i2/README.md` | The records of round I2 on Finchain Sepolia, and their index: version 2 of the profile, the first attempt and its recovery, the round in one process answered by a hosted model, the receipts, the audits of epoch 41, the acceptance table against the records |
| `evidence/i1/README.md` | The records of round I1 on Finchain Sepolia, and their index: the preflight, the deployment of the profile, the three tenders in order, the receipts, the audits of epoch 38, the acceptance table against the records |
| `evidence/r2a/README.md` | The records of round R2a on Finchain Sepolia, and their index: the two deployments, the round in order, the receipts, the figures expected and found, what each audit read and at which block, the hosted runs, the conditions of acceptance against their evidence, every file's checksum |

## Principles (from FPM01)

- **Progressive Standardization**: start from incomplete, non-standard conditions and build the
  unified measurement of intelligence production step by step (GMU now, SIG later). Token usage,
  qualified delivery, capability, contribution and economic value keep separate meanings and
  separate evidence on the way.
- **Open Participation**: a third-party miner takes part with FOGA, another agent, a GPU or a model
  API, over RPC, without running a Finchain full node.
- **Conservative Settlement**: work verification, contribution measurement and reward distribution
  are evidenced, recomputable, recoverable and never counted twice.

## Hard boundaries

The protocol does not change the chain's consensus or sequencing; it does not block the mainnet
or M5 security work of `finchain`; FOGA stays independent and cross-chain; existing covenants
(the twelve Finchain ERCs) are used through optional adapters and modular interfaces, never
modified; every module has defaults, version pinning, idempotent operations, failure recovery and
a reviewable upgrade path; real service revenue and simulated mining points are accounted
separately; early test points carry no right to future FCT; nothing requires a GPU, a complete
SIG rating or a complete FOGA cell; access stays free and open, with independent commercial
deployment and operation services allowed later.

## License

Apache-2.0. See `LICENSE`. The files under `contracts/vendor/erc8414/` are CC0-1.0 and come from
the ERC-8414 reference repository; see the `NOTICE` there.
