# Decisions

Three classes, kept strictly apart. **Approved** entries are rulings by the owner (with the
advisor) and bind the design. **Proposed** entries are this repository's own choices; each is in
force only after a ruling, and those that round R1 implements are marked so that they can be
confirmed or vetoed one by one. **Illustrative** entries are figures used to explain a mechanism;
none of them is a protocol parameter, and the kernel runs with any value in their place.

A recommendation of the advisor on an open question belongs to none of the three. It is recorded
beside its question with the words "advisor recommendation recorded; owner adoption pending". It
is neither approved nor in force until the owner adopts it in a statement of his own, and a
review that the owner relays is not adopted by being relayed (A66). Once adopted, it is cited by
the ruling that adopts it and stays with its question for its wording (A70; section 12).

Design revision 0.2.6 comes with software release 0.2.6, the first build of the next stage: the
tools of round R3 - the round file, the read-only check of a round in two phases, both sides of a
tender as commands of the client, the records made under a round - and the components of the first
production increment that do not depend on the model - the specification files of `g1.inference`
version 1, the development fixtures, the evaluator, the measurement interface with its labelled
stand-in, the evidence envelope and the recount - and the economic records beside the ledger. It
applies the advisor's review of revision 0.2.5 (2026-11-29) and takes in the advisor's assessment
of the next stage (2026-11-30), as the owner's adoption of the stage (A89) covers them (section
28). No contract, compiled interface or build changes; nothing is deployed, signed or sent.

Design revision 0.2.5 came with software release 0.2.5, a release of design: no code changes.
It records the owner's adoption of 2026-11-29 (A89) - round R2b's technical acceptance, P83 and P84,
and the next stage - and designs that stage's two lines: round R3, a third party as a worker on the
deployment of round R2b (`r3-plan.md`, `r3-onboarding.md`), and the build of the first production
increment (`production-increment-1.md`), with this repository's choices of form P85 to P97 (section
27). Nothing is deployed, signed or sent.

Design revision 0.2.4 came with software release 0.2.4. It takes in the advisor's review of
release 0.2.3 and its review of the preflight of round R2b, both of 2026-11-28, and the run of
round R2b with release 0.2.3 on 2026-11-28 and 2026-11-29. The endpoint reading takes the data fee
from the oracle's upper bound alone, and says it is unavailable where that is not answered; the
operation package of round R2b is brought to what the run and the two reviews established: the
funds check's two conditions and the steward's transaction size, the funding from host A, a cell's
key located from the command its node's service is started with, the deployment sent by a
reviewed script, the limit of `--epoch`, and the close record that the opening of an epoch writes
for the one before (section 25). No contract of the ledger, compiled interface or build changes,
and no record schema. The release deploys, signs and sends nothing. On 2026-11-29 the advisor
accepted round R2b technically, B1 to B8, and found the correction of release 0.2.4 sound; the
owner's adoption is pending (section 26).

Design revision 0.2.3 came with software release 0.2.3. It takes in the advisor's review of
release 0.2.2. It corrects the read-only check of a permit (V022-01) - the gas estimate asked at
the block it names, a read the endpoint could not serve kept apart from the ledger's refusal,
and every read made before the block's hash is asked for again - each point reproduced on 0.2.2;
and it completes the conditions of the operation package of round R2b (V022-02): what each step
waits for, in finalized blocks; the epoch named and checked; the funds checked against the fee
cap, the data fee and a margin; and B5 of its acceptance table as a step of its own, with the
options of the client and the read-only tools that make these steps exact (section 24). No
contract of the ledger, no compiled interface and no build changes. Nothing is deployed, signed
or sent.

Design revision 0.2.2 came with software release 0.2.2. It closed the three points that the
advisor's review of 2026-11-28 found still open in release 0.2.1 - the journal of a deployment
whose file cannot be written, the start of the tenders' log held to the ERC-8414 contract's own
history, and the route of a direct entry told by its evidence - each reproduced on release 0.2.1
and corrected; it adds the read-only check of a signed permit; and it puts the operation package of
round R2b for review, rehearsed on a development network (section 23). No contract of the
ledger, no compiled interface and no build changes; the cell stand-in that only the tests deploy
gains the account's `execute`. Nothing is deployed, signed or sent.

Design revision 0.2.1 comes with software release 0.2.1, and from it on the design revision and
the software release share one number, the last part of which does not go past 10 (A88). It
records the advisor's reviews of releases 0.1.10 and 0.1.11 and of the record of the cell probe,
and is the correction they ask for: the five groups of faults V0110-01 to V0110-05 - the reading
of full signing records, the checks of a deployment's configuration, the journal of a
deployment, the check of a manifest, and the probe - and the three groups V0111-01 to V0111-03 -
what the client checks before it sends and the function it does, its run record, and its output
- each reproduced on release 0.1.11 and corrected, with the wording of the probe's record
narrowed to what it shows (section 22). The advisor's recommendations on P77 to P82 are recorded;
the owner's adoption is pending. No contract of the ledger, no compiled interface and no build
changes; two stand-ins that only the tests deploy change under `contracts/v2/testing`. No
participant key is read, no operational permit is signed and no transaction is sent to a public
chain.

Design revision v0.1.19 came with software release 0.1.11 and recorded no new ruling. It was the
client for a v2 deployment that A86 names: the client's commands on a v2 manifest, the audit as
a command with the exit statuses P71 asks for, work and confirmation sent through a delegate
under the participant's permit, and the run record with the label `delegated-by-owner-permit`
(section 21). Three choices of this repository are put to the owner with it, P80 to P82. No
contract, no compiled interface and no build changes; nothing is deployed on a public chain and
nothing is signed with a live key.

Design revision v0.1.18 kept the software at release 0.1.10 and recorded no new ruling. It
recorded the probe of the two deployed cells, OG and cell-b, run on 2026-11-26 on Finchain
Sepolia from the host of cell-b: both gas bounds of the ledger hold for them (20.7). Nothing was
changed but documents and that record.

Design revision v0.1.17 came with software release 0.1.10 and recorded no new ruling. It was the
delivery that A87 opened, as local development: v2's own copies of `AuditV1` and of the two
seed sources inside the v2 boundary, the deployment tooling and the manifest of v2, rehearsed on
a development network, and the read-only probe of contract accounts that `ledger-v2.md` 11.7
asks for before round R2b. It also closes three residual cases of the reading of full signing
records (section 20). Three choices of this repository are put to the owner with it, P77 to
P79. No contract of the ledger and no compiled interface changed; nothing was deployed on a
public chain, no participant key was read and no operational permit was signed.

Design revision v0.1.16 came with software release 0.1.9. It recorded one ruling, A87: on
2026-11-26 at 02:38 (UTC+8) the owner adopted, in words of his own, the advisor's
recommendations on P71 to P76, P69, Q33/P70, Q32 and P68 (section 19.1). Q32 and Q33 were
ruled, and the deployment tooling of v2 and its manifest could be developed. The release was
the second correction of the audit library: the advisor's review of 0.1.8 found one regression
that the new history checks had introduced and one part of the reading of signing records
still open; both were reproduced and corrected, and the wording the review listed was settled
(section 19). No contract, no compiled interface and no build changed.

Design revision v0.1.15 came with software release 0.1.8 and recorded no new ruling. It was
the correction that the advisor's functional review of release 0.1.7 asked for: three faults of
the client, each reproduced, and one claim of evidence restated (section 18).

Design revision v0.1.14 came with software release 0.1.7 and recorded no new ruling. It was the
first part of the client for a v2 deployment that A86 names: the audit of an epoch of ledger
v2, built as a library with its record, and tested on a local network (section 17). Six choices
of this repository were put to the owner with it (P71 to P76).

Design revision v0.1.13 kept the software at release 0.1.6. It recorded the hosted run that A85
agreed to: on 2026-11-25 the client of release 0.1.5 checked and audited the deployment of
round R2a on its public endpoint, each of its three reports at a finalized block of its own,
and found every figure of the round (15.6; `evidence/hosted-ci-4/`). Nothing of round R2a was
reopened or changed, and no file but documents and that record changed.

Design revision v0.1.12 came with software release 0.1.6. It applies A82 and records no new
ruling (section 16). The contracts of ledger v2 are compiled behind a boundary of their own, by
solc 0.8.39, and their builds are committed under `build/v2` with a record of how they were
made and a reading of the compiler's own list of known bugs. No rule of the ledger and no
compiled interface changes; the kernel's compiler, its settings and its six builds are
unchanged, byte for byte; nothing is deployed and nothing is signed. Two questions are put to
the owner with it (Q32 as it now stands, and Q33).

Design revision v0.1.11 came with software release 0.1.5. It recorded the owner's rulings of
2026-11-25 on the advisor's review of the local implementation of ledger v2 (A80 to A86;
section 15). The interfaces of ledger v2 are frozen (Q30). The ledger is built through the
compiler's IR pipeline, behind a compile boundary and with a compiler of its own for v2 (Q31).
The proposals P61 to P66 are adopted within stated boundaries. Release 0.1.5 corrected three
tools that the review found at fault - the signing script could overwrite its own key file,
the canonical form mishandled an array with an empty slot, and the second program for the
hashes accepted a member named twice - and the wording on statements and on facts.

Design revision v0.1.10 came with software release 0.1.4. It recorded the owner's rulings of
2026-11-25 on Q13 to Q16 and on the content of the next version of the ledger (A73 to A79;
section 14), and what was built on them. The software changed for the first time since release
0.1.3. The reference client reads one block for an audit and for a check of a deployment,
writes records with a canonical form and two hashes, reports the authority at a settlement as
far as a tender's log settles it, and does not send again what is recorded. The contracts of
ledger v2 were added in `contracts/v2/`, with their tests. The contracts of the kernel and
their committed builds stayed unchanged, byte for byte: the deployment of round R2a is checked
against the same builds as before. Nothing of v2 was deployed and no build of it was
committed; its interfaces were frozen with the revision after it (`ledger-v2.md` 11.8).

Design revision v0.1.9 was a revision of the documents that recorded the run of round R2a on
Finchain Sepolia, its evidence and the review of that run (A72), and where the consolidated
documents of v0.1.8 came from (A71); the software was release 0.1.3, unchanged. The runbook's
command blocks were unchanged: v0.1.8 as consolidated made its fallback and evidence
instructions explicit, and v0.1.9 added the condition on the finality of the close records.
The dated close-status addendum in section 6.11 records the subsequent R2a advisor technical
acceptance without a software release or a new owner ruling; A71/A72 are classified in 1.1.
Sections 2 and 3 record the two reviews of the kernel - of v0.1.1, and of v0.1.2 with round R1 -
and how each ruling was applied; section 4 records the alignment of 2026-11-24 on the production
line; sections 5 and 6 record the reviews of v0.1.4 to v0.1.7, how each is applied, the adoption
that followed, and the review of the run of round R2a; sections 7 and 8 give the state of the
earlier proposals; section 9 lists what v0.1.3 proposed, section 10 what v0.1.4 proposed and
section 11 what v0.1.5 proposed, each as it stands after the reviews and the adoption; section 12
holds the questions put to the owner - those still open, those adopted, each with the
advisor's recommendation as it was adopted, and those ruled on 2026-11-25; section 13 the
illustrative figures; section 14 the rulings of 2026-11-25 on the next version of the ledger,
who wrote and who adopted each, how each is applied, what was built and verified, and the
proposals this repository made with the implementation; section 15 the advisor's review of
that implementation, the owner's rulings on it, the three faults in tools and their
correction, and what the compiler question means for v2 and for the kernel's builds; section
16 the compile boundary of v2, its compiler, its builds, and the reading of the compiler's
known bugs for both compilers.

## 1. Approved rulings and review records

The first table records approved rulings. Section 1.1 separately classifies the advisor reviews
and authorized follow-up that keep their existing A71/A72 identifiers.

| Id | Ruling | Source |
| --- | --- | --- |
| A1 | PoUW is built on top of the Finchain EVM L2 as an economic-layer protocol. It does not change the chain's consensus or sequencing; whether useful work ever affects sequencing eligibility is separate protocol research, not part of this work. | FPM01; owner, 2026-11-16 and 2026-11-23 |
| A2 | Genesis Mining runs two tracks: G0 protocol work (reference computation, resource calibration, verification work of real use) and G1 real demand (tasks tendered, executed and accepted through ERC-8414). | FPM01-G v0.2; owner, 2026-11-23 |
| A3 | Participation is open, but the early public subsidy pool has a controlled budget and controlled eligibility to claim. | FPM01-G v0.2 |
| A4 | GMU is the versioned measurement of contribution and the transitional unit toward SIG. Unknown measurements take defaults; a verification result is never fabricated to fill a gap. | FPM01-G v0.2 |
| A5 | Before any real FCT: non-transferable, non-redeemable test points, awarded under a decreasing simulated budget. Early test points create no right to future FCT. | FPM01-G v0.2; owner, 2026-11-23 |
| A6 | Reuse ERC-8414 (task tenders), ERC-8444 (ARD Onchain value registry), FOGA and the covenant World. Existing functions are not rebuilt. | owner, 2026-11-23 |
| A7 | The MVP core is Work Receipt, Contribution Ledger (GMU) and Epoch Reward; the loop is Work -> Verify -> GMU -> Epoch -> Test Reward. | owner, 2026-11-23 |
| A8 | The Finchain AI Node (EVM verification node + FOGA autonomous cell + PoUW mining interface) is the standard complete form of a node, not a precondition for mining. Three participation tiers: Finchain AI Node, Finchain Work Node (FOGA or a compatible agent + RPC + PoUW), Finchain Chain Node (EVM verification only). A GPU is never a requirement of any tier. Verifying the ledger produces no PoUW reward by itself. | FPM01-N; owner, 2026-11-23 |
| A9 | SIG (standardized intelligence-production capability) and IPC (redeemable intelligence-production credits) are the long-term protocol direction and are not preconditions of the Genesis Mining MVP. | owner, 2026-11-23 |
| A10 | Nothing here changes the chain's consensus or sequencing, FOGA's independence, or the mainnet M5 security work. FOGA runs fully without Finchain; Finchain runs fully without FOGA. | owner, 2026-11-12 and 2026-11-23 |
| A11 | Every protocol part has default handling, version locking, idempotent operations, failure recovery and a reviewable upgrade path. | owner, 2026-11-23 |
| A12 | This repository (`finchain-pouw`) is independent of `finchain` and `foga` and stays so: it is the long-term home of the PoUW protocol, not a staging area to be merged later. Finchain integrates verified versions, configurations and deployment evidence. Only if PoUW ever reaches the sequencer or consensus layer do chain-client changes enter `finchain`'s integration; the general specification and the economic kernel stay here. | owner, 2026-11-23 |
| A13 | The standard is chain-neutral: applicable across agents, compute providers and EVM chains; no Finchain chain id, FOGA identity or FCT address is hard coded. Finchain is the first reference deployment chain. | owner, 2026-11-23 |
| A14 | Round 1 delivers design documents only (architecture, Genesis Mining MVP, implementation roadmap, acceptance and failure matrix); no code before the architecture and the minimal scope are ruled on. The design review point is the PoUW-Upgrade-Mark of 2026-11-27. | owner, 2026-11-23. Fulfilled: the scope was ruled on by the formal review (A30) |
| A15 | First deployment and acceptance on Finchain Sepolia (the recommended reference version, the World, the OG cell and cell-b exist there); the mainnet receives the protocol as an independent module after internal and third-party acceptance. The mainnet's running acceptance (anchor, bond, Type 8, withdrawal) proceeds separately and is not delayed. | owner, 2026-11-23 |
| A16 | Cellular completeness (a cell's self-repair and replication by code) is a goal pursued across P1 to P4, not a gate for participation. | FPM01; owner, 2026-11-16 and 2026-11-23 |
| A17 | A worker's supply of intelligence (compute, model tokens) may be funded and bought by its operator, bought by the agent itself within the authority its Holder gave it - with USDC through x402, for one - or, in the future, come from GPUs the node operates; the protocol accepts all three forms together and requires none. Most first-batch nodes start in the first form. Wording of 2026-11-24: this entry used to number the three forms as stages 1 to 3. The economic stages are now those of A41; the compatibility approved here stands. | owner, 2026-11-20; wording 2026-11-24 |
| A18 | Real service revenue (G1 payments between demander and worker) and simulated mining points are accounted separately and never mixed. | owner, 2026-11-23 |
| A19 | R1 implements `g0.ref` and `g1.tender` only; `g0.cal` and `g0.ver` are deferred. A correct G0 result is never equated with proof of compute. | formal review of v0.1.1, relayed by the owner, 2026-11-23 |
| A20 | Identity does not raise GMU: in R1 the tier factor is uniformly 10000. | formal review of v0.1.1 |
| A21 | The R1 epoch is closed once, deterministically and within bounds. Any later paging first freezes the global eligible contributions and the denominator, and only then allocates. | formal review of v0.1.1 |
| A22 | The seed stays as the basis from which instances are derived. The `L1Block` hash is not called secure randomness. Timing, precomputation and the splitting of identities are to be solved before any subsidy of value. | formal review of v0.1.1 |
| A23 | R1 verifies deterministically and relies on ERC-8414's own acceptance and dispute path. The `g0.ver` commit-reveal, whose timing conflicts with the challenge window, is deferred. | formal review of v0.1.1 |
| A24 | A settled G1 tender is not thereby real, independent demand. The OG cell and cell-b belong to one party: their drill is labelled `controlled-self-test` and is not evidence of external demand. | formal review of v0.1.1 |
| A25 | The G1 minimum bounty, the caps and the identity checks stay. The protocol never claims that every related party or every Sybil is detected. | formal review of v0.1.1 |
| A26 | The test reward remains the non-redeemable epoch allocation table: no balance, no claim, no token. | formal review of v0.1.1 |
| A27 | The rules for duplicates, late acceptance, cross-epoch and cross-version cases are complete. Work identity, acceptance status and reward eligibility are recorded separately. | formal review of v0.1.1 |
| A28 | The acceptance matrix is updated so that R1 tests only what R1 implements. | formal review of v0.1.1 |
| A29 | PoUW protocol independent, Finchain chain-native integration. Finchain M5, the FOGA main program and the existing ERC-8414 business loop are not modified. The work waits neither for the FPM01 record nor for FCT Tokenomics. | formal review of v0.1.1 |
| A30 | The design revision v0.1.2 comes first, without a new architecture and without large new functions; R1 may then start. R1 scope: Profile and Policy, Work Receipts, Epoch Rewards, the ERC-8414 adapter, the reference client with its audit. Not in R1: calibration records, the agreement verifier, commit-reveal, multi-level challenges, complex paging, SIG, IPC, FCT, node attestations, the full FOGA adapter. The R1 unit: two local workers -> G0 and G1 -> GMU -> epoch close -> independent recomputation. | formal review of v0.1.1 |
| A31 | Round R1 passes, with conditions. The work goes on to round R2 on Finchain Sepolia without another restructuring of the architecture and without rebuilding R1. The first things to settle are the matching of accounts (A37) and the boundary of the test (A38); R2 follows at once. | review of v0.1.2 and round R1 (FPM01-G), relayed by the owner, 2026-11-23 |
| A32 | The proposals P19 to P31 are approved. With these notes: P22 is limited to eligibility for the public subsidy; P24 holds for R2, and a later channel for receipts that are not subsidized is kept open (A33); P26 is accepted as test work, not as proof of compute; P29 in full; P31 continues to pin the upstream commit and the hashes of the files. | review of v0.1.2 and round R1 |
| A33 | Q9: the two additions to the G1 subsidy rules (an admitted demander; bridging by the tender's owner) are confirmed for R2. Reservation: later, work that has settled must be able to leave a receipt that is not subsidized even when the demander does not bridge it. | review of v0.1.2 and round R1 |
| A34 | Q10: on Finchain Sepolia, epochs of two hours, the pools split 10 percent G0 and 90 percent G1, and two rounds: one epoch as a controlled self-test, in which the OG and cell-b may be given simulated G1 points under that label, and one standard epoch, in which the subsidy of related parties is off and only measured GMU remains. `genesisTime` and `epochDuration` are immutable, so two hours is the parameter of this test deployment and of nothing else. | review of v0.1.2 and round R1 |
| A35 | Q11: before R3, a cap on the aggregate of a declared operator; and the plain statement that related addresses which are not declared are not identified. `GenesisLedger` cannot be upgraded, so R3 needs a new version of the contracts: the old ledger and its audit records are kept, and the switch is made by a versioned manifest. | review of v0.1.2 and round R1 |
| A36 | Q12: Hardhat stays. Hardhat, solc-js and the dependency lock file are pinned. | review of v0.1.2 and round R1 |
| A37 | The identity of a participant. The reference client signs with an externally owned key, so the ledger records that key's address. A FOGA cell has two addresses - its Cell Account and the key of its owner and operator - and a tender held by the account cannot be bridged by the key. The statement that FOGA 1.0.9 takes part unchanged, with the reference client and the cell's key, is therefore not proven. Before the R2 deployment a short check compares the tender's owner, the Cell Account, the operator key and the sender the client's transactions would have. If they differ, the protocol-level test may be run with externally owned keys, and must then be labelled, truthfully, an operator-wallet integration; mining by the Cell Account itself follows, through the account execution interface FOGA already has or through an optional adapter. The two identities are not to be confused for the sake of reaching R2, and an external reference program must not go around FOGA's authorization of operations and its budget control. Where needed, the test and the Cell Account integration are accepted separately. | review of v0.1.2 and round R1 |
| A38 | The boundary of the self-dealing check. The adapter reads the acceptance authority when a tender is bridged, and that authority can be handed on: a worker that judged its own delivery and then transferred the right to judge is not caught by `worker == judge`. A regression test for "settle, transfer the judge, then bridge" is added and states the boundary; the absolute wording in the documents is corrected. R2 may go on with controlled test points that cannot be redeemed. Before any subsidy of value, the authority as it was at settlement, and the evidence for it, must be bound. | review of v0.1.2 and round R1 |
| A39 | The route of R2: (1) the current contracts are deployed on Finchain Sepolia, with a manifest that holds the addresses, the code hashes and the deployment block; (2) the relation between a FOGA Cell Account and the account that executes for PoUW is confirmed; (3) the OG and cell-b do G0 and G1 work in both kinds of epoch; (4) after the epochs, every receipt, the GMU and the test points are verified again on an independent machine, at finalized state; (5) the result is submitted as independent evidence labelled `public-testnet` and `controlled-self-test`, claiming neither compute nor independent commercial demand. When R2 has passed and the complete independent audit evidence is in, R3 begins with real third-party miners. The mainnet's M5 runs on independently and is not affected. | review of v0.1.2 and round R1 |
| A40 | The first production commodity. LLM token generation is the first production commodity of the economic roadmap: a supplier sells an inference service under a stated model and service specification. The protocol distinguishes three records - raw token usage, qualified intelligent delivery and economic value - and four observations: purchased quota, measured usage, accepted delivery and economic settlement. Producing more tokens establishes neither more useful work nor a larger reward. Round R1 supplies the contribution and allocation foundation; it implements no model serving, verification of usage, SIG, agent procurement or payment rail. | alignment of the owner and the advisor on the production line, relayed by the owner, 2026-11-24 |
| A41 | The economic stages. Three stages, the first in three segments: Stage 1 early, Startup; Stage 1 middle, Development; Stage 1 late, Pre-expansion; Stage 2, Expansion; Stage 3, Maturity (`architecture.md` 1.2; `genesis-mining-mvp.md` 14.1). They describe how funding, procurement and the supply of intelligence change across the network. Earlier operating forms remain available as later ones develop, and one deployment can support several at once. No date, adoption percentage, revenue threshold or mandatory move to hardware is set. This replaces the stage numbering of A17 and keeps its compatibility of forms. | alignment of the owner and the advisor on the production line, relayed by the owner, 2026-11-24 |
| A42 | Three operating dimensions, reported separately and never collapsed into one claim of autonomy or self-sufficiency: payment autonomy (who chooses, authorizes, executes and renews a purchase), operating self-sufficiency (whether earned external revenue covers the operation over a stated period, with Holder funding and subsidy shown apart) and supply control (who operates the runtime, the model and the compute). They are descriptive records, not contract fields or admission rules. | alignment of the owner and the advisor on the production line, relayed by the owner, 2026-11-24 |
| A43 | The standard complete Finchain AI Node (refines A8) combines: independent L2 state verification through a chain node; available intelligent-service supply, with its model or provider path and its service limits declared; FOGA cellular capabilities for authorized action, maintenance, self-repair, recovery and replication through code; and a PoUW interface for work, evidence, contribution and audit. It is the direction of the complete operating form - not a claim about existing nodes, and not a gate: the Work Node and the Chain Node remain. Chain verification grants no sequencing or block-production authority. A replica is a separately configured instance with its own authority, state and budget, and no private key is copied. Colocation does not merge trust boundaries; no L1 administration or sequencer key becomes a model-payment or worker key. | alignment of the owner and the advisor on the production line, relayed by the owner, 2026-11-24 |
| A44 | Production and economic roles (future design): model supplier, compute operator, agent service provider, procurement agent, router, delivery verifier, customer or Holder, payment service (`architecture.md` 2.2). One entity may perform several; records preserve which role it performed, for whom, and with what declared relationship. Separate addresses alone do not establish independence, and customer revenue and Holder funding are different economic sources. | alignment of the owner and the advisor on the production line, relayed by the owner, 2026-11-24 |
| A45 | The first service standard and the first production profile. The standard states the model and tokenizer versions, the relevant runtime conditions, the context and output limits, the usage categories, the quality checks and the service conditions. Its acceptance keeps unsolicited output from raising eligible work; cached results, retransmissions and retries have accounting rules of their own; usage that a provider reports is told from usage that was checked independently. External and self-operated suppliers qualify comparable deliveries within one service class and evidence level; an equivalence across models or tasks that is not calibrated is left unknown. The first production profile is a narrowly specified text-inference service of a bounded task class whose acceptance can be explained and repeated (working name `g1.inference`), procured in G1 by a customer or a designated test demander. A later G0 production profile may procure useful inference from a finite public budget, with a stated purpose, use, acceptance and limit. Controlled procurement validates its mechanism; claims about commercial demand need independent buyers. | alignment of the owner and the advisor on the production line, relayed by the owner, 2026-11-24 |
| A46 | Evidence. A production evidence envelope - versioned, off chain, possibly anchored by a commitment on chain - records the service, usage, acceptance, funding and settlement evidence of a delivery, with its availability and access rules (`genesis-mining-mvp.md` 14.3). A hash proves a commitment, not that evidence is available or true; content that is withheld is disclosed as not independently checkable; credentials and secrets never enter an envelope. Four evidence classes say which claim is supported - declared usage, provider-attested usage, independently evaluated delivery, execution-evidenced delivery - and are neither a ranking nor a schedule of rewards. Supplier signatures, customer acknowledgements, sampled re-execution, trusted hardware attestations and cryptographic proofs establish different properties. Inference runs off chain: the EVM does not rerun a model, and `IG0Function.evaluate` is not turned into a proof of inference. | alignment of the owner and the advisor on the production line, relayed by the owner, 2026-11-24 |
| A47 | GMU and SIG. GMU is a versioned contribution measure used by the allocation policy: not a payment asset, a model token, a capability certificate or a claim on FCT. SIG is the future standard for intelligence-production capability; capability, delivered quantity and utilization stay distinct. The transition toward SIG is the improvement of the evidence, the calibration and the comparability behind contribution accounting. Recorded receipts, GMU and allocations never change; a fixed-base receipt is never treated afterwards as standardized token production; there is no conversion from historical GMU to SIG, IPC, a stablecoin or FCT; a later analysis of old evidence states its method and its limits separately. The formula of round R1 is unchanged. | alignment of the owner and the advisor on the production line, relayed by the owner, 2026-11-24 |
| A48 | Contribution classes and their budgets (future design): intelligence production, agent fulfillment, verification, and public service such as contracted availability, routing and maintenance - each with its acceptance basis and with the party that supplies its budget (`architecture.md` 6.5; `genesis-mining-mvp.md` 14.7). Receipts identify the role, parent and child work, the funding purpose and a deduplication key: several real services can be paid, and one contribution is never repackaged to claim a subsidy twice. Rewarded verification is a later role with an assigned target, an identity, timing rules and a budget, and is never paid for copying a verdict that was public. Self-maintenance, self-repair and replication support cellular completeness and do not by themselves authorize a reward; a replica creates no independent demand and evades no operator-level rule. Installation, declared capacity or uptime alone earn nothing. | alignment of the owner and the advisor on the production line, relayed by the owner, 2026-11-24 |
| A49 | Ledgers and reports. Three linked ledgers are kept apart: the service ledger (purchases, customer payments, credits, refunds, costs), the contribution ledger (who supplied accepted work, under which version) and the reward ledger (the separately approved budget and eligibility policy). Round R1 implements the contribution records and the simulated allocation view only. Customer spending, Holder capital and subsidy keep distinct provenance; simulated points are a fourth, non-monetary record. An operating report covers a stated period and shows cash received, receivables, provider charges, liabilities, refunds, the costs of inference, verification, orchestration, chain fees and hosting, Holder contributions and subsidies, in native amounts; it tells cash flow from costs incurred and names what it omits. Aggregates say whether they measure gross volume or value added. Nothing is inferred from a token count, a GMU figure, a token price or an automatic renewal, and no emission formula, price, return or conversion is approved. | alignment of the owner and the advisor on the production line, relayed by the owner, 2026-11-24 |
| A50 | Procurement, authorization and payment. Manual purchase by a person, purchase from an agent's wallet in digital assets, and purchase through a fiat-billed account its Holder authorized are all part of the design and may coexist; each adapter declares what its provider actually supports. The purchasing policy records who funds, who may spend, the permitted providers, the boundaries, the budgets, the renewal conditions and the escalation. A payment record tells apart: authorized or reserved; initiated; pending or unknown; settled or captured; service credit available; refunded, credited or disputed. A quote is not a funding commitment, a commitment is not an authorization, an authorization or a submission is not a settlement, and credit becoming available is not a delivery. An `Accepted` ERC-8414 submission may leave a credit to withdraw: revenue is established by the transfer or the withdrawal. | alignment of the owner and the advisor on the production line, relayed by the owner, 2026-11-24 |
| A51 | Assets. Support for stablecoins or other ERC-20 assets, in payment evidence and in subsidy criteria, is a future adaptation that needs a reviewed new policy and implementation. An asset is identified by its chain and contract, with raw amounts, decimals, finality and refund handling; a symbol is not an identity; issuer-native and bridged representations are told apart in the manifest; an integration implies no deployment or endorsement by an issuer; a fiat conversion used in a report records its source and time. The G1 rule of round R1 - the native asset only, compared with `minBountyWei`, code 6 otherwise - is unchanged by this alignment. Paying in a stablecoin does not change the asset gas is paid in, and no payment flows through test points. | alignment of the owner and the advisor on the production line, relayed by the owner, 2026-11-24 |
| A52 | Recovery (future design). A production implementation recovers work and money together (`genesis-mining-mvp.md` 14.8): it declines or pauses on a shortfall without inferring credit or widening authority; switches only to a source that meets the specification, recording the actual source and revision; reconciles a lost request or payment on its stable identifier before buying or paying again; keeps incomplete, refused and rejected work with its cost and without a qualified delivery; marks a delivery whose required evidence cannot be retrieved as unauditable; resumes after a crash or a self-repair without a second purchase, recording or reward; and gives a replica its own identity and budget. | alignment of the owner and the advisor on the production line, relayed by the owner, 2026-11-24 |
| A53 | Scope and order. Economic stages are reported separately from the engineering numbers P1-P4 and R0-R4; completing a round certifies no stage. Round R2 continues first, under its approved scope: the alignment adds no gate to it, does not reopen Q9-Q12, and expands it into neither production inference nor Tokenomics. The production extension is then specified and implemented as a separately reviewable increment that starts with one bounded inference profile, a supported procurement route, its evidence envelope and an operating report; further providers, stablecoin settlement, richer verification, SIG calibration and platform economics expand from that evidence. The protocol stays in `finchain-pouw`. No FOGA release, ERC change, mainnet deployment, token issuance or change to consensus or sequencing is authorized. | alignment of the owner and the advisor on the production line, relayed by the owner, 2026-11-24 |
| A54 | The next round. The executor delivers: (A) route and terms aligned across the decisions, the architecture and the roadmap, with the coexistence of the forms and their mapping to the engineering milestones; (B) the plan of the first token-production service; (C) the plan of the supply and payment interfaces, shared by manual and autonomous operation and covering exhausted quota, failed renewal, unclear payment state, duplicate requests and recovery; (D) a staged acceptance matrix covering at least the seven items of section 4.3. The proposed checks of `genesis-mining-mvp.md` 15 are all proposed and not run; a later run reports its environment, versions, data source, parties, finance mode and evidence, and says what it simulated. The next design review confirms how the first production loop lands. Its milestone: a buyer makes a real request for intelligence service; a supply node completes a standardized delivery; a FOGA cell uses or organizes the service; an independent verifier can re-check the volume of service and the acceptance; the payment completes correctly; a GMU record that can be recomputed is formed; and the actual cost of production is reported. | alignment of the owner and the advisor on the production line, relayed by the owner, 2026-11-24 |
| A55 | The review of design revision v0.1.4. The direction and the merge of the aligned documents pass: the three stages with their five segments are kept whole, and so is FOGA's independence; the production plan was not put into round R2a, and no change to FOGA or to the mainnet was asked for. The first loop is supported as planned: a bounded structured-extraction task, a model's output, an acceptance that can be repeated, settlement in the native asset through ERC-8414, and records of contribution, usage and cost; stablecoins and the prepaid entitlement ledger are adapted later. The production plans need the corrections of A56 to A62 before they can serve as an implementation specification. None of them is a new gate on round R2a, which continues under its runbook. Q9-Q12 are not reopened, and Q13-Q16 are not approved by the merge of the documents. A revision of the documents applies the corrections, every new acceptance staying marked not run; the next version of the ledger and the first production increment are implemented later, against the corrected specification. | review of design revision v0.1.4, relayed by the owner, 2026-11-24 |
| A56 | Measurement. The count of a canonical result is not declared a subset of the tokens that were generated: making a result canonical can change white space, the order of keys, the escaping and the boundaries between tokens, so that count is a standardized length of what was delivered. Recorded separately: the raw usage of generation, as the provider reported it or as the party that runs the model counted it; the delivered text as returned, and its hash; the canonical result, and its count; the canonicalization rule and the tokenizer version. The records can be linked; a subset relation is stated only where the original stream of tokens and the mapping were kept. Qualified service units are computed in integers, with fixed-point weights over a stated scale and one rounding down; the rounding rule, the scale and the counting version belong to the specification. | review of design revision v0.1.4, relayed by the owner, 2026-11-24 |
| A57 | Deduplication binds the fixed GMU. The identity of a request is kept apart from the identity of its order on chain: the work id may stay as it is, and a request instance has an identifier fixed before the first attempt, which a retry cannot change. For a contribution the protocol defines as a duplicate, neither GMU nor eligibility for the subsidy increases again; the facts of its transaction and of its payment may stay. The fixed GMU belongs to a complete task unit defined beforehand - in the first round, fixed fixture specifications can serve - so that one delivery cut into ten does not earn ten times. Tests cover another tender, another submission, a retry and the splitting of one root task. The scope of deduplication is stated, so that a legitimate repeat purchase is not refused for ever. These rules control repeated contributions that can be recognized; they do not mean that hidden related parties or several addresses of one party are solved. | review of design revision v0.1.4, relayed by the owner, 2026-11-24 |
| A58 | The purchase record and the budget. One purchase record for all routes is right; one single state in it is not enough. Represented separately, because they can hold together: the payment status (authorized, initiated, pending, result unknown, settled by the rule of the channel, or failed), the status of the service credit (not available, available, partly used, exhausted, lapsed) and the adjustments (partial refund, full refund, credit issued again, dispute - each with its amount). Settlement is stated per payment channel - authorization, capture, settlement and later adjustments - and the channel's own state and evidence are kept. Procurement by an agent needs an atomic budget reservation, to be specified before the second increment is implemented: atomic per account, asset and budget period; a payment whose result is unknown goes on holding its budget; a release only on a definite failure or by a stated release rule; the local purchase identifier mapped to the provider's idempotency key or to the authorization or transaction on chain. The report reconciles prepayment, consumed cost and cash paid out, and adds none of them twice. This completes a specification: there is no automatic procurement code in which a defect could exist. | review of design revision v0.1.4, relayed by the owner, 2026-11-24 |
| A59 | The scope of the first increment and the milestone of A54. The acceptances are staged, each with evidence of its own: controlled fixtures show that the mechanism of production, acceptance, measurement and payment holds; a FOGA cell taking part shows that a cell can use or organize the service; an external supplier shows that supply from outside can connect; an external customer's own request shows that this one demand from outside exists. External supply and external demand are evidenced separately and neither stands in for the other. A customer's own request that is left for later is written as later and is not required of the controlled fixtures. One independent customer that buys a real service with real funds proves that one independent paid demand; it proves neither the size of a market nor a repeat purchase nor sustainability - and that is what the documents say, not that one customer cannot prove commercial demand. | review of design revision v0.1.4, relayed by the owner, 2026-11-24 |
| A60 | An agent as a buyer. An agent's own thinking is not a further fulfillment to anyone. When an agent buys inference from a supplier, the agent is the buyer, and the supplier's qualified service to it can be a delivery: a mature network has cells that buy from one another, route and pay, and a buyer that is an agent is not outside the economy. Where an upstream inference and a downstream task were each really delivered, each is recorded; whether either is subsidized follows its role and the rules of deduplication, and one contribution is not packaged twice. | review of design revision v0.1.4, relayed by the owner, 2026-11-24 |
| A61 | ERC-8506. Reusing its Unit, Grade, Source and Receipt records is supported, and the first increment needs no entitlement ledger. Stated before anything is implemented: the repository of the specification and the exact commit; the version of the schemas or sections used; the mapping of this protocol's fields to the fields upstream. The wording: the first increment has no ERC-8506 contract and no runtime dependency, and its record formats are compatible with a pinned revision of the ERC-8506 specification. That is a dependency on a specification, so "no dependency" is not said. Neither FOGA nor ERC-8506 itself has to change. | review of design revision v0.1.4, relayed by the owner, 2026-11-24 |
| A62 | Wording made uniform. (a) The table of supply under Startup, Development and Pre-expansion compares forms of supply, or says that the forms appear step by step: in Pre-expansion much supply is still an external API. (b) Platform Tokenomics is a ruling of its own that can serve several stages; what was decided is that nothing is issued in this round, not that platform economics has to wait for Maturity. (c) Hosted CI: the workflow is in place and its first hosted run is pending; the URL, the commit and the result are added when it has run. (d) Stablecoins: they are configured by parameters only after a new policy and its implementation support them; the native-only rule is not lifted by registering an asset parameter. (e) x402: the signed nonce and the validity window are an example of one EVM payment mechanism; a payment may be on the same chain or on another supported chain; version 2 has several mechanisms and networks, and an adapter pins the one it implements. | review of design revision v0.1.4, relayed by the owner, 2026-11-24 |
| A63 | Withdrawn in v0.1.6; the id is not used again. v0.1.5 entered the review's answers to Q17-Q24 here as approved, on the ground that the owner had relayed the review. They are the advisor's recommendations, and to relay is not to adopt (A66). They are recorded with their questions in section 12: advisor recommendation recorded; owner adoption pending | review of design revision v0.1.5, 2026-11-24 |
| A64 | A condition on receipts without the demander (A33, Q16), to be decided before the next version of the ledger is coded. A record that anyone may make first, and that is never subsidized, must not let a third party take the one contribution id of a piece of work and so leave the rightful demander's later confirmation unable to obtain eligibility. The next version either keeps the facts of the work apart from the confirmation that leads to the subsidy, or states a safe rule for a later confirmation; either way, an epoch that is frozen is never rewritten. | review of design revision v0.1.4, relayed by the owner, 2026-11-24 |
| A65 | The review of design revision v0.1.5, and the owner's instruction on it. The owner relayed the review with the instruction to carry out what it asks. v0.1.5 repaired the earlier findings in substance and the work goes on; the architecture and the scope are not opened again; round R2a continues under its runbook and is not widened. A revision of the documents, the software staying release 0.1.3: one decision status is corrected (A66), and three conventions are written exactly - which confirmation takes the one counting of a content key and what the key is made of; the attempts inside a purchase and the recovery after a crash; the one linked chain of evidence that closes A54 - together with the semantics of work facts beside receipts. The next thing to review in depth is the implementation of the new ledger and of the first production increment; the three-stage route is not written again. The instruction covers that revision. It adopts none of the recommendations on Q17-Q29. | review of design revision v0.1.5, relayed by the owner with the instruction to carry it out, 2026-11-24 |
| A66 | How a recommendation is recorded. An advisor's recommendation on an open question is not an approval, and it does not become one because the owner relays the review that holds it or because nobody objects. It is recorded as "advisor recommendation recorded; owner adoption pending" until the owner adopts it explicitly, and an adoption is cited by the owner's own statement. A63 is withdrawn on that ground: wherever it was cited the question is cited, the proposals it had marked confirmed are marked recommended, and Q17-Q24 return to the open questions. Nothing of the eight questions is discussed again by this: the advisor maintains every recommendation, and round R2a, which is approved, continues. | review of design revision v0.1.5, relayed by the owner with the instruction to carry it out, 2026-11-24 |
| A67 | ERC-8506 is a light dependency. Nothing may fail to run because that standard has not become an EIP merged into the main repository. | owner, his note in relaying the review of v0.1.5, 2026-11-24 |
| A68 | The review of design revision v0.1.6, and the owner's instruction on it. The owner relayed the review and asked for the update at once. The revision of the documents in v0.1.6 is accepted, and the main findings of the round before it are closed: the record of recommendations apart from approvals; who takes the one counting; what a content key is made of; work facts apart from receipts; attempts and the recovery of a crash; the linked chain that closes A54; the light dependency on ERC-8506 and the validation of its records at the build. The demander that a profile version names is reasonable in its scope - it binds the first controlled fixture profile and is no admission rule of the network - and stays a proposal under Q25. FOGA's independence is intact: no change or release of FOGA and no ERC-8506 contract became a condition of round R2a. Round R2a continues. After it, the next review in depth is of the implementation of the new ledger and of the first production increment. The instruction covers design revision v0.1.7. It adopts none of the recommendations on Q17-Q29. | review of design revision v0.1.6, relayed by the owner with the instruction to issue the update, 2026-11-24 |
| A69 | The running of round R2a, corrected and made exact. (a) The budget of an epoch is counted from the first epoch of its parameter version. With the configuration of round R2a the standard version begins in epoch 1 with a halving interval of 8: epochs 1 to 8 have 1,000 test points, and epoch 9 is the first with 500. The executor's operating instruction that the first halving was epoch 8 was wrong by one epoch. The contract is right and is not changed to fit an instruction; a standard round worked from epoch 9 on changes the expected figures, and neither invalidates the round nor asks for a new deployment. (b) `--epochs n` is an upper bound - the round works in epochs 0 to n - 1, by default 2 - so a standard round in epoch k is run, and closed, with `--epochs k+1`. (c) Closing an epoch sends a transaction and is not called read-only. (d) The five minutes an epoch must still have are the threshold below which nothing is started, not an assurance that what is started completes. (e) The audit job of epoch k recomputes epoch k - 1. Where that epoch is empty, the record says that an empty epoch was recomputed: that shows the procedure and is no recomputation of epoch 0's receipts. (f) The independent audit covers epoch 0 and the epoch in which the standard round was in fact worked. The host's audits, the input of the hosted job and the evidence name the same epochs, and receipts recorded across an epoch boundary are covered where they were recorded. | review of design revision v0.1.6, relayed by the owner with the instruction to issue the update, 2026-11-24 |
| A70 | The owner adopts the advisor's recommendations on Q17 to Q29, each as it is recorded with its question (12.2), its conditions included. He first asked the executor whether it had an evident objection to any of them; it had none, and it named what the adoption carries with it (6.7). The choices these questions put up - P42 to P45, P47, P48, P50, P51 and P54 to P60, as they stand after the reviews - are approved as design: the plans that carry them out are what the next version of the ledger and the production increments are built against and reviewed with. With Q26 the choice that A64 left is made: the facts of a piece of work are kept apart from the confirmation that leads to the subsidy (P60, in the place of P40). The second item of Q16 is settled by that, and work whose demander does not confirm is in no epoch's GMU, measured or subsidized. Nothing is built, deployed or spent by the adoption. Each implementation still goes design, ruling, code; the limits of A53 stand; Q13 to Q15 and the rest of Q16 are not ruled by it. | owner, 2026-11-24: his own statement to the executor, made after the executor answered that it had no evident objection |
| A73 | The owner's execution instruction of 2026-11-25, as a whole. It gives the scope and the direction of the work. The seven items of the executor's memo on Q13, Q14 and Q16 are mapped onto it one by one and are not one gate for all later work: an open matter holds up the work that depends on it and no other. Round R2a is recorded as accepted technically by the advisor on 2026-11-24, within its stated scope, with the source, the date, the evidence commit and the scope kept; the pending state at `b53e52f` stays as history, and no separate statement of a technical acceptance by the owner himself is needed to close the documents (6.11). A71 and A72 keep their ids and are classed as review records and authorized follow-up, not as a blanket approval of other open design (1.1). The correspondence of the deployed Cell Accounts' code with the published bundle is cited with its boundary - it was not recompiled independently - and is no longer listed as without evidence. The scripts, the pinned versions and the result records of the tests and of the account checks are kept, and not only the counts. Deployment, signing with a live key and operations with funds are handled by concrete operation packages within existing authority. The mainnet's work stays separate: its readiness is read first, and a planned time is not written as a condition met. | owner, 2026-11-25: the execution instruction, drafted by the advisor and sent by the owner; his ruling by his explicit statement of the same day (14.1) |
| A74 | Q13: a bounded signed delegation, with the direct entry kept. The next version of the ledger gets a bounded delegation signed by the account (route A), designed and implemented locally. The account's own `execute` stays a legitimate, compatible entry and is not described as infeasible at the level of the contracts. Generating a limited authorization on the host where the original key is, with a reviewed one-time script at a pinned version, is accepted in principle; it is not an export of a cell's key to a second worker. The script, the format of the authorization, the local tests and the operating notes are done now. A live key is used only when the new ledger's identity, the readable typed data, the digest and the exact authority are fixed and have been reviewed as a concrete operation package; no broad permit is signed for a ledger that is not known. Seven conditions: (1) a permit binds the chain, the ledger, the account, the delegate, the operations, the validity and an authorization version or nonce; G0 submission and tender confirmation are named separately; it gives no arbitrary execution, no transfer or approval of assets and no further delegation. (2) The original key enters no command line, log, archive, copy or worker configuration; the signing process sends no transaction and takes over no nonce of a running service; everyday operation uses the separate delegate key only. (3) A single permit can be revoked or an authorization version invalidated, and a revoked permit cannot be restored by registering it again. (4) The effect of a change of owner or operator is stated and verified: a signature that was checked once at registration cannot be said to follow the account's ownership. (5) A delegation does not, by default, go around the cell's safety suspension and its AID rules for the operation: a successful ERC-1271 check of the owner is not those checks, the consumer has an explicit guard, and the paths that revoke and invalidate stay usable. (6) What is specific to FOGA sits in a separate, optional policy or adapter; the kernel names no address of FOGA or of Finchain. (7) Participant, sender and gas payer are recorded apart, with the run that initiated the work; an owner's authorization of a delegate does not show that the agent's runtime initiated the work, or who ran a model. The local tests cover a wrong domain, an excess of authority, replay, expiry, revocation, a rotation of the owner, a safety suspension, a repeated submission, an unknown answer of the endpoint and recovery after a restart. Replacing the operator slot is not the default shortcut; if it is ever chosen, its effect on the running service, on authority and on recovery is stated separately. | owner, 2026-11-25: the execution instruction, drafted by the advisor and sent by the owner; his ruling by his explicit statement of the same day (14.1) |
| A75 | Q14 and Q16: one minimal, complete new version of the ledger, on which round R2b runs. The deployment of round R2a and all of its evidence are kept, and a versioned manifest links the two. (a) The operator cap: per epoch and pool, the operator's aggregate share is computed and capped first and then divided among its addresses in proportion to their eligible GMU, the address cap being kept where it is needed; integers round down, and what rounding and the caps leave is not allocated again. The attribution of an address to an operator is fixed, for its epoch, when the contribution is accrued: a later reorganization changes no past allocation, and an old epoch is never read with the present declaration. The early subsidy of the new version requires a declared operator; an undeclared participant keeps measured GMU where the confirmation is rightful and the other conditions of measurement hold, and has no subsidy-eligible GMU. That is a condition of the early subsidy and no rule of admission to the network. It is said that the cap on the aggregate does not remove every gain from several addresses; operator-level GMU caps, or counters per demander and per pair at the level of the operator, are a separate enhancement and no part of the meaning of A35. The percentages, the budget and the epoch parameters of a test are configuration, and the example values of round R2a do not become permanent. (b) Work facts and receipts, as adopted with P60 and Q26: a fact takes no contribution id, content key, cap or GMU; a confirmation needs no fact and is not hindered by one that a third party recorded first; a confirmation does the checks of rightfulness, the test and the taking of the content key, the recording of the receipt and the accrual in one transaction; the same source again is idempotent, and another source with the same controlled task is not measured twice. The adopted fields - role, work id, parent, envelope commitment, content key - are kept, with their encoding and version stated. A frozen epoch is not rewritten. (c) The authority at settlement: rounds R2b and R3 stay within test points that cannot be redeemed and keep, disclosed, the limit of A38. Before any PoUW subsidy of value a complete mechanism for the history of authority and its evidence is required; the direction to study first is that the evidence is verified before a formal receipt exists, and recording contributions first and deciding rewards later needs a reward settlement layer designed on its own. A deduction in the next epoch after a later verification is not put into a receipt that cannot change or into an epoch that is frozen. A customer's bounty and a PoUW subsidy stay apart, and neither is made a precondition of the other. | owner, 2026-11-25: the execution instruction, drafted by the advisor and sent by the owner; his ruling by his explicit statement of the same day (14.1) |
| A76 | Q15, and the client's audit. Round R2b keeps the independent recomputation on a hosted runner that holds no participant key. A second endpoint and a second implementation are enhancements, each named with its own value and scope; they do not reopen round R2a. The client's logs and all of its reads of state are fixed to one finalized block; that block's number, hash and timestamp are recorded; the close record and the events are verified within that cutoff; the block's time and the time of the actual observation are recorded apart. This work proceeds now, and the part that depends on the new interfaces is connected when they are fixed. | owner, 2026-11-25: the execution instruction, drafted by the advisor and sent by the owner; his ruling by his explicit statement of the same day (14.1) |
| A77 | The six choices on the open points of the design of ledger v2, and the six corrections of its first revision (14.2). O1: for both delegated operations the guard for FOGA cells requires a satisfied safety verdict and, where an AID registry exists, an ACTIVE anchor, together with the completeness of the presented bindings or an equivalent proof for a fixed registry. O2: the steward binds a guard and the permit confirms it as well, with a binding version that only rises, so that a rebinding from A to B and back to A does not restore an old permit. O3: a new condition of the early G1 subsidy - worker and demander both have a declared operator; work that does not meet it keeps its rightful measured record and has no subsidized GMU; the condition is not widened into a rule of admission or a proof of independence, and no condition on the judge is added with it. O4: the origin may be recorded in an event, as the top-level sender of the transaction only; nobody is thereby held to have borne the fee. O5: the audit at one pinned finalized block is built at once, as already required, without a silent fallback to the latest block. O6: the names stand in principle; the interfaces and the typed statements are fixed with the revised fields and meanings. The corrections, to be completed before the interfaces are frozen: (1) no general promise that a rotation of the owner ends an old permit at once - a check at each use shows only that the account accepts the signature now - with a test of the counter-example in which the former owner stays a signing operator, and the procedure of revocation, minimum nonce and rotation stated; (2) revocation in the namespace of an account, the typed `Revoke` and `RaiseNonce` statements written out with their domain, and a test of revocation under suspension that names the path it uses: that the ledger asks no guard is not that FOGA's `execute` can be called; (3) the G1 adapter verifies the delegate against its own real caller and the permit's account against the tender's owner; no caller states a sender, and the origin takes no part in authorization; (4) the `duplicateOf` field and the zero pointer of `not-a-task-unit`; one occupancy of a controlled content key per ledger, across profiles, specifications and epochs, taken by the first rightful measured receipt even when it draws no subsidy, and never by an invalid fixture, a wrong demander, a fragment of a task or a public fact; (5) a narrower statement of what the audit of a past authority shows - the registered authority that the events make visible apart from the actual executor of a verification - with `unknown` or `evidence-insufficient` recorded where it cannot be determined, the complete proof of history before any subsidy of value staying in its stage; (6) the zero denominators, the relation of the cap parameters, the meaning of a zero in the query of the operator history, the precedence of the reasons, the key of a G0 instance and the encoding of the report hash. | owner, 2026-11-25: the choices and corrections, drafted by the advisor in its walk-through of revision 1 and sent by the owner; his ruling by his explicit statement of the same day (14.1) |
| A78 | The five closing corrections, and the baseline of the implementation. Revision 2 of the design is the baseline of the local implementation. The main directions are not opened again; code and tests proceed; the complete interfaces are fixed when the closing items are done, and no round of text alone comes first. (1) Ending an old permit is told from taking away an old key's signing authority. A former owner that is still a signing operator can sign a new permit that meets a raised minimum nonce. Where the aim is that the old key leaves PoUW authorization, its signing right is first taken away with the account's own management functions; then the old permits are dealt with, and it is verified that the old key cannot sign a usable new permit. Both cases are in the tests: raising the nonce alone still allows a new permit, and after the signing right is taken away a new permit is refused. (2) The wording on `execute` under a suspension is narrowed: FOGA has a de-risk path that passes when its conditions hold, and the local check showed a refusal for one test configuration and one target call, not for every target. The signed revocation, the signed raising of the nonce and the delegate's renouncing stay as designed, with the note that a signed path depends on the account accepting the signature at that time. A local reproduction of the on-chain configuration is not recorded as a transfer of ownership of a deployed cell. (3) Before the interfaces are frozen: `FactData`, `G1Extra`, `Receipt`, `Status` and `Profile` in full, the necessary events and errors, the guard's binding in force and pending, the exact encoding of the ledger's and the facts' domains; the complete typed statements `Permit`, `Revoke` and `RaiseNonce`, the compiled interfaces, and fixed test vectors on which the contract and the off-line signing agree. A binding version is not reused when a binding is changed again for the same epoch that has not begun. (4) The complete canonical encoding of a report is fixed, RFC 8785 being advised, with large integers kept exact from the read on, by schema. Row L35 compares one report body recomputed by two implementations; two runs with different times of observation have different hashes of the whole report, and that is as it should be. (5) The audit of a past authority judges a change by the same source, the same token and the acceptance's transaction; it keeps the registered address that the events show apart from the state of the evidence for the actual verifier, and records `evidence-insufficient` where that cannot be shown. The next delivery, on the base of commit `16d8bb6`: the local implementation, the complete interfaces with their encodings, the actual results of the 35 rows of the test matrix, the client's audit at one pinned block and a reviewable difference; the account check and the ledger's tests, which have not run, are recorded apart and neither stands in for the other. How an adoption is recorded: on the owner's explicit statement, with its actual source, the date of sending and the scope of the adoption; never on the ground that the owner did not object. | owner, explicit statement of 2026-11-25 (14.1); the five corrections drafted by the advisor in its review of revision 2 |
| A79 | Work that proceeds in parallel and is no precondition of the ledger. (a) The independent components of the first production increment start without a further confirmation, Q17 to Q29 being adopted: the structured-extraction specification, its instruction, output schema, canonicalization rule and fixture set; the format, grounding and reference checks, reported apart; the metering interface, the evidence envelope and the off-line recount; local copies of the schemas of the pinned ERC-8506 revision, with the validation of concrete records; the operating report and the reconciliation of prepaid service credit. The model, the tokenizer, the template and the serving configuration are pinned when they are actually chosen; what is not pinned yet is an interface and a statement of candidates, and no count or execution evidence is invented. Fixed GMU, qualified service units, model usage, the customer's payment and the actual cost stay apart. (b) Two discussion drafts are started: a plan for the replication of nodes and for the first operators, and a framework for platform Tokenomics with its points for ruling. Both are design and simulation; the ruling on token parameters, the implementation, the deployment and any issuance stay steps of their own. The figures of their scenarios remain assumptions and are no approved places, prices, configurations or rights; historical test points stay unredeemable, and no promise of a later exchange is added. Replication creates new identities and copies neither a chain-administration or sequencer right nor an existing cell's key. Neither draft is a precondition of the ledger's implementation. (c) Finchain, FOGA and this repository stay separate; the three repositories stay public; credentials, personal configuration and customers' private data stay apart. | owner, 2026-11-25: the execution instruction, drafted by the advisor and sent by the owner; his ruling by his explicit statement of the same day (14.1) |
| A80 | The review of the local implementation of ledger v2 (release 0.1.4, commit `b3e07df`). Its main technical review is passed, with three corrections of tools still to be closed (A84). The advisor ran the 131 tests and the rehearsal of 41 checks again on its own, and found the five new compiled interfaces equal to a fresh compilation (15.2). `main` is at `b3e07df` and its whole tree is the delivery; the next delivery has that commit as its base, and the package of 52 files is not uploaded again. The main directions of the design are not opened again. The tests that pass are evidence of a local implementation and are not recorded as an acceptance of round R2b. | owner, explicit statement of 2026-11-25, 04:22 UTC+8 (15.1); the points drafted by the advisor in its review of the implementation |
| A81 | Q30: the interfaces of ledger v2 are frozen - the interfaces of the contracts, the complete types, the encodings of the three signed statements and the fixed vectors, as they stand at commit `b3e07df`. The freezing of the interfaces and the finalizing of the deployable bytecode are recorded apart: the first is done by this ruling, the second waits for A82. | owner, explicit statement of 2026-11-25, 04:22 UTC+8 (15.1); the points drafted by the advisor in its review of the implementation |
| A82 | Q31 and P66: the v2 ledger is built through the compiler's IR pipeline. The results of the tests and of the size with solc 0.8.24 are kept, and that build is not taken as the final build of a deployment. The v2 contracts get a compile boundary of their own. solc 0.8.39 is verified first and then locked; the check of the official list of known bugs, the compiler's complete version and its settings are recorded; the existing v2 tests, the fixed vectors and the size gate are run again, and then the build is made. The kernel's compile boundary and its six committed builds are not touched, the compiler is not replaced for the whole repository, and no release of Finchain or of FOGA is required. | owner, explicit statement of 2026-11-25, 04:22 UTC+8 (15.1); the points drafted by the advisor in its review of the implementation |
| A83 | P61 to P65. P61 is adopted as the interface for task units; the module that actually shows membership and the issuer is delivered in its later scope. P62 is adopted as the rule of bounded checks of the local implementation; the behaviour of real cells and the gas margin are measured in the step already set for it. P63 is adopted with its semantics corrected: a statement can be submitted once it is signed, and the state of the ledger changes when the transaction succeeds; a signed entry verifies the present authority every time, and a repeat is idempotent only after that check has passed. P64 is adopted once the two corrections of input handling of A84 are made. P65 is adopted for the recovery of a transaction that is already recorded. | owner, explicit statement of 2026-11-25, 04:22 UTC+8 (15.1); the points drafted by the advisor in its review of the implementation |
| A84 | Three corrections of tools, delivered first and as a small delta. (1) `scripts/sign-permit.js`: `--out` creates its file exclusively and refuses to overwrite a file that exists. Regressions cover the same path, an output that exists, a symbolic link and a hard-link alias, and show that the bytes of the input key are unchanged after the refusal; a new output path succeeds as before. (2) `client/lib/canonical.js` refuses an array with an empty slot explicitly; `scripts/report-hash.py` refuses a JSON key given twice, nested objects included; a regression for each. (3) The wording of P63 is made exact (A83), and leftovers of wording are corrected with it, among them that a public fact is not made automatically. | owner, explicit statement of 2026-11-25, 04:22 UTC+8 (15.1); the points drafted by the advisor in its review of the implementation |
| A85 | The hosted run of the existing workflow, started by hand once the small delta is uploaded and checked: manifest `deployments/finchain-sepolia-r2.json`, epochs `0 1`. It is recorded as the new client's verification of the existing deployment, on a public endpoint and with an audit at a pinned block. The commit, the link of the run, the exit results and the reports are kept. Each report records its own snapshot as it was. Round R2a is not reopened and its original evidence is not changed. The run does not wait for the build of v2. | owner, explicit statement of 2026-11-25, 04:22 UTC+8 (15.1); the points drafted by the advisor in its review of the implementation |
| A86 | The next delivery, and what stays. Its main line is the reproducible build of v2 with the deployment tooling, the client for v2 with its audit, and the run record. The production module and the two discussion drafts proceed in parallel. A signature with a real key, a deployment and an operation on a chain continue to follow their own operation packages. Finchain, FOGA and this repository stay independent. | owner, explicit statement of 2026-11-25, 04:22 UTC+8 (15.1); the points drafted by the advisor in its review of the implementation |
| A87 | The owner's adoption of 2026-11-26, 02:38 (UTC+8), in words of his own, after the advisor's reviews of releases 0.1.7 and 0.1.8: the direction of P71 to P76, and the advisor's specific recommendations on P69, Q33/P70, Q32 and P68. Q33/P70: a v2 deployment takes copies of `AuditV1` and of the seed source compiled inside the v2 boundary, with the algorithm, the identifiers and the encodings unchanged, and the new `AuditV1` bound to the new ledger; the deployment tooling and the manifest proceed on that basis, as local development. Q32: an isolated, bounded check of the old compiler's known defect; the old builds are not replaced, round R2a is not reopened, v2 is not held up. P68: the v2 client's official outputs are created, never overwritten. The owner asked that the advisor's recommendation, his adoption and the executor's evidence stay distinguished, as A66 has it. He also stated that release 0.1.8 is not yet accepted and named the two corrections to make first (19.2); that M29 needs no further run and no full rerun of the mutation check is needed; that the production module is a precondition only where its profile is used in a round, the first production increment keeping its parallel relation to R2b and R3; and that Finchain, FOGA and finchain-pouw stay independent, with every deployment, host-key signature and chain operation under its own operation package | 2026-11-26 |
| A88 | The numbering of the packages. The owner's instruction of 2026-11-27, 00:20 (UTC+8), in words of his own: the product packages are numbered from 0.2.1 on, and the last number does not go past 10. From release 0.2.1 the design revision takes the same number as the software release | 2026-11-27 |
| A89 | The owner's adoption of 2026-11-29, 18:19 (UTC+8), in words of his own: having heard the advisor, he adopts the matters put to him that day and the advisor's recommendations of the same day, and starts the next stage. As recorded: (1) the advisor's technical acceptance of round R2b, B1 to B8 (26), the round run with release 0.2.3 and release 0.2.4 a later correction of a tool; (2) P83 and P84 as corrected; (3) the stage named "R2 (R2a and R2b): the two routes technically validated; R3 and the entry into P2 next"; (4) two lines in parallel, neither a precondition of the other: round R3 and the first production increment; (5) round R3 on the profiles `g0.ref` and `g1.tender`, the production module no precondition of it (A87); (6) round R3 on the deployment of round R2b, its budget not reset by default - a test parameter version only if decided apart - with a configuration of its own for the round and a check of the new state before it; (7) its third party an outside participant that controls its own account and client, asked to run no node, to install no FOGA and to write no client; (8) the conditions of the model kept, a comparison of candidates in a later package, one main and one in reserve chosen, the first run connecting one supplier, the components that do not depend on the model built meanwhile (A79); (9) the existing work on A, the replication of nodes and the first operators, and B, Tokenomics, continued, neither a precondition of the two lines; (10) round R3 a permissioned pilot for non-redeemable test points that may keep the existing steward, the third party told the steward's powers and every steward action recorded - not the governance of a public operation, and Finchain's deferral of its Safe not carried over to this repository. The advisor's recommendation, his adoption and the executor's evidence stay distinguished (A66) | 2026-11-29 |
| A90 | The owner's ruling of 2026-12-02 (UTC+8), amending A15: the third-party round R3 widens verification and runs in parallel; it is not a condition of the mainnet. PoUW goes to the Finchain mainnet once the tests on Finchain Sepolia are done, first with the mainnet's two nodes, parallel to the testnet's on the same hosts (the Mac mini and E05). A15's text stands as recorded; this row supersedes its condition of third-party acceptance. | owner, 2026-12-02 |
| A91 | The owner's choices of 2026-12-03 (UTC+8) for phase 1 of PoUW on the mainnet, given as answers to three questions: (1) the mainnet has no ERC-8414 contract, and one is deployed with PoUW, from this repository's copy of the standard's reference source with a build record of its own, the existing builds unchanged; (2) phase 1 is a deployment followed by one round worked for real - the ledger and the profile deployed once, a round of five inference tasks answered by MiniMax through the round runner, one G0 audit job, then the close records and the audits; (3) a bounty of 0.0001 ETH a tender, the least the parameters allow. The package that carries them out is `mainnet-operation.md` (38) | owner, 2026-12-03 |
| A92 | The owner's adoption on 2026-12-05 (UTC+8) of three recommendations of his advisor, which opens the post-quantum round (39): (1) before the Tokenomics is final, its design constraints say who keeps which entitlements after a change of key - a holder can migrate, earned entitlements and work records carry over and are paid once, an old authorization can be retired, and a migration happens while the old credential is still trusted or against a recovery credential registered beforehand; (2) the high-privilege keys of both chains are inventoried, with their rotation and revocation, before ordinary worker wallets; (3) one small, complete migration is rehearsed on Finchain Sepolia 85422, beside the work on 8454. No signature scheme and no mainnet date is chosen: both follow the rehearsal's results | owner, 2026-12-05 |
| A93 | The owner's adoption on 2026-12-07 (UTC+8) of his advisor's two recommendations of the same day (41.1), in his words "formally adopted, closing P1 (phase 1 on the mainnet) and PQ-2 (the key inventory)": phase 1 of PoUW on the Finchain mainnet is accepted as its records show it, with the shift to epochs 2 and 3 and the smaller fundings (40.2), and PQ-2 is accepted as finchain's `docs/key-inventory.md` and its read-back of 2026-12-05 record it. Both items are closed. PQ-3's run on Finchain Sepolia, which the order of 39.5 put after phase 1, is free to follow | owner, 2026-12-07 |
| A94 | The owner's adoption on 2026-12-08 (UTC+8) of his advisor's answers A to D of the same day (42.1), in his words "basically right; only A: Claire, explicitly": (A) the worker of round R3 is Claire Yang, operations director of Finchtech.ai, on her own computer with a work key she makes and keeps there; as an employee she is recorded as internal operational verification, and the evidence of a participant from outside the project is kept for a later round; the hosted runner's recomputation counts as the second (C8), and the worker's own audit is evidence beside it; (B) the first acceptance of M6 is Node-C as one AI node completing one checkable piece of work: its chain node QUALIFIED, caught up after a restart and agreeing with another node on a finalized block's hash and state root; a FOGA test cell on it, its account, agentId and health checkable, its model and provider kept private; one PoUW work by an authorized path that ties the cell's identity, the actual worker and the receipt together - first, if need be, as the node operator's own work wallet, recorded as such; (C) the Tokenomics version 0.1 written now on three anchors: structure before numbers, with example figures only in stress tests; FCT first a capped start-up incentive and the boundaries of parameter and budget governance, bonds second, payment optional, gas staying ETH, each work type accounted apart, PQ-1 as its first chapter covering the same address and a new address; packages, financing and protocol rewards apart, no FCT with an early seat, no conversion promised for test points; (D) in parallel: PQ-1 and the Tokenomics version 0.1 the executor's next delivery, round R3's package prepared now and bound when the worker confirms, M6 carried by Node-C's operator, the ML-DSA comparison the next cryptographic test on 85422; none a condition of another | owner, 2026-12-08 |
| A95 | The owner's adoption on 2026-12-11 (UTC+8) of the four items his advisor recommended on 2026-12-10 (43.6), in his words "follow the advisor's opinion: carry it out and adopt": (1) the principles G1 to G6 and the four classes of value of the correction of 2026-12-10, as design principles and not an approval of any FCT issuance (43.1); (2) ECO-1's framework of roles and contributions, `role-payment-matrix.md`, its incentive parameters left to ECO-4 (43.2); (3) PQ-3's technical closure on Finchain Sepolia with P132 (42.1, items 1a to 1d): PQ-3 is closed; (4) option A for the mainnet 8454: no signature scheme enabled and no date set until the ML-DSA comparison and a security review (42.1, item 2a). None changes a mainnet contract, a chain key or a Tokenomics parameter. The same words direct the executor to carry out the advisor's review of release 0.4.6 (44.1), which release 0.4.7 does | owner, 2026-12-11 |
| A96 | The owner's direction on 2026-12-11 (UTC+8): round R3 is a line of its own, held by none of the other work, and runs at the weekend, two days on; in his words, Claire's and Victor's Node-D and Node-E run together. Read as the advisor read it the same day: Victor Zhou, technical lead of Finchtech.ai, takes part as the round's second worker beside Claire Yang, on his own computer with a key of his own, under a round file of his own (`r3-operation.md` 4.1); both are employees under the project's common control and are declared under one operator, and the state of their Finchain nodes is no condition of the round (45.3) | owner, 2026-12-11 |
| A97 | The owner's strategic alignment of 2026-12-11 (UTC+8), brought from his discussion with his advisor and adopted in his words as the program, with his one correction: PoUW is Proof of Useful Work, not proof of token consumption; the four classes of value stand, AI intelligence production and verification its body; the complete Finchain AI Node is the reference template and not an entry condition; the three stages and five segments are a maturity of economic relations, not code versions; the network is in Stage 1A, with the mainnet technical path proven and independent revenue not; two thresholds remain - from verified AI work to a cell that keeps operating (M6 and 1B), and from a useful-work economy to a sustainable FCT incentive economy. The order of the work: M6, the complete AI Node as the PoUW base unit, is Finchain's first priority; then the first independent customer's real payment; then the 1B agent procurement loop; then Tokenomics v0.2 with the audit of value-bearing contracts; then a capped FCT pilot and the 20-node expansion. His correction: round R3's two-worker run is not important - Claire and Victor cooperate to replicate the nodes; R3 is an auxiliary line that never blocks M6, its finished work kept. The first delivery is M6's integration design and implementation package (`m6-ai-node.md`). On the same day he chose M6's integration hosts: E05 (Node-B) and Mac Mini II (Node-C) together, each a complete unit | owner, 2026-12-11 |
| A98 | Q34 and Q35 ruled on 2026-12-14 (UTC+8), this repository's suggestions adopted in the owner's words: `cell-b` on E05 moves to the current FOGA release (3.2.0) at M6-0; the Node-C cell is born now, before the `pouw` module ships, so that its admission and M6-0's reads are done early, and takes the module by configuration later; both units of M6 stay under operator 1, the control being one | owner, 2026-12-14 |
| A99 | The owner's ruling of 2026-12-14 (UTC+8) on `cell-b`'s keys: the cell keeps its one key as owner, operator and guardian for M6 - no separation now - so the unit's worker sends through the account as its owner, and the account's allow-list, validity and daily cap are not what bounds it (FOGA's revision-3 rule); the separation of the keys that FOGA's own advice recommends before unattended operation is deferred, not refused. The same day he had the first M6-0 read made on E05: `pouw cell-check` of `cell-b` at the finalized block 1387621 (epoch 175), read-only, the record in `evidence/m6/` (48.2) | owner, 2026-12-14 |

### 1.1 Review and authorized follow-up records

A71 and A72 retain their identifiers for existing references. They classify advisor reviews
and owner-authorized document/evidence follow-up; they are not additional owner rulings on
open design choices. Their former placement in the Approved table did not adopt those choices.
The subsequent R2a technical acceptance is recorded separately in section 6.11.

| Id | Review and follow-up record | Source |
| --- | --- | --- |
| A71 | The review of design revision v0.1.7, and the consolidated documents of v0.1.8. The review accepts v0.1.7 and closes three matters of the round before: the fallback of the runbook of round R2a, as it is written; the rightful delegate of a named demander, in the plan and in row S25; the budget that fees belong to, as rule 12 of `supply-and-payment.md` 4.3 with row F26. It finds that the record kept the review's acceptance apart from the owner's adoption. Its principle for what follows: a matter that is still open holds up the work that depends on it and no other - Q13 to Q29 are not one gate for all later work, a necessary upgrade of the ledger does not wait for every production field, and the providers of the second increment are chosen when it opens. At the owner's request the advisor then wrote the consolidated documents of v0.1.8: the nine documents, with the executor's v0.1.8 and the remaining clarifications, as one set. The owner relayed them with the instruction to walk through, take in and update; the executor checked the nine files against the advisor's checksums and took them as the repository's documents (6.9). | review of design revision v0.1.7 and the advisor's consolidated documents, relayed by the owner with the instruction to walk through, take in and update, 2026-11-24 |
| A72 | The review of the run of round R2a, and what closes the round. The review rebuilt the host's two record archives from the text they were sent as and found their hashes and the manifest's as stated; found the five builds of the deployment record to be the committed ones; and recomputed both epochs' totals, caps and allocations from the receipts: they are as reported. It supports the manifest as the input of the hosted audit and finds nothing in the kernel that has to be done again. One matter is to be closed with evidence. An audit of release 0.1.3 reads the receipts up to the finalized block and the `sealed` flag at the latest block, so that a report whose finalized block is before a close record does not show that the close record is final. The figures are not in question: an epoch that has ended cannot change, and a close record changes no figure. The round is closed on conditions read from the chain and not on an estimate of time: (1) the finalized block the hosted audit reads up to is not before the close record's block; (2) that block's number, hash and time are on record; (3) so are the receipt of the close transaction and the `EpochSealed` event of the right ledger, with the receipt's block hash equal to the chain's and its block within the finalized block read; (4) the same for epoch 0. An earlier report stays as it was made, with the mixed reading said. The hosted run passes when both of its jobs succeeded - an artifact is also uploaded by a job that failed - its `run.json` names the repository, the commit, the manifest and the epochs, its deployment check and both audits say `ok` for the right chain and ledger, the reports agree with the host's in full, and the table hashes are equal; a table hash covers the workers' addresses and their allocations and nothing else. What the round then establishes, and no more: the kernel ran both parameter modes on Finchain Sepolia as a controlled self-test of one operator's wallets, and another environment, with the same reference client and the same public endpoint, checked the deployed code and wiring and recomputed the finalized history. The deployment check reads at the latest block and is described so. Recording the block and the source of each read is for the next version of the client. What the review names as next, once the round is closed: to converge Q13, Q14 and the rest of Q16, the parts of the first production increment that need no new ledger going on beside that. That is an order of work it recommends, and it rules on none of those questions. | review of the run of round R2a, relayed by the owner for the executor to go through, 2026-11-24 |

The rulings of the reviews and of the alignment are recorded here in condensed form from the
owner's relay of them. A review's own text governs wherever a wording here falls short of it, and
for A40-A54 the two aligned documents do: `architecture.md`, and `genesis-mining-mvp.md` 14 and
15. A55-A62 and A64 condense what the review of design revision v0.1.4 required, A65-A67 the
review of v0.1.5 and A68-A69 the review of v0.1.6, each with the owner's instruction on it. What
a review recommends on an open question is not in this table: it is with its question in section
12 until the owner adopts it (A66). A70 is such an adoption, and so are A73 to A79, of
2026-11-25: who drafted and who sent each of them, and the statement of the owner on which they
rest, are in 14.1. It rests on the owner's own
statement, and the recommendations it adopts stay worded with their questions (12.2). A71
condenses the review of v0.1.7 and says where the consolidated documents of v0.1.8 came from;
A72 condenses the review of the run of round R2a. The owner relayed that review for the executor
to go through, and himself made the second hosted run and the close evidence that it asks for.
Neither entry records the later R2a acceptance; that outcome is in section 6.11. Their
classification does not change A70 or reopen the production choices it adopted.

## 2. The formal review of v0.1.1 and how it was applied

### 2.1 The rulings

| Ruling | Applied in R1 as | Where |
| --- | --- | --- |
| A19 | Two profiles exist: `g0.ref` (one function, `AuditV1`) and `g1.tender`. The contracts and the documents state what an accepted G0 receipt shows - presence and a conforming submission - and that it shows no amount of computation | `genesis-mining-mvp.md` 5.2, 5.3; `contracts/functions/AuditV1.sol` |
| A20 | No tier factor exists in the contracts: GMU of an accepted unit is the profile's base. No identity binding is read | `genesis-mining-mvp.md` 6 |
| A21 | Receipts count in the epoch they are recorded in and the totals are kept as they come in, so an epoch is frozen by time and its allocation is a pure function: nothing is submitted at the close, in one call or in pages. This is stronger than a bounded single close (P20) | `genesis-mining-mvp.md` 7.3, 7.4 |
| A22 | The seed is kept and described as what it is; the documents, the contracts' comments and a test say that it is predictable to whoever captures it. The open problems are listed as conditions for any valuable subsidy | `genesis-mining-mvp.md` 5.1, 13.6; test X9 |
| A23 | G0 is verified by recomputation in the submitting transaction; G1 takes ERC-8414's settlement as the verdict. No challenge window, overturn or commit-reveal exists. The conflict in the old `g0.ver` timing and the design kept for it are written down | `genesis-mining-mvp.md` 4, 5.4, 13.1 |
| A24 | Operators are declared; a tender between addresses of one declared operator is classed `declared-related` and not subsidized. An epoch that subsidizes such tenders needs a parameter set that says so, and every audit of it is labelled `controlled-self-test`. The roadmap's R2 is reworded accordingly | `genesis-mining-mvp.md` 7.5; `roadmap.md` 3; tests D9, D10 |
| A25 | The checks are kept and two are added (P22, P24). Each rule is listed with what it does not establish; a test shows the bypass that remains | `genesis-mining-mvp.md` 7.5, 7.6; tests D6, D11 |
| A26 | The contracts keep no balance, cannot receive funds and have no function that issues, transfers or claims anything; a test enforces it | `genesis-mining-mvp.md` 8; test X11 |
| A27 | One table of rules, each with its test; receipt, verdict and eligibility are three records | `genesis-mining-mvp.md` 4, 9 |
| A28 | The matrix marks every row as R1, later round or deferred, and names the test of each R1 row | `acceptance-matrix.md` |
| A29, A30 | No change outside this repository. The revision keeps the architecture's layers and reduces the modules; nothing in the list of exclusions is built | `architecture.md` 3; `roadmap.md` 2 |

### 2.2 The three protocol-level problems the review named

| Problem | State |
| --- | --- |
| The G0 seed can be predicted and its capture timed | Not solved, and no longer claimed: A22. Harmless in R1 because the one function has no cost worth saving; a condition for anything of value (`genesis-mining-mvp.md` 13.6) |
| The `g0.ver` state machine contradicts itself: a finding committed inside a challenge window and revealed after it cannot bear on a verdict that became final when the window closed | `g0.ver` is deferred (A19, A23). The kept design has four disjoint intervals and no verdict before the reveals are in (`genesis-mining-mvp.md` 13.1) |
| Paged settlement without a fixed global denominator lets the order of pages change the result | Removed with the pages: the denominators are fixed at the epoch boundary and the allocation is a pure function (A21, P20). Test X10 reads and seals in different orders |

### 2.3 Corrections the review required

| What v0.1.1 said | Correction |
| --- | --- |
| Roadmap R2: the tender between the OG cell and cell-b is eligible "because they are distinct parties" | They are two addresses of one party. Being distinct addresses satisfies a formal condition and proves nothing about demand: A24, `roadmap.md` 3 |
| Matrix D6: splitting work across addresses "changes who holds the points, not how many exist" | Wrong as a defence: one controller with four admitted addresses takes a whole pool against a 25 percent cap. The row now states the bypass and a test demonstrates it: `genesis-mining-mvp.md` 7.6 |
| `finalizableAt = end + longest window` guarantees that every countable receipt is final | Not sufficient once a verdict can be overturned and re-windowed, and it tied the close to the windows. R1 has no windows; a receipt is final when recorded (P19) |

### 2.4 The eight open points of v0.1.1 (`genesis-mining-mvp.md` section 11 of that version)

| Point | Ruling |
| --- | --- |
| Q1 Three G0 profiles, or `g0.ref` and `g1.tender` first | The second: A19 |
| Q2 The two-tier factor from an identity binding | No: A20 |
| Q3 Pinned parameters, the share cap, retire by default, paged finalization | Pinned parameters and the cap stay; one bounded deterministic close; paging only after the denominator is frozen: A21 |
| Q4 The challenge window and who may overturn | Neither in R1: A23 |
| Q5 The G1 eligibility defaults | Kept, without any claim of completeness: A25 |
| Q6 The allocation table as the whole test reward | Yes: A26 |
| Q7 The first miners | The OG cell and cell-b, as a controlled self-test: A24 |
| Q8 The seed source per chain and the first `g0.ref` functions | The seed stays, described as what it is: A22. The first function is the audit of the previous epoch |

## 3. The review of v0.1.2 and of round R1, and how it was applied

The reviewer read the code of round R1 and ruled on it without running the tests again: the
dependencies could not be installed in the reviewer's environment in time. Since v0.1.3 the tests
and the rehearsal can be run on a hosted runner, from a clean checkout, by starting one job
(`.github/workflows/ci.yml`), so that a reader does not depend on an installation of their own.
The workflow first ran on a hosted runner on 2026-11-24: run ci #2,
`https://github.com/garyyang-finchip/finchain-pouw/actions/runs/45353665914`, on commit
`fa765af13f16f2f2b024a2576f665c9b8785ba7e`, status success. Its `test` job ran `npm test` and the
rehearsal from a clean checkout; the rehearsal's record is
`evidence/local-run-20261124T081042Z.json`, 37 checks. Run ci #3 repeated it on the same commit,
also with success. A ci #1 is listed as failed: it belongs to the commit in which the workflow
file was created empty, and an empty workflow file has no job to run (`evidence/r2a/README.md`
7).

### 3.1 The rulings

| Ruling | Applied as | Where |
| --- | --- | --- |
| A31 | No contract was rebuilt. The six deployable contracts compile to the code of v0.1.2, the metadata hash aside: two comments changed (A38), and the interfaces are identical. What is new is the tooling of round R2 | `build/`; section 9 |
| A32 | P19 to P31 are in force by ruling, with the notes of the ruling | section 8 |
| A33 | Unchanged for R2. A channel for receipts that are not subsidized is proposed for the next version of the ledger (P40) | `genesis-mining-mvp.md` 13.7 |
| A34 | The R2 configuration: epochs of 7200 seconds, `splitG0Bps` 1000, a parameter version for epoch 0 that subsidizes declared-related parties and one from epoch 1 that does not. The rehearsal runs this configuration. In round R2a the parties of the two epochs are the operator's two wallets, as A37 allows; the OG and cell-b themselves are round R2b | `deployments/finchain-sepolia-r2.config.json`; `scripts/local-run.js` |
| A35 | Not in R2. The cap per declared operator and the versioned switch are proposed content of the next ledger version (P41); wherever the cap is described, the documents say that it binds an address and that undeclared relations are not identified | `genesis-mining-mvp.md` 7.6, 13.4 |
| A36 | As it was: exact versions in `package.json`, the lock file committed, the compiler the pinned solc-js. The builds a deployment is made from are committed as well, with a test that they are what the sources compile to | `package.json`; `build/`; `test/boundaries.test.js` |
| A37 | The check exists and what it establishes is recorded (3.2); the statement is withdrawn (3.4); R2 is two acceptances (P32, P33); the kernel and the client are shown to treat a contract account as the party (P34); how a Cell Account mines as itself is put up for a ruling (P35) | `scripts/identity-check.js`; `roadmap.md` 3; `test/account.test.js` |
| A38 | The regression test is there. The audit now also reads, from the tender's own log, who owned and who judged a tender when it settled, and reports every receipt for which that differs from what the ledger read. The wording is corrected in the contracts' comments and in the documents. The binding required before a subsidy of value is a kept design (P36) | `test/g1.test.js` and `test/audit.test.js` (row D17); `genesis-mining-mvp.md` 7.5, 12, 13.8 |
| A39 | (1) `scripts/deploy.js` deploys from the committed builds and writes the manifest with code hashes and blocks; `pouw verify` checks a deployment against the builds (P37). (2) is 3.2. (3) `scripts/round.js`, for the operator's wallets, in round R2a: the protocol-level test A37 allows with keys. The OG and cell-b doing the same as their accounts is round R2b, which is not accepted by R2a. (4) `pouw audit`, run by a hosted runner that holds no key (P38). (5) the labels on every record (P39) | `docs/r2-runbook.md` |

### 3.2 A FOGA cell's identity and the sender of the client's transactions (A37)

Established from the source of FOGA 1.0.9 and from the business loop recorded on Finchain Sepolia
on 2026-11-13 (`finchain`, `manifests/evidence/business-loop-2026-11-13.json`).
`scripts/identity-check.js` reads the same facts from the chain; its record belongs to the
evidence of round R2.

| | The OG | cell-b |
| --- | --- | --- |
| Cell Account: a contract - the cell's identity, the owner of what the cell mints, the fulfiller of record of what it delivers | `0x9F76...7aD1` | `0x2Dd0...15BB` |
| The cell's key: one key in the roles of owner, operator and guardian; it signs, and pays the gas | `0x5Fee...fb4E` | `0x7dCE...cd81` |

| Question | Answer |
| --- | --- |
| Who owns a tender that a cell mints | the cell's account: the node mints to the account, through the account's `execute`. Tender 5 is the OG's account's |
| Who is the fulfiller of record | the delivering cell's account. For tender 5, cell-b's account |
| Who judges | the World's hashlock verifier, a contract; the settlement path is `verified` |
| What is the sender of a transaction the reference client sends with a key | the key's own address |
| `pouw work` with a cell's key | records the key's address as the worker. The cell does not appear, and the address is not the one under which the cell's G1 work is recorded |
| `pouw bridge` of a cell's tender with the cell's key | refused by the adapter: `NotDemander(key, account)` |
| Running the client with the key of a cell whose node is running | two programs sending from one key collide on nonces; a FOGA node that finds a nonce of its own used by another program stops the operation as ambiguous and leaves it to be resolved by hand. And the key of a one-key cell is its owner key: giving it to a second program is the way around FOGA's authorization that A37 forbids |

The result: the identities differ. Work done with keys alone is an operator-wallet integration and
is labelled so; a cell mining as its account is another acceptance (P32).

### 3.3 The four questions of v0.1.2

| Question | Ruling |
| --- | --- |
| Q9 An admitted demander and bridging by the tender's owner | Confirmed for R2, with a reservation: A33 |
| Q10 Epoch duration, kinds of epoch and the pool split on Sepolia | Two hours; one controlled self-test and one standard epoch; 10 / 90: A34 |
| Q11 A cap per declared operator | Before R3, in a new version of the contracts: A35 |
| Q12 Hardhat instead of Foundry | Hardhat stays, pinned: A36 |

### 3.4 Corrections the review required

| What v0.1.2 said | Correction |
| --- | --- |
| Roadmap, sections 1 and 4, and architecture, section 5: nothing needs to change for round R2, "the reference client runs beside each cell with the cell's key" | Withdrawn (A37). A key is not the cell, and a cell's tender cannot be bridged by the key. Round R2a is worked by wallets the operator holds; no FOGA cell takes part in it; a Cell Account mining as itself is round R2b |
| The specification 7.5 rule 1, matrix row D5, architecture 7: self-dealing is "never subsidized, in any epoch" | True of a tender as it stands when it is bridged, not of its past. The rule now says so; row D17 and its test show the case it misses; the audit reports that case (A38) |
| Roadmap R2, matrix rows T4 and R1: the kernel "driven by two cells", "a cell's unit restarted" | Reworded for what R2a is; what needs a cell is moved to R2b |

## 4. The alignment of 2026-11-24 and how it is applied

The owner relayed the record of his discussion with the advisor on the production line and, with
it, two documents that state its result: an aligned `architecture.md`, and an aligned
`genesis-mining-mvp.md` with two new sections, 14 and 15. A40-A54 condense them. Both documents
had been written against v0.1.2 and are in this repository now, merged with what v0.1.3 had
established since.

### 4.1 How the two documents were merged

| Document | Taken from the aligned document | Kept or carried over from v0.1.3 |
| --- | --- | --- |
| `architecture.md` | the whole text: the first production commodity and the table of what is implemented and what is future design (1.1), the economic stages (1.2), the three operating dimensions (1.3), the production and economic roles (2.2), the complete AI Node (2.3), the future logical modules (3.2), the account boundary (5.2), the future interface requirements (5.3), the production loop, the three records, GMU and SIG, the reward classes and the ledgers (6.2 to 6.5), the future production threats (7), the engineering position of each later responsibility (9) | the baseline named as it stands; the parties of rounds R2a and R2b (2.1); `pouw verify`, the contract-account route of the client and the tooling of round R2 (3.1); who a participant is (4) and what the check of round R2 found (5.2); the deployment check and the two threats v0.1.3 added (7); the rulings A33-A36 and the rows of the next ledger version (9); pointers to the plans |
| `genesis-mining-mvp.md` | sections 14 and 15 as delivered; in sections 1 to 13 the edits of the aligned document: the loop as a table, the scope and the production objective (1), the production-design terms (2), the wording on gas of a reverted submission (5.3, 9), on the tender's vault and the withdrawal of a credit (5.4), on what GMU does and does not measure (6), the introduction of 13 | sections 5.5, 7.5, 12 and 13.4 as v0.1.3 had them; the kept designs 13.7 to 13.9; the baseline named as it stands; in 14 a pointer to the plans, in 15 the counts of the baseline and a pointer to the matrix |

Sections 1 to 13 of the specification keep their numbers, and no data structure, receipt rule,
allocation formula or interface changed. The architecture keeps the numbers of its ten sections.

### 4.2 How each ruling is applied

As the plans stand after the reviews of v0.1.4 and of v0.1.5 (sections 5 and 6), which corrected
how A47, A48, A50 and A54 were applied.

| Ruling | Applied as | Where |
| --- | --- | --- |
| A40, A45 | The first production profile is planned as one bounded task class with published checks, procured through ERC-8414 by a designated test demander, with its usage recorded by category | `production-service.md` 1 to 5 |
| A41, A42 | The stage names and the three dimensions are used as delivered, everywhere. The stage numbering of A17 is replaced in its wording; its compatibility of forms stands. Each dimension is recorded in a place of its own | `architecture.md` 1.2, 1.3; `supply-and-payment.md` 2; A17 |
| A43, A44 | Recorded; nothing built. The plans name which role each party of the first increment performs | `architecture.md` 2.2, 2.3; `production-service.md` 8 |
| A46 | The envelope's groups are filled in for the first profile; the evidence class of every claim is stated with what it does not establish; three availability cases are told apart | `production-service.md` 4, 6 |
| A47 | The kernel's formula and every recorded figure stay. The first increment keeps a fixed GMU for each task unit that is delivered, accepted and counted, and records qualified units beside it for observation and recomputation - not as a SIG calibration (P45, A57; Q20) | `genesis-mining-mvp.md` 6; `production-service.md` 5, 7 |
| A48, A49 | Roles, parent and child work and the deduplication key - the content key by which a profile counts a task unit once (P55) - are designed into the receipt of the next ledger version (P50); the operating report is specified (P49) | `production-service.md` 7, 8; `supply-and-payment.md` 8 |
| A50, A52 | One purchase record, shared by the manual and the agent routes, whose three parts - payment, service credit, adjustments - keep the six state meanings apart (A58, P56); the failure rows with the handling proposed | `supply-and-payment.md` 3 to 6 |
| A51 | The native-asset rule stays. A design for listed assets is kept as a later adaptation and is in no increment yet | `supply-and-payment.md` 7, 9 |
| A53 | Round R2 and its documents are untouched: nothing of its tooling, configuration or runbook changed in v0.1.4. The production work is planned as increments beside the rounds (P51) | `roadmap.md` 7 to 9 |
| A54 | Deliverable A: this record, the architecture, the roadmap. B: `production-service.md`. C: `supply-and-payment.md`. D: the staged matrix. The fourteen proposed checks carry identifiers and are marked proposed and not run. The milestone is reached through acceptances that are evidenced one by one and is closed by one linked chain of evidence (A59, P58) | `acceptance-matrix.md` 11 to 14; `roadmap.md` 8 |

### 4.3 The seven items of the staged acceptance (A54)

1. A model service bought by a person: the agent produces, the delivery is accepted, and the
   contribution is recorded.
2. The Holder funds or authorizes: the agent buys and renews within a budget.
3. Both kinds of participant work under one work protocol.
4. An external model service and a self-operated model are accepted under one specification.
5. A third party re-checks the usage, the delivery, the billing and the contribution.
6. The Holder's input, the customers' revenue, the protocol's subsidy and the cost of production
   are told apart.
7. A cell recovers after a failure, and a replicated deployment still obeys the rules of work
   deduplication and attribution.

### 4.4 Terms, as the alignment uses them

| Term | Meaning here |
| --- | --- |
| Holder | the party that owns an agent or a cell and supplies its capital or its authority to spend. ERC-8506 calls *holder* the account that holds units of a series; where the two could be confused the documents write "the agent's Holder" and "the holder of the units" |
| Stage, segment | Stage 1 has three segments - Startup, Development, Pre-expansion; Stage 2 is Expansion; Stage 3 is Maturity. A stage is not an engineering number |
| Production increment | a separately reviewable step of the production extension (A53). Increments are numbered on their own, beside the rounds R0-R4, so that an engineering round is never read as an economic stage |
| Service ledger, contribution ledger, reward ledger | the three ledgers of A49. `GenesisLedger` is the contribution ledger and, with its allocation view, a simulated reward ledger |

## 5. The review of design revision v0.1.4, and how it is applied

The owner relayed the advisor's review of design revision v0.1.4: the documents of the alignment
as this repository merged and extended them. Its verdict is A55; its corrections are A56 to A62;
it puts a condition on an older question, A64; and it gives the advisor's recommendations on the
eight questions of v0.1.4 (5.3). Design revision v0.1.5 applied the corrections, in documents
only. It also entered the recommendations as approved, under A63; that entry is withdrawn (A66,
section 6).

### 5.1 What the review checked, and what it did not

It compared the package of v0.1.4 with the two aligned documents and with what this repository
had said of it: the hash of the package; eight Markdown files and no contract, client, script,
configuration or runbook among them; the architecture and sections 14 and 15 of the specification
merged without loss, the differences being pointers and the note on the baseline's counts; the
design revision told apart from the software release; every new acceptance marked proposed and
not run. It did not hold the tree of this repository as it was before the package: that the
package applied to that tree gives the tree of v0.1.4 remains this repository's own verification.
It ran no code and contacted no node. These limits are the review's own statement.

### 5.2 The rulings

| Ruling | Applied as | Where |
| --- | --- | --- |
| A55 | Round R2a and everything it runs from are untouched. The corrections are made in the documents; the new rows of the matrix are proposed and not run; nothing of the next ledger version or of the production line is built | v0.1.5; `roadmap.md` |
| A56 | The usage records are `input_tokens`, `cached_input_tokens` and `generated_tokens`. The delivered text and the canonical result are kept, each with its hash; `canonical_delivery_tokens` is the count of the canonical result and is stated as a part of no other count. The formula is in integers, with `weightScale` 1,000,000 and one division rounded down; a measurement version fixes the scale, the weights, the limits, the counter, the template, the canonicalization rule and the rounding | `production-service.md` 5; rows S6, S15, S16 |
| A57 | Three identities: a request id fixed before the first attempt, the work id of an order on chain, and a content key (P54). The task units of profile version 1 are the members of a fixture set committed by one root; a task unit counts once; a later accepted delivery of the same content is recorded as a duplicate and adds no units, no GMU and no eligibility; a part of a fixture is not a task unit; the scope belongs to this profile version and is not inherited (P55). What the rules do not identify is said beside them | `production-service.md` 2, 4.1, 7; rows S5, S17 to S21 |
| A58 | A purchase record has three parts - payment, service credit, adjustments - and the six meanings of A50 stay apart across them; what "settled" means is tabled per channel, with the channel's own state kept (P56). The budget book and its rules of reservation, for the second increment (P57). The report has lines for prepaid credit, reconciles them exactly and counts one movement of money once; its example is corrected | `supply-and-payment.md` 3, 4, 6, 8; rows F4, F17 to F22 |
| A59 | The first increment is the controlled fixtures, and its acceptance is the mechanism. Three further acceptances follow, each with evidence of its own: a FOGA cell taking part, a supplier that is not the operator's, a customer's own request. The customer's own request comes after the first increment and needs a later version of the profile. When the milestone of A54 is met is proposed (P58, Q27). The wording on what one customer shows is corrected | `roadmap.md` 8; `production-service.md` 10, 11; `acceptance-matrix.md` 11, 14 |
| A60 | The sentence is replaced: an agent that buys is a customer, and the supplier's qualified service to it is a delivery; the agent's own thinking is not a further one | `production-service.md` 8; row S14 |
| A61 | The pin - the repository, the commit, the hash of the specification and of four schema files, the sections used - and the mapping, which says for each record what is claimed: a conformant Unit and a conformant Grade; from the Source and the Receipt a vocabulary and the format of two members, and not those records (P59). The wording on the dependency is corrected wherever it stood | `production-service.md` 4.2; `roadmap.md` 1, 6; `architecture.md` 3.2 |
| A62 | (a) The table compares forms of supply and names the segment in which each first appears. (b) Tokenomics has a row of its own beside the stages, with no stage attached. (c) The wording on the hosted run, in four places. (d) The order: a policy, its implementation, then parameters. (e) One mechanism of x402 as an example, the adapter's pin, the same chain or another | `production-service.md` 9; `roadmap.md` 2, 7; section 3, `acceptance-matrix.md`, `README.md`; `supply-and-payment.md` 9 |
| A63 (withdrawn) | The recommendations are recorded in 5.3 and with their questions. The plans follow them as proposals; Q17 to Q24 stay open until the owner adopts them | 5.3; section 12 |
| A64 | A design that keeps the facts of the work apart from the receipt is proposed for the ruling (P60) and put with the questions on the next ledger version (Q26). The kept design 13.7 points to it | `genesis-mining-mvp.md` 13.7; row D18 |

### 5.3 The advisor's recommendations on the eight questions of v0.1.4

Recorded as the advisor gave them (A66); the review of v0.1.5 maintains each of them. The owner
adopted them on 2026-11-24 (A70), and the plans carry them out in the places named.

| Question | The advisor's recommendation | Where the plans follow it |
| --- | --- | --- |
| Q17 The task class of the first production profile and its three checks (P42) | Agree, as the first controlled profile. Format, grounding and reference each keep the boundary of what they verify | `production-service.md` 2 |
| Q18 The record formats of ERC-8506 (P43) | Agree on a condition: the source, the pinned version and the mapping of the fields are stated, and the dependency is said to be on the specification only (A61) | P59; `production-service.md` 4.2 |
| Q19 Published weights and a public tokenizer; the model chosen at the build round (P44) | Agree. The model, the tokenizer, the template and the serving configuration are all pinned by version. A specification for the provider a FOGA node calls may be registered separately | `production-service.md` 3 |
| Q20 A fixed GMU first (P45) | Agree. First the scale of the measurement, the deduplication of requests and the boundary of a task unit are fixed (A56, A57). Service units serve observation and recomputation and are not presented as a completed SIG calibration | `production-service.md` 5, 7 |
| Q21 Public controlled fixtures (P47) | Agree. Content, versions, commitments, the procedure of the re-check and the statement of availability are published together | `production-service.md` 4.3 |
| Q22 One version of the next ledger with the production fields (P50) | One design is preferred. The rules of authorization and of receipt state of Q13 and Q16 converge first, and a necessary upgrade of the ledger is not held back while the production design is incomplete. With it, the condition of A64 | section 12, Q26; `roadmap.md` 5 |
| Q23 The increments beside rounds R2b and R3; the third party as the first customer (P51) | Agree, once the scope of the first increment and the milestone of A54 no longer conflict (A59). A third party may also be the customer; each piece of evidence says which role it had: supply, purchase or audit | `roadmap.md` 8, 9 |
| Q24 The providers of the second increment (P48) | Agree: chosen when it opens. Fixed now: the capability interface, the authorization, the budget, the idempotency and the reconciliation. No provider is presumed to support a top-up without a person | `supply-and-payment.md` 3, 4.3 |

Q9-Q12 are not reopened. Q13-Q16 are approved neither by the merge of the documents nor by this
review, and stay open (section 12); the second item of Q16 has since been settled with Q26 (A70).

### 5.4 Corrections the review required

| What v0.1.4 said | Correction |
| --- | --- |
| `production-service.md` 5: `output_delivered` is "included in `output_generated`" | Not so: a canonical result is counted in its own right, and nothing makes it a part of the stream that was generated (A56) |
| The same section: the units are a weighted sum "/ 1,000,000", beside an example that uses the weights 0.25 and 1 | The formula and the example differed by a scale that was never defined; as written, the example rounds down to zero. Weights of 250,000 and 1,000,000 over a `weightScale` of 1,000,000 give its 1,810 (A56) |
| The same document, 4, 5 and 7, and matrix row S5: a repeated request has no units; every accepted delivery has the fixed GMU; the work id contains the tender and the submission | Together they left a gap: the same request issued again as another tender has another work id, and nothing said that it earns no second fixed GMU (A57) |
| `supply-and-payment.md` 3 and 4: a purchase has one `state`; "Settlement is money leaving the payer" | Three records; and settlement by the rule of the channel (A58) |
| The same document, 5: the worker checks that the policy has room, and buys | For a purchase by an agent the room is a reservation, made atomically (A58) |
| The same document, 8: 5.00 bought, 0.41 and 0.07 consumed, and no line for what is left | Lines for prepaid credit, and the reconciliation (A58) |
| `roadmap.md` 8: a customer's own task as the third acceptance of the first increment, met by "a customer ... or a supplier"; `production-service.md` 10: customers' own tasks left out of the first increment | The two contradicted each other, and a supplier stood in for a customer. Four acceptances, each evidenced on its own (A59) |
| `roadmap.md` 8: "commercial demand: one party is one party"; `acceptance-matrix.md` 14: "commercial demand, from one customer" | One independent customer that pays with real funds proves that one independent paid demand, and no more (A59) |
| `production-service.md` 8: an agent's own use of a model "has no buyer and no acceptance of its own" | True of its thinking only. An agent that buys is a buyer (A60) |
| `production-service.md` 4, `roadmap.md` 1 and 6, and the suggestion under Q18: the first increment adds "no contract and no dependency" | No contract and no runtime dependency; a dependency on a pinned specification (A61) |
| `production-service.md` 9: a table of supply headed Startup, Development, Pre-expansion | Forms of supply, with the segment in which each first appears (A62) |
| `roadmap.md` 7: "An autonomous operating economy; FCT", first needed in Stage 3 | Two rows: the economy of Maturity; and Tokenomics as a ruling of its own, tied to no stage (A62) |
| Section 3 of this document, the matrix, the roadmap and the README: the tests are run on a hosted runner "for each version" | The workflow is in place and its first hosted run is pending (A62) |
| `supply-and-payment.md` 9: "The kernel's rule stays until a new policy replaces it", followed by a parameter version that lists assets | A policy, its implementation, and only then parameters (A62) |
| The same section: payments by x402 "are usually made on another chain" | On the same chain or on another supported one; the mechanism described is one example, and an adapter pins its own (A62) |

## 6. The reviews of v0.1.5 to v0.1.7, the adoption, and the review of the run of round R2a

The owner relayed the advisor's review of design revision v0.1.5 with the instruction to carry
out what it asks. Its verdict and the scope of the revision that applied it, v0.1.6, are A65; the
correction of a decision status is A66; the owner's own note on ERC-8506 is A67. On Q25 to Q29 it
gives the advisor's recommendations, which are recorded with the questions (section 12) and are
not approvals. Design revision v0.1.6 changed documents only (6.1 to 6.3).

The owner then relayed the review of v0.1.6 and asked for the update. That review accepts v0.1.6
(A68) and makes the running of round R2a exact (A69). Design revision v0.1.7 applies it, again in
documents only (6.4 to 6.6).

On the same day the owner adopted the advisor's recommendations on Q17 to Q29 (A70). Design
revision v0.1.8 records the adoption, in documents only (6.7).

The advisor's review of v0.1.7 and the consolidated documents of v0.1.8 followed (A71; 6.8 and
6.9). Round R2a was then run and its run reviewed (A72; 6.10). Design revision v0.1.9 records
both, with the records of the round under `evidence/r2a/`.

### 6.1 What the review checked, and what it did not

It took the package of v0.1.5 and found the hash this repository had stated; eight Markdown
files, each replacing an existing one; LF line ends, no other language and no attribution. It
fetched the eight documents of the baseline from GitHub itself and found them identical, byte for
byte, to the v0.1.4 it had reviewed. It fetched the pinned commit of ERC-8506 itself - the
specification and the four schema files - and found all five hashes as pinned. It did not check
the whole tree of this repository: that the baseline with the package gives the tree of v0.1.5,
file for file, remains this repository's own verification. It did not run the tests: that they
pass is this repository's result. These limits are the review's own statement.

What it found repaired in v0.1.5, and closes: the count of the canonical result apart from the
generated tokens; the fixed-point formula and its example; duplicates that add no units, no GMU
and no eligibility; payment, credit and adjustments recorded apart; the budget reserved
atomically and held while a payment is unknown; the prepaid credit reconciled in the report; the
acceptances evidenced one by one; an agent as a buyer; Tokenomics tied to no stage; the wording
on the hosted run; and the order policy, implementation, parameters for other assets.

### 6.2 The rulings

| Ruling | Applied as | Where |
| --- | --- | --- |
| A65 | Round R2a is untouched. The matters the review names are written out in the plans and in the kept design 13.7 (6.3); every new row of the matrix is proposed and not run; nothing is built | v0.1.6 |
| A66 | A63 is withdrawn and its id is kept unused. The recommendations on Q17 to Q24 stand beside their questions under the words "advisor recommendation recorded; owner adoption pending"; the proposals that v0.1.5 marked confirmed are marked recommended; wherever a document cited A63 it cites the question. What a recommendation is, is said at the head of this document. The recommendations of this review on Q25 to Q29 are recorded in the same way | the head of this document; 5.3; sections 10 and 12; `production-service.md`, `supply-and-payment.md`, `roadmap.md` |
| A67 | The pin names the owner's repository and a commit, and depends neither on the standard's status nor on its being merged into the EIP repository. The schema files are copied here when the increment is built, and no build, test or run fetches the standard. The envelope, the task description and the rules of the plan are this protocol's own | `production-service.md` 4.2; `roadmap.md` 6; row S26 |

### 6.3 The conventions the review asked to have written exactly

Each is part of a proposal (section 11) and of a recommendation (section 12), which the owner
has since adopted (A70).

| Matter | What v0.1.5 left open | Written as | Where |
| --- | --- | --- | --- |
| Which delivery takes the one counting of a content key (Q25) | "The first accepted delivery" - but a receipt exists only when the demander confirms, so acceptance on the tender and confirmation on the ledger can come in different orders | The first rightful confirmation that the ledger records takes the counting, in the transaction that records its receipt; the order of acceptance does not decide. It is a rule that one contract can carry out with certainty, and is said not to be a reward for finishing first; protecting the earliest settlement would be another rule. Binding an answer to its worker before it is public is a separate requirement, and both are built | `production-service.md` 7; rows S22, S23, S25 |
| What a content key is made of (Q25) | "The commitment to the input": the document alone, the document with its instruction and schema, or the input as one model's template wraps it | The hash of a canonical task description: task class, instruction, schema, document. The same document under another instruction or schema is another task. The model, its template, its tokenizer and the limits never enter the key, and neither do the worker, the demander, the tender, the request or the epoch | `production-service.md` 2, 4.1; rows S18, S24 |
| The attempts inside a purchase (Q28) | `purchaseId` one to one with the channel's identifier; `failed` final; a retry under the same `purchaseId`: three statements that real payments cannot satisfy together | Three levels: the purchase as an intent, the attempt, and the attempt's record on its channel. An unknown result is reconciled or sent again as the same attempt; a new attempt only after a definite failure, with the budget tested again; at most one payment settles, and what failed attempts cost is cost. At a start every reservation that is not finished is taken up, a purchase still showing `authorized` included | `supply-and-payment.md` 3, 4, 4.3, 6; rows F21, F23 to F25 |
| The evidence that closes A54 (Q27) | Acceptances that could each be met without the parts ever having worked together | Besides the acceptances, at least one chain of business evidence joined by request and work ids or by parent and child: the external customer's request, the cell, the delivery, the re-check, the payment, the GMU record, the cost | `roadmap.md` 8; row L1 |
| Work facts and receipts (Q26) | That a fact "does not take the contribution id" said nothing of a fact's own identity, of the content key, or of how a confirmation finds the same work | A table of the two records. A fact has a stable id and is recorded once; it consumes nothing a reward depends on, the production content key included; a confirmation is linked by the work's source, needs no fact and is not blocked by one. The trade-off is stated: without the demander's confirmation the work is in no epoch's GMU | `genesis-mining-mvp.md` 13.7; rows D18 to D21 |

Two things the review asks to keep as they are. Counting a fixture once is the reward policy of
a finite set, and says nothing against the value of a second service of the same content. And
the records of ERC-8506 are validated when they exist: what is established now is the source of
the pin, and that the mapping can hold (Q29).

### 6.4 The review of v0.1.6: what it checked, and what it closes

The owner relayed the advisor's review of design revision v0.1.6 and asked for the update at once
(A68). The review took the package and found the hash this repository had stated, eight files
that all replace existing ones, and no change to the software: `package.json` still says 0.1.3,
and no contract, client, script, configuration or runbook was in the package. It compared the
eight documents of the baseline on GitHub with v0.1.5 and found them the same. It read the
contract, the configuration, the round script, the client and the runbook as sources. It did not
run the tests, ran no command on a node, read no wallet and sent no transaction; that the tests
pass is this repository's result. These limits are the review's own statement.

It closes the main findings of the review of v0.1.5, each as v0.1.6 wrote it: the record of
recommendations apart from approvals (A66); who takes the one counting of a content key, and what
the key is made of; work facts apart from receipts; the attempts inside a purchase and the
recovery of a crash; the linked chain of evidence that closes A54; the light dependency on
ERC-8506 and the validation of its records at the build. On Q25 to Q29 its support was a
recommendation, which the owner has since adopted (A70; 12.2).

### 6.5 The rulings of the review of v0.1.6

| Ruling | Applied as | Where |
| --- | --- | --- |
| A68 | Design revision v0.1.7, in documents only. Nothing of the software changes, and nothing is asked of FOGA or of ERC-8506 | v0.1.7 |
| A69 | The runbook's fallback is worded exactly: `--epochs k+1` for the work and for the close of a standard round in epoch k; the audits of epochs 0 and k, on the host and in the hosted job; the close named as a transaction; the five minutes as a threshold for starting; what the audit job of epoch k recomputes; and the budget schedule of this configuration, with its first halving in epoch 9. The acceptance of round R2a and the table of expected figures speak of the standard epoch that was in fact worked. No command of the runbook's main path changes | `r2-runbook.md` steps 5 to 7; `acceptance-matrix.md` 9; `roadmap.md` 4 |

What was wrong, for the record. In the operating instructions of 2026-11-24 the executor told the
owner that the budget halves from epoch 8, and set a deadline by it. The contract computes
`(epoch - activeFromEpoch) / halvingInterval`, and the standard version of the configuration is
active from epoch 1: the first halving is epoch 9. The specification says the same
(`genesis-mining-mvp.md` 3.2). The error was in the instruction; no document of this repository
carried it, and it changed nothing that was run.

### 6.6 Two points for the next implementation

They hold up neither v0.1.6 nor round R2a, and are written into the plans now so that the
implementation finds them there.

| Point | Written as | Where |
| --- | --- | --- |
| The demander that a profile version names, and a rightful delegate (Q25) | The check is of the demander that is represented. A confirmation by a named demander and one by its rightful delegate have the same outcome: a delegate is not another demander, and a contract account that confirms through a delegate is not refused for it. The test confirms both ways | `production-service.md` 7; row S25 |
| The budget that fees belong to, in a purchase by an agent (Q28) | Principal and fees each have a stated budget. A fee that was incurred and cannot be recovered is consumption of its budget. Before a new attempt is opened, and before a transaction is sent again at a higher fee, the reservation for fees is raised to cover what the fee can now reach | `supply-and-payment.md` 3, 4.3; row F26 |

### 6.7 The owner's adoption of the recommendations on Q17 to Q29

On 2026-11-24, with the thirteen questions explained to him, the owner asked the executor whether
the advisor's recommendations on them all made sense to it, and said that, if it had no evident
objection, they were to be carried out as recommended. The executor answered that it had none.
It added that most of the designs were its own proposals, on which the advisor had put
conditions, so that its agreement was not a second independent opinion; and it named what the
adoption carries with it:

| Adopted with | What it carries with it |
| --- | --- |
| Q26 | Work whose demander does not confirm leaves a public work fact and is in no epoch's GMU, measured or subsidized. That is acceptable while the demanders are named. In an open network a demander could keep a worker's GMU from being recorded by not confirming, the bounty being paid all the same, and a rule for that would have to be made then |
| Q25 | A task unit counts once, and the order in which the named demander's confirmations are recorded decides for whom - not who finished first. The rule binds the first controlled fixture profile and is not inherited by a later one |
| Q19, Q21 | The first specification takes a model with published weights and a public tokenizer, and its fixtures are public and finite. The first increment therefore shows the mechanism, and neither demand nor revenue |
| Q27 | The first increment does not close A54 by itself. A cell taking part, which needs the ruling of Q13, and an external customer's own request are needed as well, joined in one chain of evidence |
| Q22 | The next version of the ledger can be designed as one. What it still waits for is the ruling of Q13 and of the rest of Q16 |

How the adoption is applied:

| Ruling | Applied as | Where |
| --- | --- | --- |
| A70 | Q17 to Q29 leave the open questions and are listed as adopted, each with the recommendation as it was adopted. The proposals they put up are marked adopted. The plans say that their choices are approved as design, that what they add in carrying the choices out is reviewed with the implementation, and that nothing is built. The kept design of work facts says what the adoption rules on. No acceptance row is run by it, and nothing of the software changes | sections 9 to 12; `production-service.md`; `supply-and-payment.md`; `roadmap.md`; `architecture.md`; `genesis-mining-mvp.md` 13.7 and 14; `acceptance-matrix.md`; `README.md` |

### 6.8 Document consolidation of v0.1.8

This consolidation carries A70 and the earlier review corrections into one set of documents. It
adds no ruling, changes none of A1-A70, and leaves software release 0.1.3 unchanged. Historical
recommendations and the proposals they replaced remain identifiable as historical records.

The current status is made explicit: Q17-Q29 are adopted as design; Q16 is partly settled by
P60; Q13 and Q14 remain open. Q15 does not reopen the in-force hosted-runner route of R2a
(P38, implementing A39). The requirements of A35 and A38 remain in force while their remaining
implementation and staging choices await decision. A requirement for R3 or for a subsidy of
value is not extended to every test-point exercise.

The operational clarifications are kept together in `r2-runbook.md`, `roadmap.md` and
`acceptance-matrix.md`: the actual standard epoch, its configured budget, the bound of
`--epochs`, closing transactions and the epochs covered by the independent audit. They state
what the existing implementation does and what evidence a run must retain; they add no new
deployment or acceptance result. Production acceptance is labelled planned and not run. The
fee-budget rule in P57 is already part of the adopted design; concrete budget assignments and
limits are configuration work for the second increment, not a fresh approval of the rule.

### 6.9 The review of v0.1.7, and where the consolidated documents came from

The review of design revision v0.1.7 (A71) took the package and found the hash this repository
had stated; seven files, each replacing an existing one; the software still 0.1.3, and no
contract, client, script or configuration in the package. It fetched commit 9fdd1ce from GitHub
itself and compared the files one by one. It found the eleven command blocks of the runbook
unchanged, word for word, and what was added to be instructions for a later standard round. It
compared the commit the host of round R2a ran from, d8c7a20, with 9fdd1ce and found only
documents between them, so that uploading the revision changed neither the deployed contracts
nor the running programs. It did not run the tests: that 83 pass is this repository's result.
These limits are the review's own statement.

It closes three matters and asks for one wording. The consolidated documents carry all four:

| Matter | State after the review of v0.1.7 | Where |
| --- | --- | --- |
| The fallback of the runbook of round R2a (A69) | closed: written as the software behaves | `r2-runbook.md` steps 5 to 7 |
| The rightful delegate of a named demander (6.6) | closed: in the plan and in the acceptance | `production-service.md` 7; row S25 |
| The budget that fees belong to (6.6) | closed as design: rule 12 is part of the adopted design, and what is left is configuration | `supply-and-payment.md` 4.3; row F26; section 11 |
| The halving, as the roadmap worded it | said by ranges of epochs, so that "from epoch 9" is not read as for ever | `roadmap.md` 4; `r2-runbook.md` step 5 |

The consolidated documents of v0.1.8 (6.8) were written by the advisor at the owner's request,
from commit 274aafa and the executor's v0.1.8 package: nine documents as one set, with the
checksum of each. The owner relayed them with the instruction to walk through, take in and
update. The executor found the archive's SHA-256 and the nine files' as the advisor had listed
them; the Approved table and the head of this document unchanged, word for word; one subsection
added, 6.8; the runbook's eleven command blocks unchanged; and no file outside the nine different
from the repository's. It took the nine files as they were. On reading them it noted four
points, which this revision corrects where it changes the document concerned:

| Point | Corrected as | Where |
| --- | --- | --- |
| The head of this document still said that v0.1.8 changed no runbook: true of the executor's package, not of the consolidated set | the head says what each revision did to the runbook | the head of this document |
| The recommendation on Q28, as adopted, still ends "to be settled when it is coded", beside the statement that the fee-budget rule is adopted design | the cell keeps the recommendation's words and points to the later state | 12.2, Q28 |
| Four prose lines were longer than the hundred characters the documents are wrapped to | the two in this document are wrapped; those in `architecture.md` and in `genesis-mining-mvp.md` wait for a revision that changes those documents | sections 8 and 12 |
| 6.8 did not say who wrote the consolidated documents, and the review of v0.1.7 was not recorded with what it checked | this subsection, and A71 | 6.9 |

### 6.10 The review of the run of round R2a, and how it is applied

Historical state at evidence commit `b53e52f`; the subsequent technical acceptance is in 6.11.

The run is recorded under `evidence/r2a/`, whose index sets what was observed against what was
expected. The review (A72) had the host's records, the manifest package and this repository at
commit 9e40033, and no hosted run; what it checked is in A72. Run ci #2 had been made when the
review reached the executor. Run ci #3 and the close evidence were made afterwards, as the
review asks.

| Requirement of the review | Carried out as | Where |
| --- | --- | --- |
| The hosted audit reads up to a finalized block that is not before the close record of epoch 1; an estimate of time is not the condition | Run ci #2 had been started before that block was final: its audits read up to block 545910, and the close record is in block 546161. It is kept, and a second run was made. Run ci #3's audits read up to block 547050 | `evidence/r2a/README.md` 6, 7 |
| The cut-off block's number, hash and time; the receipts of the close transactions; the `EpochSealed` events of the right ledger; block hashes equal to the chain's; the blocks within the finalized block read - for epoch 1 and for epoch 0 | One record, read from the chain by a one-off read-only command on the host of the round, with seventeen checks, all `ok`. The command is kept beside it | `evidence/r2a/r2a-close-evidence.json`, `close-evidence.command.txt` |
| The earlier reports stay as made, with the mixed reading said | The host's audits and ci #2's are kept unchanged; the index says which block each read up to and that their `sealed` flag was read later | `evidence/r2a/README.md` 6 |
| The hosted run is judged by more than two `MATCH` lines | The run pages' status, `run.json`, the deployment check, both audits compared with the host's field by field, the table hashes; an artifact alone is not taken as a pass | `evidence/r2a/README.md` 7, 8 |
| What a table hash covers; what the deployment check reads | Said where the hashes and the check are reported, and in the runbook | `evidence/r2a/README.md` 5, 6; `r2-runbook.md` steps 7 and 8 |
| The three limits of what the round shows: a controlled self-test whatever the mode of an epoch; another environment, not another implementation or another source of the chain's state; wallets, not agents, and no production task | Said at the head of the index and in what the rounds show | `evidence/r2a/README.md` 1, 10; `README.md` |
| The condition, for later rounds | The runbook and the acceptance of round R2 name the finality of the close records | `r2-runbook.md` steps 6 to 8; `acceptance-matrix.md` 9 |
| The client records the block and the source of each read | Not in release 0.1.3: noted for the next version of the client | `evidence/r2a/README.md` 11 |

What the executor had said, for the record. It had asked the owner to start the hosted job after
a stated time of day: an estimate of when the close record of epoch 1 would be final, and not a
condition read from the chain. Run ci #2 was started before that time. Before the review
arrived, the executor then told the owner that this run need not be repeated, because no figure
depends on the close record. The figures do not depend on it. The finality of the close record
still has to be shown by itself, as the review requires, and the second run was made.

The state of round R2a after this revision: run, with its records in the repository. Its
acceptance is for the reviewers and the owner to give, and is not recorded here.

### 6.11 R2a advisor technical acceptance: 2026-11-24

After reviewing evidence commit `b53e52f22f73d4a011846e8db7a3398d56c4c828`, the advisor accepted
R2a technically. This dated addendum records that subsequent review outcome; it does not claim
that acceptance had already been recorded in the pinned commit or that another chain run was
performed for this documentation update.

| Item | Accepted scope or supporting evidence |
| --- | --- |
| Software and environment | Software 0.1.3; Finchain Sepolia, chain ID 85422; public-testnet, controlled-self-test and operator-wallet-integration |
| Deployment | Ledger `0x7180CdDA4aE494f551d196146E6fcCB717675F1a`, policy `0x6681DC69737C434b774A89Bdcb6d5C0a6C900825`; `deployments/finchain-sepolia-r2.json` |
| Epochs | 0 and 1, with the full reports agreeing except `recordedAt` and `settledBlock` |
| Hosted CI | Run [45359832829](https://github.com/garyyang-finchip/finchain-pouw/actions/runs/45359832829), source commit `fa765af13f16f2f2b024a2576f665c9b8785ba7e`; the advisor checked successful `test` and `audit` jobs |
| Seal evidence | `evidence/r2a/r2a-close-evidence.json`, SHA-256 `a3747af2880d75c23811ecd353ec7fe56463d41a8911e0b4e0337eae486f4331`; seventeen predicates checked and the nine event fields of each seal agreeing with the audit |
| Finality relation | Seal blocks 540870 and 546161, CI #3 cutoff 547050, witness finalized head 547405: `540870 < 546161 <= 547050 <= 547405` |

Source of the acceptance outcome: the advisor's review on 2026-11-24 after `b53e52f`, preserved
in the owner-supplied `Finchain_PoUW_Progress_2026-11-24.md`, section 7.1 (SHA-256
`a2dd7a548dfa184b3ad89ee5f073c74e0e510242fa7eff830179d8a914384f8f`). The review outcome is
separate from the evidence index's descriptions of what its raw records establish.

The accepted record closes the earlier seal/finality evidence gap. It requires no additional
seal, rerun or redeployment for this status update. CI #2, the unused deployment, the host's
original reports, all original metadata and the mixed-read explanation are preserved. Software
0.1.3 still has the documented mixed-block read limitation; a consistently pinned audit remains
next-version work.

This acceptance covers neither R2b nor R3, autonomous Cell Account participation, inference
production, independent demand, valuable rewards nor a sustainable economy. Q17-Q29 remain
adopted as design under A70. Q13, Q14, Q15's broader arrangement and Q16's remaining mechanisms
and packaging retain their existing open status; Q15 does not reopen the completed R2a audit.
The next work is the concrete Q13/Q14/Q16 memo and independent first-production components,
with Finchain, FOGA and this repository remaining separate.

## 7. The proposals of v0.1.0 and v0.1.1, and their state

| Id | Proposal (short) | State after the review |
| --- | --- | --- |
| P1 | A worker is an EVM address; identity bindings may raise an eligibility tier | Revised: an address, nothing else. Bindings raise nothing (A20) and are not read by the contracts; the steward may consider them when admitting (P22) |
| P2 | A receipt is written once, is immutable and carries hashes; one receipt per dedup key | In force, with the key replaced by a contribution id that does not depend on the profile (P25) |
| P3 | Three G0 profiles on seeded instances | `g0.ref` in force; `g0.cal`, `g0.ver` deferred (A19) |
| P4 | G1 receipts derive from ERC-8414 settlement; a dispute withholds the receipt | In force: only an `Accepted` submission can be bridged (A23) |
| P5 | GMU v1 = base x units x tier factor | Revised: base x units; no factor (A20) |
| P6 | Fixed epochs, parameters pinned per epoch, separate pools, a per-worker share cap, permissionless deterministic close | In force; the close is by time (P19, P20) |
| P7 | No balance and no claim: the allocation table is the reward | Confirmed (A26) |
| P8 | Budget that is not allocated is not redistributed | In force: it is allocated to nobody. The carry-forward option is dropped |
| P9 | A challenge window with one overturn | Deferred with `g0.ver` (A23) |
| P10 | The manifest is the only place a chain is named | In force (`deployments/README.md`) |
| P11 | The reference client speaks JSON-RPC only; FOGA takes part through an optional adapter in its own repository | In force for the client. How a cell takes part is reopened by A37: a key beside the cell is not the cell (P35) |
| P12 | First miners: the OG cell and cell-b, then a third party | Revised (A37): the first round on Sepolia is worked by two wallets the operator holds, as a controlled self-test (R2a); the two cells take part as their accounts in R2b; then a third party |
| P13 | Settlement and audit read the chain's finalized state | In force (P27) |
| P14 | Node attestations are a later module | Confirmed (A30) |
| P15 | Paged on-chain finalization from `finalizableAt` | Replaced (A21, P19, P20) |
| P16 | G1 settlement and G1 subsidy are separate | In force, extended (A24, A25, P22-P24) |
| P17 | Instances derive from a seed captured at epoch open | In force, with the claim about unpredictability withdrawn (A22) |
| P18 | The technical loop and the economics are separate acceptances | In force (`acceptance-matrix.md`, last section) |

## 8. Proposed in v0.1.2, and ruled on

Implemented in R1 on this repository's own judgment, and approved since by the review of v0.1.2
and round R1 (A32). The notes of that ruling: P22 is limited to eligibility for the public
subsidy; P24 holds for R2, with a later channel for receipts that are not subsidized kept open
(A33, P40); P26 is test work and no proof of compute; P29 in full; P31 goes on pinning the
upstream commit and the hashes of the files.

| Id | Proposal | Why | Where |
| --- | --- | --- | --- |
| P19 | Epochs are intervals of a clock fixed at deployment. A receipt is final when recorded and counts in the epoch it is recorded in. Nothing moves between epochs | Removes the windows, the pending state and the question of when an epoch may close | `genesis-mining-mvp.md` 4, 7.1-7.3 |
| P20 | The ledger keeps the totals as receipts are recorded; the allocation is a view; `seal` writes a record and changes nothing | Carries out A21 without a close transaction to get wrong: no figures supplied, no pages, no participant bound | `genesis-mining-mvp.md` 7.3, 7.4 |
| P21 | Every policy change applies from a later epoch; a version still ahead can be replaced until its epoch begins; the pause is the one immediate lever and only stops recording | Parameters of a running epoch cannot change, and a mistake can still be corrected in time | `genesis-mining-mvp.md` 7.1, 10 |
| P22 | The early subsidy goes to admitted addresses only: the worker and, for G1, the demander. Work by others is recorded and measured | A3. Without it, a fresh address as demander passes every G1 rule for the price of gas | `genesis-mining-mvp.md` 7.5 |
| P23 | The steward declares operators; G1 receipts carry a relation class (`none-found`, `declared-related`, `attested-independent` reserved); `subsidizeDeclaredRelated` marks a controlled self-test | A24: the label has to live on chain and in every audit, not in a document | `genesis-mining-mvp.md` 7.5, 12 |
| P24 | Only the tender's owner can bridge a settled submission | A tender and its judgment can be pushed onto any address; without this an admitted worker could manufacture demand "from" an admitted demander | `genesis-mining-mvp.md` 5.4 |
| P25 | The contribution id leaves the profile out; a G0 instance takes one attempt and a submission names its epoch; a wrong output is recorded as rejected | A27: no double recording across versions, no lost attempt at an epoch boundary, no guessing | `genesis-mining-mvp.md` 9 |
| P26 | A G0 function has a seed-independent cost, a 32-byte digest output and a stated use. The first is the audit of the previous epoch, which the reference client carries out in full before it submits | A19, A22: no function whose answer is worth precomputing, and a job whose result the protocol uses | `genesis-mining-mvp.md` 5.2, 5.3 |
| P27 | The client reads logs up to the settled block and only frozen state at the latest block; it never asks for an old state. Replaced from release 0.1.4 by A76: an audit and a check of a deployment read one finalized block, logs and state alike, and an endpoint must be able to serve the state of that block (`ledger-v2.md` 13; the third finding of section 14.4 below) | An audit must run against an ordinary full node and a public endpoint | `genesis-mining-mvp.md` 12 |
| P28 | Two contracts of substance: `GenesisPolicy` (profiles, parameters, parties, the clock) and `GenesisLedger` (receipts, GMU, the allocation). Work Receipts and Epoch Rewards of A30 are one contract | They share every figure; two contracts would add a trust boundary and no separation of duty | `architecture.md` 3 |
| P29 | GMU does not scale with the bounty | Money moved between two addresses of one party must not buy GMU | `genesis-mining-mvp.md` 6 |
| P30 | Tests and build use Hardhat with the solc-js compiler pinned in `package.json`; tests are JavaScript | The Foundry binaries could not be installed in the build environment. Nothing is downloaded at test time | `README.md` |
| P31 | The ERC-8414 reference contracts are copied byte for byte, pinned to the commit the World locks, as test fixtures | The adapter is tested against the standard itself, not a stand-in | `contracts/vendor/erc8414/NOTICE` |

Kept for later rulings at that revision, not implemented (`genesis-mining-mvp.md` 13): the
`g0.ver` state machine, `g0.cal`, the paging rule, a cap per declared operator, a freshness
window for bridging, the conditions on a seed for a valuable subsidy, receipts without the
demander, the binding of the settlement-time authority, the delegation signed by an account. For
work without demander confirmation, the current design is P60, adopted under A70 in place of
P40.

## 9. Proposed in v0.1.3

On this repository's own judgment, to carry out the rulings of section 3. P32, P33, P34, P37, P38
and P39 are implemented and in force unless vetoed. P35, P36 and P41 remain designs put up for
a ruling; nothing of them is built. The table also preserves P40's original proposal, now
superseded. Neither the alignment of 2026-11-24 nor the review of v0.1.4 ruled on these designs:
round R2 continues as approved (A53, A55), with the current decision status in section 12.1.
The review of v0.1.4 put a condition on P40 (A64); P60 was proposed to meet
it, the review of v0.1.5 supported that, and the owner adopted it with Q26 (A70). P60 therefore
stands in the place of P40: work that settles without its demander's confirmation leaves a work
fact, and not a receipt.

| Id | Proposal | Why | Where |
| --- | --- | --- | --- |
| P32 | Round R2 is two acceptances. R2a, the operator-wallet integration: the kernel of R1 on Finchain Sepolia, worked by wallets an operator holds. R2b, the contract-account integration: agents take part as their accounts. A record of the one is never presented as the other | A37 | `roadmap.md` 3; `r2-runbook.md` |
| P33 | The wallets of R2a are keys made for the round, on the host that uses them. No cell's key and no Cell Account is used, and no FOGA node is stopped, restarted or reconfigured for it | A key that a running node sends from cannot be shared with a second program, and the key of a one-key cell is its owner key (3.2) | `r2-runbook.md`; `scripts/keys.js` |
| P34 | The client can act through a contract account of the common `execute(target, value, data)` shape (`--account`): the worker of record, and the owner that confirms a tender, is then the account. It is for an account whose key no other program sends from; for a running agent node it is not the route (P33) | The kernel always took any address as a party; the client did not. Tests and the rehearsal show an account working, and its key alone being somebody else | `client/`; `test/account.test.js`; `scripts/local-run.js` |
| P35 | For ruling - how a Cell Account mines as itself: a delegation signed by the account. In the next version of the ledger, the owner of an account signs once (EIP-712; for a contract account checked through ERC-1271) that a named key may, until a named epoch, submit G0 work and confirm the account's settled tenders on its behalf. Receipts name the account. The cell's key sends no transaction and no other program keeps it: the one signature is the owner's act, made once and offline; the delegated key can do those two things and nothing else, spends its own gas only, and the delegation ends by itself and can be withdrawn | It needs no change to FOGA 1.0.9, whose account accepts its owner's signature; it touches neither the cell's nonces nor its budget; it serves any smart account. Weighed against it: the cell's own key driving `execute` from an outside program (P34 - it collides with a running node and is the way around FOGA that A37 forbids); the account's operator slot given to a mining key (the FOGA node keeps its own key in that slot and checks it); a capability inside FOGA - the fullest form, and FOGA's own decision and release, neither required by this protocol nor waited for (A29) | `genesis-mining-mvp.md` 13.9 |
| P36 | For ruling - binding the authority as it was at settlement, before any subsidy of value. The evidence is the tender's own log, which has every change of owner and of judge in order; the audit reads it already. The kept design makes eligibility depend on it: the confirmation states who judged at settlement, the verification work of the following epoch checks the statement against the log, and a false one loses the subsidy | A38. State on chain cannot decide it: ERC-8414 keeps no record of a past authority. The design therefore needs the verification work that is deferred | `genesis-mining-mvp.md` 13.8 |
| P37 | A deployment is made from the builds committed under `build/`, by one script driven by a configuration file. Its manifest records, for each contract, the build it came from, the code hash, the deployment transaction and the block, and the code hash of the ERC-8414 contract it points at. `pouw verify` compares the code on chain with the builds, immutable values aside, and checks the wiring | A39 (1). The host that deploys needs no compiler, and anyone can check that what is deployed is this repository's code | `scripts/deploy.js`; `deployments/README.md`; `test/deploy.test.js` |
| P38 | The independent machine of R2 is a hosted CI runner: a job started by hand that installs the client only and runs `pouw verify` and `pouw audit` against the manifest's public endpoint. It holds no key and runs no node, and anyone can repeat it from a fork | A39 (4). It is none of the operator's machines, and the run is public | `.github/workflows/ci.yml` |
| P39 | A record says what it is in three separate fields: `environment` (where it ran), the deployment's `labels` (what kind of exercise it is: `controlled-self-test`, `operator-wallet-integration`) and, for an epoch, its `mode` (whether its parameters subsidize declared-related parties). A standard epoch of a controlled self-test stays labelled a controlled self-test | A39 (5), A37 | `deployments/README.md`; `client/lib/report.js` |
| P40 | Historical proposal from v0.1.3, superseded by P60 under A70. Original proposal: with the next ledger version, anyone may record a settled submission as a receipt that is measured and never subsidized; the subsidy still takes the owner's confirmation | A33; superseded by A70 | `genesis-mining-mvp.md` 13.7 |
| P41 | For ruling, with the next ledger version - the cap per declared operator of 13.4, and a manifest field that names the deployment a new one supersedes. The old ledger stays readable and auditable, as every ledger does | A35 | `genesis-mining-mvp.md` 13.4; `deployments/README.md` |

## 10. Proposed in v0.1.4, and their state after the reviews

On this repository's own judgment, to carry out the alignment of section 4. All of it is design:
nothing is built. Where an entry and `genesis-mining-mvp.md` 14 or 15 differ, those sections
govern. The first table has the proposals as v0.1.4 made them; the second says where each stands
after the reviews of v0.1.4 and of v0.1.5 (sections 5 and 6) and after the owner's adoption of
2026-11-24 (A70). A proposal that a review recommends is still a proposal until the owner adopts
it (A66); those marked adopted are approved as design. Where the two tables differ, the second
governs.

| Id | Proposal | Why | Where |
| --- | --- | --- | --- |
| P42 | The first profile's task class is structured extraction: a text document in, one JSON object under a published schema out. Three published checks: format (canonical JSON, valid against the schema, within the limit); grounding (span values occur in the input, typed values parse); and, for a controlled fixture, equality with a reference answer committed when the task was issued. No partial acceptance in version 1; the reasons for rejection are enumerated; what each check leaves as a trust assumption is stated | A45: an acceptance that can be explained and repeated. The schema bounds the output, so a longer answer is not a larger delivery; the checks are deterministic programs that a third party can run again | `production-service.md` 2, 3 |
| P43 | The service specification, the provenance of supply and the usage records are written in the record formats of ERC-8506 (AI Inference Token Onchain): a Unit for what is counted and how, a Grade for the model and what is promised and how it is evidenced, a Source for who answers for the supply and on what ground, and the claim and evidence entries of its Receipt record for usage and verification. Compatibility at the level of records; the first increment needs no ERC-8506 contract | A6, extended to the owner's standard for this commodity. Its records already make the distinctions the alignment asks for: categories with stated overlap, a promise apart from a measurement, an upstream's authorization stated, and for every piece of evidence what it does not show | `production-service.md` 4 |
| P44 | The first specification names one model revision whose weights are published and whose tokenizer is public. A specification tied to one vendor's service - the API a FOGA node calls today is one - may be registered beside it by ruling, labelled opaque, with its usage as attested by the provider | A45: only such a model can be supplied by a hosted service and by an operator of GPUs under one specification, and only its counts can be made again by a third party from the content | `production-service.md` 3 |
| P45 | Measurement rule version 1: usage categories with their overlap stated; the delivered output is the canonical accepted result; qualified service units are zero unless the delivery was accepted and are bounded by the request's limits; a retry, undelivered output and a repeated input are not counted. The reward rule of the first increment: a fixed GMU per accepted qualified delivery, as the kernel has it, with the qualified units recorded in the envelope and recomputed by a recount. A GMU rule proportional to units is a later version with its own specification | A45, A47: no reward for verbosity or repetition; no count that only two parties stated moves a reward; the first increment produces the usage records with acceptance evidence that a move toward SIG needs before any rule depends on them | `production-service.md` 5 |
| P46 | How envelope, tender and receipt correspond. The work id is `keccak256(chainId, tender contract, tokenId, submissionId)` and is carried by the envelope, the receipt and every payment record. The tender's task binding cites the specification; the submission's result hash commits to the delivered output; the worker states the envelope's hash and the demander's confirmation names the same; a parent work is named in both | A46 asks for exactly this correspondence, and A48 for a deduplication key and parent links | `production-service.md` 4 |
| P47 | Availability of evidence is one of three stated cases: public, controlled access, commitment only. In the first increment the fixtures are documents made for the test and their content is public. A delivery whose required evidence cannot be retrieved is unauditable under its profile | A46: a hash is not availability. The milestone asks that an independent party re-check the volume and the acceptance, which needs the content | `production-service.md` 4, 6 |
| P48 | The worker's side keeps four records - supply source, purchasing policy, purchase, funding - and one state machine for a purchase with the six state meanings of A50. The records are the same on the manual route and on the two agent routes; an adapter implements a route and declares the operations its provider supports | A50, A54 (C): one interface for the startup and the development forms. On the manual route the states are entered from what the person reports and what the quota reads back | `supply-and-payment.md` 3 to 6 |
| P49 | The operating report is shaped as the observation record of ERC-8454 (AIFi Unit Framework): stocks and flows per asset, flows by port, an exact reconciliation, missing values listed and never zeroed, no sum across assets. Every line carries its evidence: on chain, a receipt by reference, or self-reported | A49, and A6: the owner's standard already requires of an observation what the alignment requires of the report | `supply-and-payment.md` 8 |
| P50 | The next version of the ledger, which A35 requires before round R3, is designed once with the production line in view: a receipt also carries the role of the contribution, the work id, the parent work and the commitment to the evidence envelope. `g1.inference` then arrives as a profile and an adapter. The native-asset rule and the GMU formula do not change | A48. A second new version for the production profile alone would be a third ledger; the four fields cost little and bind nothing that is not ruled | `production-service.md` 7; `roadmap.md` 5 |
| P51 | The production extension is built in increments numbered on their own, beside the rounds. First: one bounded inference profile, the manual route, the envelope, the operating report. Second: procurement by the agent, from a wallet and through a fiat-billed account. Third: an operated model under the same specification. The first increment has three acceptances that are kept apart, as round R2 has two: worked by parties the operator holds; with a FOGA cell taking part; with a party that is not the operator's | A53: a separately reviewable increment, and no engineering round read as an economic stage. A37: what shows the mechanism does not show the agent, and neither shows demand | `roadmap.md` 7 to 9 |
| P52 | Designs kept for later adaptations, in no increment yet: a list of accepted assets per parameter version; the agent-wallet route by signed stablecoin transfer, as x402 does it; metered and prepaid supply on the entitlement ledger of ERC-8506, where an authorization up to a ceiling is a Holder's delegated budget; a G0 production profile and paid verification as the content of the kept designs `g0.cal` and `g0.ver`; the sponsoring of gas | A51, A45, A48: each needs its own review. Writing the designs down keeps the first increment from closing a door | `supply-and-payment.md` 9; `genesis-mining-mvp.md` 13.1, 13.2 |
| P53 | The reference worker, the reference demander, the evaluator and the recount of the first profile are programs of this repository's client. FOGA is not modified: a cell takes part through the capabilities it has - it issues and fulfills tenders today - or through an adapter of its own, on its own cycle | A29, A53. The first acceptance of the first increment therefore needs nothing from FOGA, and the second waits for nothing in this repository | `production-service.md` 10 |

| Id | State after the reviews of v0.1.4 and of v0.1.5, and after the adoption (A70) |
| --- | --- |
| P42 | Adopted as the first controlled profile (Q17; A70). Added: the task units are enumerated as a committed fixture set, each with a task description (P55) |
| P43 | Adopted on the condition that P59 carries out (A61; Q18, Q29; A70). Narrowed by the mapping: a conformant Unit and a conformant Grade; from the Source and the Receipt a vocabulary and the format of two members. The wording is: no ERC-8506 contract and no runtime dependency, and a light dependency on a pinned specification (A67) |
| P44 | Adopted (Q19; A70). The template and the serving configuration are pinned as the model and the tokenizer are |
| P45 | The fixed GMU is adopted (Q20; A70). Corrected in the measurement (A56): the count of the canonical result is a count of its own, and the formula has a stated scale. Corrected in what the fixed GMU attaches to (A57): a task unit, counted once by the order of confirmation (P55), not every accepted delivery |
| P46 | Stands for the work id and for the correspondence of envelope, tender and receipt. Extended: the request id and the content key are identities of their own, the key being the hash of a task description (A57, P54) |
| P47 | Adopted (Q21; A70), with what is published together |
| P48 | The records and the routes stand. Corrected (A58): the state of a purchase is three records, not one state machine, with the attempts under it (P56); a purchase by an agent reserves its budget (P57). That what an adapter declares is fixed before providers are chosen, and that the providers are chosen when the second increment opens, is adopted (Q24; A70) |
| P49 | Stands. The report gains the lines and the reconciliation of prepaid credit, and its example is corrected (A58) |
| P50 | One design is adopted, to be written once Q13 and the rest of Q16 are ruled (Q22; A70). Extended by the content key and by the two reasons of P55, and designed together with P60 (Q25, Q26; A70) |
| P51 | The increments and their own numbering stand; running them beside rounds R2b and R3 is adopted (Q23; A70). Corrected (A59): the first increment has one acceptance, the mechanism; three further acceptances are evidenced one by one, and A54 is closed by one linked chain (P58) |
| P52 | Stands, as designs kept. The wording on assets and on x402 is corrected (A62) |
| P53 | Stands. In the terms of P58: the first increment needs nothing from FOGA, and the acceptance with a cell waits for nothing in this repository |

## 11. Proposed in v0.1.5, as revised in v0.1.6 and v0.1.7, and adopted

On this repository's own judgment, to carry out the reviews of sections 5 and 6. All of it is
design, and nothing is built. The review of v0.1.5 supports each of them, several on conditions
that v0.1.6 wrote in (6.3). The review of v0.1.6 finds them written so and names two points for
the implementation, which v0.1.7 writes in (6.6). That support was a recommendation, recorded
with the questions in section 12. The owner adopted it on 2026-11-24 (A70): P54 to P60 are
approved as design, with the conditions recorded there. The fee-budget rule of P57 is included
in that adoption: principal and fees have stated budgets, fees already incurred consume their
budget, and sufficient fee reservation precedes a retry or a fee increase. Concrete budget
assignments and limits are specified when the second increment is configured (Q28); they do
not require the rule to be adopted again.

| Id | Proposal | Why | Where |
| --- | --- | --- | --- |
| P54 | Three identities of a piece of work, and the task description. The request id names one request instance of one demander: it is derived from the demander, the specification, the content key and a salt the demander chose, is fixed before the first attempt, and is carried by the tender's task document and by the envelope of every attempt. The work id names one order on chain and is unchanged (P46). The content key names the task that the profile counts as one contribution: the hash of a canonical task description - task class and version, instruction, schema, document. Two tasks are the same exactly when their descriptions are equal; the model, its template, its tokenizer, the limits, the worker, the demander, the tender, the request and the epoch never enter the key. Recovery and the reconciliation of payments go by the request id; a receipt and the payment records of one delivery carry the work id; deduplication reads the content key | A57: the identity of a request apart from that of its order. A retry, a second submission and a second tender keep the request id and get another work id; a third identity is needed because a demander who makes a new request for the same task has a new request id as well. The review of v0.1.5 (Q25): "the commitment to the input" could be read as the document alone, which would make two tasks on one document one contribution, or as the input in one model's template, which would let another model go around the rule | `production-service.md` 2, 4.1 |
| P55 | Task units and the one counting, in profile version 1. The work is enumerated beforehand: a fixture set committed by one root in the profile version, each member a task description with a committed reference; the profile version names the demanders that issue its fixtures. A delivery counts only for a member that such a demander issued, shown to be one when the contribution is recorded; a part of a fixture is not a task unit (reason `not-a-task-unit`). A task unit counts once per deployment of the ledger, and the order of confirmation decides: the first rightful confirmation the ledger records - by the tender's owner or its delegate, meeting every condition of a receipt under the profile - takes the counting of the content key, tested and marked in the transaction that records the receipt. The demander that is checked is the demander that is represented: a rightful delegate confirming for a named demander is not another demander. Any other accepted delivery of the key is recorded with the reason `duplicate-contribution` and the receipt that took the counting; its transaction and its payment stay as facts; it adds no qualified units, no GMU and no eligibility. A fixture whose reference has been revealed is not committed again. Counting once is the reward policy of a finite fixture set: it says nothing against the value of a second service of the same content, and a later version for customers' own tasks states its own scope | A57. A fixed GMU per delivery would pay for the same work as often as it was wrapped again; and the first acceptance of a fixture makes its reference public, so that a later delivery of it shows nothing under any model. The review of v0.1.5 (Q25): "first accepted" left open who counts when acceptance and confirmation come in different orders. The order of confirmation can be carried out with certainty by one contract; it is not a ranking of who finished first, and the plan says so | `production-service.md` 2, 7 |
| P56 | The state of a purchase. Three parts that move independently: `payment.status` (`authorized`, `initiated`, `pending`, `unknown`, `settled`, `failed`), `credit.status` (`not-available`, `available`, `partly-used`, `exhausted`, `lapsed`) and a list of adjustments (`partial-refund`, `full-refund`, `credit-reissued`, `dispute`), each with its amount. Under the purchase, its attempts: the purchase is one intent with a stable `purchaseId`; each try at paying for it is an attempt with an `attemptId`, mapped one to one to what makes it unique on its channel - an idempotency key, the nonce of a signed authorization, or the sending account with its nonce - and with a record of everything the channel returned for it, every transaction hash included. An attempt that failed is final as an attempt, and a purchase has at most one attempt that settles. The six meanings of A50 stay apart across the three parts. What `settled` means is the declared rule of the adapter's channel; three kinds of channel are tabled with their stages - authorization, capture, settlement, later adjustment - and the channel's own state is kept beside the status, as returned | A58. The three parts and their values are the review's; the transitions, the mapping from the six meanings and the table of channels are this repository's. The review of v0.1.5 (Q28): one identifier per purchase, a final `failed` and a retry under the same purchase cannot all hold. A transaction replaced at the same nonce has several hashes and is one try; a try after a definite failure needs a new nonce and is not a second purchase | `supply-and-payment.md` 3, 4 |
| P57 | Adopted with Q28 (A70). The budget book, for a purchase by an agent: one book per boundary, asset or currency and budget period; a reservation that tests the room and holds the amount in one operation; then, before each sending, the attempt written durably with its identifiers on the channel; the reservation held through all the attempts and while a payment is pending or unknown. An unknown result is reconciled, or sent again as the same attempt, and never doubled by a second one; a new attempt only after a definite failure, with the budget tested again; at most one payment settles, and what failed attempts cost is cost. Principal and fees each have a stated budget: a fee that was incurred and cannot be recovered is consumption of its budget, and the reservation for fees is raised before a new attempt or a resending at a higher fee. Released when the purchase closes without a payment or by the release rule the adapter declares; consumed at the amount settled, in the period it was made in; a refund returning nothing unless the policy says so. At every start every reservation that is not finished is taken up, a purchase still showing `authorized` included. What an adapter declares - operations, channel, idempotency, release, authorization - is fixed before any provider is chosen | A58; Q24 and Q28. A process can send a payment and stop before it notes that it did: the attempt is therefore written before the sending, and recovery does not trust the status. Rule 12 of `supply-and-payment.md` 4.3 is adopted design; concrete fee-budget assignments and limits are configuration choices before the second increment is implemented, not another approval of the rule. Nothing of it belongs to the first increment | `supply-and-payment.md` 3, 4.3, 6 |
| P58 | The acceptances of the production line. The first increment is the controlled fixtures and has one acceptance, the mechanism. Three further acceptances follow it, each with evidence of its own and none standing in for another: a FOGA cell taking part; a supplier that is not the operator's; a customer's own request, which needs a later version of the profile. The milestone of A54 is met when the mechanism, a cell taking part and a customer's own request have each been evidenced, and when at least one chain of business evidence joins them: linked by request and work ids or by parent and child, from the external customer's request through the cell, the delivery, the re-check and the payment to the GMU record and the cost. An external supplier is not among its conditions and is reported for what it shows | A59. A54 names a buyer's real request, a standardized delivery, a cell, an independent re-check, a completed payment, a GMU record and a cost report. It names no external supplier. The review of v0.1.5 (Q27): acceptances met apart would not show that the parts worked together in one business | `roadmap.md` 8; `acceptance-matrix.md` 11 |
| P59 | The pin of ERC-8506 for the first specification: `garyyang-finchip/ai-inference-token` at commit `2b62b6171a504dc504cbb89a1b2b5d13520e1595`, the specification and four schema files by their SHA-256, the sections used. The mapping: the usage categories with their counter are a conformant Unit; the count of a canonical result is a second conformant Unit, with no relation declared to the first; the model, its configuration, the requirements and the evidence of each claim are a conformant Grade; from the Source record its vocabulary of origin and of authorization, and from the Receipt record its `claim` and `evidence` members, without the envelope being called either record. A light dependency (A67): the schema files are copied, nothing fetches the standard, and nothing depends on its status or on its being merged. The records are validated against the pinned schemas when they are written, at the build. A later revision of the standard is adopted by a new pin, in a new version of the specification | A61. A Source states the grounds on which units are issued and a Receipt describes a request on a home ledger; the first increment has neither, so that claiming those two records would claim more than is there. The review of v0.1.5 fetched the pinned files itself and found the five hashes (Q29); what that establishes is the source and that the mapping can hold, not the validity of records that do not exist yet | `production-service.md` 4.2 |
| P60 | Adopted with Q26 (A70), for the next ledger version - work facts apart from receipts; it settles the choice that P40 left open. Anyone may record, through the adapter, that a submission settled: a work fact, which holds what the adapter read from the tender and no measure. It has an id of its own, derived from the work's source in a domain apart from the contribution id, and is recorded once. It consumes nothing that a reward depends on: not the contribution id, not a production content key, no cap and no counter. A receipt - the record that is measured, has an eligibility and counts in an epoch - is made only by the confirmation of the tender's owner or of its delegate (P35). It is linked to the same work by that source, needs no fact and is not blocked by one, and counts in the epoch in which it is recorded. No recorded status changes, and no epoch that is frozen is rewritten. The trade-off: work whose demander never confirms has a public fact and is in no epoch's GMU | A64: a third party must not take the contribution id before the rightful demander confirms. The other answer the review of v0.1.4 names - a rule by which a later confirmation raises the eligibility of a receipt already recorded - is the one place where a recorded status would change, and it would put eligible GMU into an epoch other than the one that measured it. The review of v0.1.5 supports the separation and asks for the fact's identity, for the content key to be out of its reach and for the link to the work (Q26). Whether a fact outside the totals is what the reservation of A33 asks for was part of the ruling: the adoption takes it so, in the first of the two ways that A64 allows (A70) | `genesis-mining-mvp.md` 13.7 |

## 12. The questions put to the owner: open, and adopted

Q13 to Q16 were ruled by the owner on 2026-11-25 (A74 to A77) and are listed in 12.3, each with
the ruling on it and with where it is applied. On Q17 to Q29 the advisor gave recommendations,
in the reviews of v0.1.4, of v0.1.5 and of v0.1.6. Each was recorded as it was given - advisor
recommendation recorded; owner adoption pending - and none was an approval (A66). The owner
adopted all thirteen on 2026-11-24, in a statement of his own (A70); they are listed in 12.2 as
adopted. What is adopted there is design, and nothing of the production line is built. Q30 and
Q31, which the implementation of ledger v2 raised, were ruled on 2026-11-25 (A81, A82) and are
listed in 12.4. Q32 and Q33, which the compile boundary and the audit raised, were ruled on
2026-11-26 (A87) and are listed in 12.5. Q34 and Q35, which the M6 package raised on 2026-12-11
(46.4), were ruled on 2026-12-14 (A98) and are listed in 12.6.

### 12.1 Open for the owner's ruling

None at release 0.5.0. Q34 and Q35, of the M6 package (46.4), moved to 12.6 with A98; Q32 and
Q33 moved to 12.5 with A87.

| Id | Question | This repository's suggestion | Recorded advice and current status |
| --- | --- | --- | --- |
| Q32 | Whether the kernel's six committed builds of release 0.1.3, from which the deployment of round R2a was made, are checked against the known bugs of their compiler, solc 0.8.24 (P67; 15.5, 16.3) | No rebuild and no change of round R2a: its deployment carries test points only, and A82 keeps the kernel's builds as they are. The compiler's list has seven entries for 0.8.24. Three need the IR pipeline, which the kernel does not use; three need a construct that the kernel's sources do not have or cannot reach; one - the bug of the Yul optimizer that A82 answers for v2 - cannot be excluded by reading the sources. A check of that one, if it is wanted, by a method the compiler's maintainers describe, recorded as a check and as nothing more | Ruled 2026-11-26 (A87; 12.5): the advisor's recommendation adopted - an isolated, bounded check; old builds and R2a kept; v2 not held up |
| Q33 | What a deployment of ledger v2 takes for its G0 function and its seed source (P70; 16.4). Both are contracts of the kernel - `AuditV1`, and `L1BlockSeedSource` or `PrevBlockSeedSource` - and their builds are those of solc 0.8.24 | Give v2 its own copies of the two sources inside `contracts/v2`, compiled by the v2 compiler, so that every contract of a v2 deployment comes from one boundary and one build record. The kernel's files and builds stay as they are. The alternative is to deploy v2 with the kernel's builds of these two contracts, on the record; for round R2b, which carries test points only, either is defensible | Ruled 2026-11-26 (A87; 12.5): the advisor's recommendation adopted - copies of `AuditV1` and the seed source compiled inside the v2 boundary (P70); the deployment tooling proceeds |

### 12.2 Adopted by the owner on 2026-11-24 (A70)

Each question is adopted as the advisor recommended it, with the conditions that the
recommendation names. The third column is kept for the record: it is what this repository had
suggested before the recommendation was given.

| Id | Question | This repository's suggestion | The advisor's recommendation, as adopted |
| --- | --- | --- | --- |
| Q17 | The task class of the first production profile and its three checks (P42) | Confirm structured extraction, or name another bounded class. The plan changes in section 2 of `production-service.md` only | Agree, as the first controlled profile. Format, grounding and reference each keep the boundary of what they verify (review of v0.1.4) |
| Q18 | Whether the specification, the provenance of supply and the usage records follow the record formats of ERC-8506 (P43) | Confirm, at the pin and with the mapping of P59: no contract, no runtime dependency, a light dependency on a pinned specification | Agree on a condition: the source, the pinned version and the mapping of the fields are stated, and the dependency is on the specification only (review of v0.1.4). See Q29 |
| Q19 | The model of the first specification (P44): published weights and a public tokenizer; and whether a specification for the provider a FOGA node calls today is registered beside it | Confirm the criteria and choose the model at the build round, from what can be bought then. Register the second specification when a cell is to take part with the model it has | Agree. The model, the tokenizer, the template and the serving configuration are all pinned by version; the specification of the provider a FOGA node calls may be registered separately (review of v0.1.4) |
| Q20 | The reward rule of the first increment (P45): a fixed GMU for each task unit that is counted, with the units recorded and recounted - or GMU proportional to units from the start | Fixed first. Proportional when a recount has shown, on real records, that the counts hold | Agree, once the scale of the measurement, the deduplication of requests and the boundary of a task unit are fixed. Service units serve observation and recomputation and are not presented as a completed SIG calibration (review of v0.1.4) |
| Q21 | Availability of evidence in the first increment (P47): public fixtures | Confirm. Controlled access comes with customers' own tasks | Agree. Content, versions, commitments, the procedure of the re-check and the statement of availability are published together (review of v0.1.4) |
| Q22 | The next version of the ledger (P50): one version with the items of Q16 and the production fields, or two versions | One, if this ruling comes with that of Q16. Otherwise two, and neither waits for the other | One design is preferred. The rules of authorization and of receipt state of Q13 and Q16 converge first, and a necessary upgrade of the ledger is not held back by a production design that is not finished (review of v0.1.4) |
| Q23 | The order after round R2a (P51): the first increment beside R2b and R3, worked by parties the operator holds and labelled so; and whether the third party of R3 may also be the first customer that is not the operator's | Yes to each. A third party is better invited to work that is real than to a test tender | Agree, the scope of the first increment no longer conflicting with A54. A third party may also be the customer; each piece of evidence says which role it had: supply, purchase or audit (review of v0.1.4) |
| Q24 | The routes of the second increment (P48): which provider for the agent-wallet route and which for the fiat-billed account | Decide when the second increment is opened; one adapter of each kind | Agree: chosen when it opens. Fixed now: the capability interface, the authorization, the budget, the idempotency and the reconciliation. No provider is presumed to support a top-up without a person (review of v0.1.4) |
| Q25 | The identities of a piece of work, and the rules of task units and of the one counting in profile version 1 (P54, P55): a request id, a work id and a content key; a committed fixture set; one counting per fixture and per deployment of the ledger, taken by the first rightful confirmation; a scope that a later profile version does not inherit | Confirm for version 1 of the profile | Support on conditions, and only for the first controlled fixture profile. The content key is defined on stated content, so that another worker, model or tender does not change it and a change of the task is judged by a stated rule. The counting goes to the record that meets the conditions of acceptance, is submitted by the rightful confirming party and is the first to be confirmed in the ledger; this is said not to be a ranking of who finished first; a case with acceptance and confirmation in opposite orders is among the tests. The policy is not narrowed against later repeat purchases, evaluations of other models or recomputations (review of v0.1.5). Both conditions are written into P54 and P55. The review of v0.1.6 finds them met as written, and the demander a profile version names reasonable in scope: it binds the first controlled fixture profile only; its check is of the demander that is represented, so that a rightful delegate is not refused |
| Q26 | The next version of the ledger as one design (Q22): the items of Q16; for the production line, the role, the work id, the parent, the envelope commitment and the content key in a receipt, with the two reasons of P55; and work facts apart from receipts (P60) | Decide Q13 and P60 first: they fix who may record what, and with what state. Then one version. If the production fields are not ruled by then, the ledger is built without them and they follow by the same versioned switch | Support for work facts apart from receipts. A fact has a stable id and its own rule against duplicates; a fact cannot consume the production content key; a confirmation is linked to the same work, is possible without a fact and is never blocked by one, adds nothing when repeated and rewrites no frozen epoch. The trade-off is to be said plainly: without the demander's confirmation the work is in no epoch's GMU (review of v0.1.5). Written into P60; the review of v0.1.6 finds it written so |
| Q27 | When the milestone of A54 is met (P58): the mechanism, a cell taking part and a customer's own request, each evidenced on its own; a customer's own request after the first increment, with a later version of the profile | Confirm. An external supplier is evidenced when there is one - the third party of round R3 may be it - and is not a condition of A54 | Agree: the mechanism, a cell taking part and an external customer's request together form A54, and an external supplier need not be a condition. When A54 is closed there is at least one complete chain of business evidence, linked by request and work ids or by parent and child (review of v0.1.5). Written into P58; the review of v0.1.6 finds it written so |
| Q28 | The purchase record in three parts and the budget book (P56, P57), as the specification the second increment is built to | Confirm the records now. The providers are chosen when the second increment is opened (Q24) | Holds in the main. Before the second increment is coded: the purchase is kept apart from its attempts and from each attempt's record on its channel; an unknown result is reconciled or sent again as the same attempt; a new attempt only after a definite failure; at most one payment that succeeds, the fees of failed attempts being cost; a start takes up every reservation that is not finished, `authorized` included (review of v0.1.5). Written into P56 and P57. The review of v0.1.6 finds the main gaps closed; to be settled when it is coded: the budget that fees belong to, and the raising of the fee reservation before a resending at a higher fee. Both were then written as rule 12 of `supply-and-payment.md` 4.3 (v0.1.7), and the review of v0.1.7 closes the matter: the rule is adopted design, and the concrete budgets and limits are configuration (A71; section 11) |
| Q29 | The pin and the mapping of ERC-8506 (P59): two records conformant, two used for a vocabulary and two members | Confirm. If the standard has moved when the increment is built, the owner chooses whether the pin moves with it, in a new version of the specification | Support for the pin and for the limited reuse; the review fetched the pinned files and found the five hashes. The instances are validated against the schemas when the model is chosen and they are written; until then the source is verified and the mapping can hold, and no more is said (review of v0.1.5). Maintained by the review of v0.1.6 |

### 12.3 Ruled by the owner on 2026-11-25 (A74 to A77)

The third column is kept for the record: it is what this repository had suggested.

| Id | Question | This repository's suggestion | The ruling | Applied in |
| --- | --- | --- | --- | --- |
| Q13 | How a Cell Account mines as itself (A37): the delegation signed by the account, in the next ledger version (P35), or another route | P35. FOGA stays as it is and the cell's key stays inside FOGA | A74: the bounded signed delegation, on seven conditions; the account's own `execute` stays a legitimate entry; the operator slot is not replaced by default. A77 (O1, O2): the guard and its binding | `ledger-v2.md` 2 to 6, 12; `contracts/v2/`; `scripts/sign-permit.js`. Built and tested locally; nothing is signed |
| Q14 | Whether round R2b is run on the present kernel | No. R2a on the present kernel; R2b on the next ledger version | A75: round R2b uses the next version of the ledger; the deployment of round R2a and its evidence are kept and linked by a versioned manifest | `ledger-v2.md` 1; `roadmap.md` 5. The v2 deployment, its manifest and the round's package are not built |
| Q15 | The independent machine of R2: a hosted CI runner (P38) | Keep the in-force R2a route; decide its application to R2b in that round's scope | A76: round R2b keeps the hosted runner without a participant key; further endpoints or implementations are separate enhancements; the client reads one finalized block. A77 (O5): at once, without a fallback | `ledger-v2.md` 13; the client of release 0.1.4. The audit of a v2 deployment follows the freeze of the interfaces |
| Q16 | The content of the next ledger version, before R3: the declared-operator cap (A35, P41), work facts apart from receipts (P60, adopted), the delegation (P35), and settlement-time authority (A38, P36) | One version with the first three; the fourth together with the verification work, before any subsidy of value | A75: one minimal, complete version with the operator cap, the attribution fixed at accrual, the declared-operator condition of the early subsidy, facts apart from receipts with an atomic confirmation, and the adopted fields; the authority at settlement stays within the disclosed limit of A38 for rounds R2b and R3 and is completed before any subsidy of value. A77 (O3, O4, and the corrections) | `ledger-v2.md` 7 to 10; `contracts/v2/`. Built and tested locally |

### 12.4 Ruled by the owner on 2026-11-25, on the review of the implementation (A81, A82)

The third column is what this repository had suggested; the fourth is the advisor's
recommendation in its review of the implementation, which the owner adopted (15.1).

| Id | Question | This repository's suggestion | The advisor's recommendation | The ruling | Applied in |
| --- | --- | --- | --- | --- | --- |
| Q30 | Whether the interfaces of ledger v2 are frozen as `ledger-v2.md` 11 has them, with this repository's choices P61 to P65 (14.5) | Freeze them after the review of the implementation. The committed builds, the deployment tooling and the client for a v2 deployment follow the freeze | Freeze. The five compiled interfaces equal a fresh compilation, and no finding of the review needs a change of an interface. The reference is, together: the complete Solidity types and interface sources, the five compiled interfaces, the typed statements with the domain's encoding and the fixed vectors, and the version or commit. The interfaces can be final now; the deployable bytecode waits for the compiler | A81: frozen as they stand at commit `b3e07df`; the interfaces and the deployable bytecode are recorded apart | `ledger-v2.md` 11.8; `contracts/v2/interfaces.frozen.json`; `test/v2.frozen.test.js` |
| Q31 | The build of the v2 ledger (P66): through the compiler's IR pipeline, at 21,674 bytes, or a smaller ledger under the kernel's settings, which leave it 34 bytes under a chain's limit | The IR pipeline, with a test that holds the code 1,024 bytes under the limit. A smaller ledger would, for one, store a commitment to a fact in place of its content | The IR pipeline; 34 bytes of room are too few to maintain a contract in, and no adopted function of the ledger is cut for the sake of the old settings. Not the present build as the deployment build: solc 0.8.24 is inside the range of a known bug of the optimizer, fixed in 0.8.38. A compiler of its own for v2, 0.8.39 verified first; the kernel's boundary and its six builds kept | A82 | 15.5; `ledger-v2.md` 1. The compile boundary and the build are not made: they are the first item of the next delivery |

### 12.5 Ruled by the owner on 2026-11-26 (A87)

The third column is what this repository had suggested; the fourth the advisor's
recommendation, given in the reviews of 0.1.7 and 0.1.8 and recorded under A66 until the owner
adopted it in words of his own.

| Id | Question | This repository's suggestion | The advisor's recommendation | The ruling | Applied in |
| --- | --- | --- | --- | --- | --- |
| Q32 | Whether the kernel's six committed builds of release 0.1.3 are checked against the known bugs of their compiler (P67) | No rebuild and no change of round R2a; a check of the one defect that reading the sources cannot exclude, if it is wanted, recorded as a check and nothing more | An isolated, bounded comparison of compilation behaviour under the same compiler version, in a directory of its own; the old builds and R2a kept; v2's main line not held up | The recommendation, as given | Not yet started; it waits for nothing and holds nothing up |
| Q33 | What a deployment of ledger v2 takes for its G0 function and its seed source (P70) | Copies of the two sources inside `contracts/v2`, compiled by the v2 compiler, so that every contract of a v2 deployment comes from one boundary and one build record | The same: `AuditV1` and the seed source into v2's 0.8.39 build; the new `AuditV1` bound to the new ledger; algorithm, identifiers and encodings unchanged; the deployment tooling and the manifest developed on that basis | The recommendation, as given; P70 adopted | The next delivery: the two copies, their builds under `build/v2`, the deployment tooling and the manifest |

### 12.6 Ruled by the owner on 2026-12-14 (A98)

| Id | Question | This repository's suggestion | The ruling | Applied in |
| --- | --- | --- | --- | --- |
| Q34 | Which FOGA release `cell-b` on E05 moves to before M6-1, and whether the Node-C cell is born now, before the `pouw` module ships, or with it (`m6-ai-node.md` 5.1) | Move `cell-b` to the current FOGA release at M6-0, by FOGA's own migration path where its revision needs it; bear the Node-C cell now, so that M6-0's reads and its admission are done early, and give it the module by configuration when the module's release is there | The suggestion, as given: 3.2.0 at M6-0; the Node-C cell now | M6-0 (`m6-ai-node.md` 5.1): the owner's reads on E05 and Node-C |
| Q35 | Whether both units of M6 stay under operator 1, or the Node-C unit is declared under an operator of its own for the records' sake (`m6-ai-node.md` 8) | Both under operator 1: the control is one, the records say so, and a declared operator that does not match control is what the consolidation rules exist to refuse | The suggestion, as given: both under operator 1 | M6-0: the steward declares the Node-C account under operator 1 |

## 13. Illustrative (figures used to explain, not parameters)

The parameters of the R2 deployment are ruled (A34) and are that test deployment's own: epochs of
two hours and a 10 / 90 split say nothing about any later deployment. The other figures of its
configuration are the examples below.

| Figure | Used where | Note |
| --- | --- | --- |
| 24-hour epoch | tests | an example duration; the policy takes any duration at deployment |
| 1,000 test points as the first epoch's budget, halved every 8 epochs | tests, the R2 configuration | an example of a decreasing schedule; a parameter version carries its own |
| 70 / 30 split between the G0 and G1 pools | tests | an example split |
| 25 percent share cap per address | tests, the R2 configuration | an example cap |
| GMU bases: `g0.ref` 10, `g1.tender` 50; per-worker caps 10 and 200 | tests, the R2 configuration | examples; set when a profile version is registered |
| G1 rules: a minimum bounty of 0.001 ETH in the tests and 0.0001 ETH in the R2 configuration, whose test tenders pay 0.0005 ETH; 3 subsidized receipts per demander and 1 per pair, per epoch | tests, the R2 configuration | examples; carried by the parameter version |
| Measurement weights of 250,000 for input and 1,000,000 for the canonical result over a scale of 1,000,000 - a quarter and one; limits of 8,000 input tokens and 1,000 tokens of canonical result; a fixture of 6,000 input tokens, 1,150 generated tokens and a canonical result of 310; a `baseGmu` of 50 for `g1.inference` | `production-service.md` 5 | examples of a measurement version and of a profile; nothing of it is registered |
| A period of 12 deliveries, 21,700 qualified service units and 0.006 of the native asset received; 5.00 of a fiat currency paid by the Holder to a provider, 0.48 of it consumed and 4.52 left as prepaid credit | `supply-and-payment.md` 8 | an example of the report's shape; no figure of it was observed |

## 14. The rulings of 2026-11-25 on the next version of the ledger, and how they are applied

### 14.1 Who wrote what, and on what the record rests

The times are those of Singapore (UTC+8), where the owner wrote; all are of 2026-11-25. The
owner writes in Chinese: what is given here of his words is a translation.

| When | What | Drafted by | Sent by | Standing in this record |
| --- | --- | --- | --- | --- |
| 00:43 | The execution instruction: the closing of round R2a's documents, the directions on Q13, on Q14 and Q16, on Q15 and the client's audit, the work that runs in parallel, and the next delivery | the advisor, in the owner's voice | the owner | the owner's ruling: A73 to A76 and A79, by his statements of 01:52 and 02:33 |
| 01:52 | The advisor's walk-through of the executor's first delivery: six corrections of revision 1 of the design and six choices, O1 to O6, under the words "I confirm: the execution instruction I forwarded is my ruling" | the advisor | the owner, who added a line saying that the text was the advisor's reply | A77. The added line left open whether the text was adopted or relayed |
| 02:33 | "I confirm that the execution instruction I forwarded, the mapping of the seven items and the choices O1 to O6 are my ruling, and I adopt the following corrections of this round. Record it by its actual source, date of sending and scope of adoption, on the ground of this explicit statement" - with five corrections, the baseline of the implementation and the next delivery | the advisor, as a text for the owner to adopt | the owner, as his own message | the owner's explicit adoption: the ground on which A73 to A79 are rulings, and the content of A78 |
| 02:33 | The advisor's review of the executor's discussion draft on platform Tokenomics: recommendations on its twelve points for ruling and seven revisions asked for | the advisor | the owner, as an attachment that his statement does not name | advisor recommendation recorded; owner adoption pending. The draft and its revisions are kept outside this repository; nothing of them is a parameter or a rule here |

Three things are kept apart in what follows, as the owner asked: what the advisor advised, what
the owner adopted, and what the executor built and verified (14.4). The first two are the
sources of the rulings; the third is evidence of the implementation and rules on nothing.

After the message of 01:52 the executor asked whether the text had been adopted or relayed, and
proposed to record an adoption if no answer came. That proposal was contrary to A66 - nobody
objecting is not an adoption - and is withdrawn; the advisor pointed it out. The record rests on
the owner's statement of 02:33 and on nothing else.

The mapping of the seven items is a table the executor delivered to the owner on 2026-11-25: the
seven items of its memo of 2026-11-24 on Q13, Q14 and Q16, each set against the instruction and
against the walk-through. It is written in Chinese and is kept outside this repository; what it
holds is in A74 to A77, in 12.3 and in 14.2.

### 14.2 From revision 1 to revision 2 of the design

Revision 1 was the executor's draft of 2026-11-25 for the instruction. The advisor's
walk-through found the following; the owner adopted the corrections and made the six choices
(A77). Revision 2 applied them. Neither revision entered this repository: `ledger-v2.md` enters
it as revision 3, with the implementation.

| Point | Revision 1 | Revision 2 |
| --- | --- | --- |
| Owner rotation | "a permit signed by the former owner stops verifying" | no such promise: the account's signature rule decides; the counter-example and a rotation procedure are stated |
| Revocation | a mark per digest, in a namespace the draft did not define: it did not say whose mark a revocation is. Nothing was built on it | per account; `Revoke` and `RaiseNonce` are typed statements of their own |
| Sender of a G1 confirmation | not said | the adapter reads its own caller and checks the permit's account against the tender's owner |
| Suspended accounts | "revoke, renounce and raise the nonce all succeed" | the signed paths and the renouncing do; a direct call through a gated account is not assumed to |
| Duplicates | named in prose only | `duplicateOf` in the status; reasons 14 and 15 defined apart; one occupancy per ledger; what can and cannot take a key |
| Authority at settlement | the audit "reports every receipt" that differs | the last registered authority that is visible, and `evidence-insufficient` where the log cannot settle it |
| Guard binding (O2) | the address in the permit | the address and a version that only rises |
| Guard for FOGA cells (O1) | verdict and anchor | also the completeness of the presented bindings; a failing registry call refuses |
| G1 demander (O3) | open | needs a declared operator for the early subsidy; no condition on the judge |
| Origin (O4) | "paid its fee" | the top-level sender; a record only |
| The audit's block (O5) | planned | built at once, without a fallback to the latest block |
| Names (O6) | proposed | stand in principle; fixed with the interfaces |
| Allocation | the formula | the zero cases, the range of the caps and their relation |
| Operator history | stored at subsidized accrual | stored for every receipt, with a flag |
| G0 instance | "one instance per participant per epoch" | the dimensions of 0.1.3, with the participant for the sender |
| Reasons | listed | one fixed order for chain and audit |
| Report hash | "a hash over the whole report" | a fixed serialization; the field leaves itself out |

Two of the walk-through's findings were checked by the executor before revision 2 was written.
The counter-example on rotation was reproduced with the released bytecode of the FOGA account
on a local network. The boundary of the authority audit was read off the vendored source of the
ERC-8414 reference contract: it calls a verifier before it emits the acceptance, by a call that
can change state, and the right to judge can be handed on without a reentrancy guard.

### 14.3 The five closing corrections, and where each is applied

Adopted by the owner on 2026-11-25 (A78), from the advisor's review of revision 2. The ids L1
to L35, here and in A78, are the rows of the test matrix in `ledger-v2.md` 14; they are not row
L1 of `acceptance-matrix.md`.

| # | Correction | Applied in | Tests |
| --- | --- | --- | --- |
| 1 | Ending an old permit is not taking away an old key's signing authority | `ledger-v2.md` 6: the two purposes, "raising the nonce does not retire a key", and a rotation that takes the signing right away first | L10: with the signing right left in place, the old key signs a new permit at the raised minimum and it is accepted; with it taken away, that permit and every later one are refused |
| 2 | The wording on `execute` under a suspension is narrowed | `ledger-v2.md` 5: a direct call is the account's own gate's matter, in both directions; a signed path depends on the account accepting the signature in that state | L15: the direct revocation is refused, and passes once the account's owner has allowed that call under a suspension; an operator's statement is refused while suspended |
| 3 | The interfaces are completed before they are frozen | `ledger-v2.md` 11: every struct, function, event and error; domains and ids as encodings; the three statements; the binding in force and pending. `client/abi/`; `test/vectors/permit-v2.json` | the vectors, computed three ways and signed by the script; L14 for a binding changed again before its epoch |
| 4 | The canonical encoding of a report is fixed | `client/lib/canonical.js`: RFC 8785 with the integer restriction; `ledger-v2.md` 13 | L35: one record, hashed twice, by a second implementation and by a second program; two runs at one block have one result hash and two report hashes |
| 5 | The audit of a past authority: by source, token and acceptance transaction; the registered address apart from the state of the evidence | `client/lib/genesis.js` (`authorityAtSettlement`); `ledger-v2.md` 10 | L32 |

On the second correction the executor's own earlier wording is corrected with it: revision 2
said that a suspended cell "cannot send a direct call through `execute` at all", and a note of
the account check said "to any target". The check showed a refusal for one configuration and
one target. The published account has a path that lets marked calls through under a suspension.

### 14.4 What was built, and what the executor verified

Everything here is evidence of an implementation on a local network. None of it is on a public
chain, none of it is an acceptance, and no key of a participant was used.

| What | Result |
| --- | --- |
| The tests | 131 pass, none fails (Node 22.23.5, Hardhat 2.29.2, solc 0.8.24): the 83 of the kernel of 0.1.3 and 48 new ones |
| The test matrix of `ledger-v2.md` 14 | 35 rows, each with at least one test that carries its id and passed; the limits of what a pass covers are stated there |
| The kernel's contracts and builds | unchanged: the six files under `build/` are byte for byte those of release 0.1.3 |
| The rehearsal (`npm run local-run`) | 41 checks, all passed, of which 4 are new - an audit names the one block it read, with the close record within it, and a second run at that block has the same result hash - and one is changed: a second `pouw work` finds its receipt and sends nothing |
| The tests against changes that should break them | 29 changes, each breaking one rule of the contracts or of the client; every one made at least one test fail. The first run found one test that did not notice a rule being broken - the bound on the gas given to a signature check - and the test was strengthened |
| The FOGA account's own behaviour | checked apart with its released bytecode, on a local network; review records kept outside this repository, and not part of these tests |

Three tests of the kernel were adapted, because the client's behaviour changed and the
contracts' did not: two expected a second `pouw work` to be refused by the ledger, where the
client now finds the receipt and sends nothing - the ledger's own refusal is still tested, by a
call that is sent all the same; and one read the judge at settlement from a field that is now
the authority record of `ledger-v2.md` 10.

Three findings came out of the work:

1. **The compiler override of release 0.1.3 was not in effect.** `hardhat.config.js` named the
   settings of the ERC-8414 reference contract as an override beside a single compiler version.
   Hardhat reads overrides only beside a list of compilers and otherwise drops them without a
   word, so the reference contract was compiled for the tests with the kernel's settings and
   not "the way its own repository compiles it", as the comment said. Nothing deployed was
   affected: nothing under `contracts/vendor` is ever deployed from here, the tender contract
   of round R2a is the one already on the chain, and the kernel's builds are unchanged. The
   configuration now has the form in which overrides apply.
2. **The v2 ledger is close to the size a chain allows.** With the kernel's settings it comes
   to 24,542 bytes, 34 under the limit. It is compiled through the compiler's IR pipeline, at
   21,674 bytes, and a test holds it 1,024 bytes under the limit (P66; Q31).
3. **An endpoint has to keep the state of the block it calls finalized.** The audit of 0.1.3
   read state at the latest block so that any full node would do (P27). Reading one finalized
   block, as A76 rules, gives that up: an endpoint that keeps recent state only, and whose
   finalized block lies further back, cannot serve the audit, and the client then fails with
   that reason. Reads at the finalized block were served by the endpoint of round R2a when the
   Cell Accounts were read on 2026-11-24 and 2026-11-25; the audit itself was not run there
   with release 0.1.4. It was with release 0.1.5, and the endpoint served it (15.6).

### 14.5 This repository's proposals made with the implementation

On this repository's own judgment, where the rulings left a choice to the implementation. The
owner ruled on all six on 2026-11-25 (A82, A83): each row begins with how it was adopted.

| Id | Choice | Why | Where |
| --- | --- | --- | --- |
| P61 | Adopted as the interface for task units (A83); the module that shows membership and the issuer is delivered in its own scope. A profile version says that it counts task units with `countsUnits` and two commitments, to its task units and to the demanders it names; the profile's module shows membership and states the result; the receipt records it as `unit` | A78 asks how the task-unit rule is represented. The kernel stays without knowledge of any set of tasks, and an audit can read from a receipt why it was no task unit | `ledger-v2.md` 7 |
| P62 | Adopted as the rule of bounded checks of the local implementation (A83); the behaviour of real cells and the gas margin are measured before round R2b. The account's signature check is given 200,000 gas and the guard 500,000; one word of either answer is read; an ECDSA signature has one accepted form; an address with code at the time of use is a contract account, an externally owned account with a code delegation included | A check that fails, or never returns, must not take the call with it, and a refusal must cost a bounded amount | `ledger-v2.md` 4, 5 |
| P63 | Adopted with its semantics corrected (A83). A `Revoke` or `RaiseNonce` statement has no expiry and no nonce of its own, and can be submitted once it is signed; the state of the ledger changes when the transaction succeeds. A signed entry verifies the account's signature every time it is called, and once that check has passed an ending done again changes nothing. The zero address unbinds a guard and takes a version number like any binding. As proposed, this row said that doing any ending again "changes nothing and does not fail": that left the check out, and a statement sent again is rightly refused when the account no longer accepts its signature | They only take authority away, and a relayer can send one twice without harm while the account accepts the signature | `ledger-v2.md` 3, 6, 11.6 |
| P64 | Adopted with the two corrections of input handling (A83, A84), which release 0.1.5 makes. A record has two hashes: `resultHash` over what was found, and `reportHash` over the whole record. Records carry schema 2; the client's exit status 4 is "no state at the block"; `--require-sealed` makes a missing close record a difference | A78 says that two runs rightly differ in the hash of the whole report; the result hash is the one value by which two runs at one block are compared | `ledger-v2.md` 13 |
| P65 | Adopted for the recovery of a transaction that is already recorded (A83). `pouw work` and `pouw bridge` look for the receipt by its contribution id before they send; for a confirmation, only when the caller is the tender's owner | The recovery that row L33 asks for, without hiding the adapter's refusal from anybody else | `ledger-v2.md` 13 |
| P66 | Adopted with Q31 (A82): the IR pipeline, behind a compile boundary and with a compiler of its own for v2; the build with solc 0.8.24 is evidence of the local tests and no deployment build. The v2 ledger is compiled through the compiler's IR pipeline, with the kernel's optimizer runs | Its size (14.4, finding 2). The alternative is a smaller ledger under the kernel's settings | `ledger-v2.md` 1 |

### 14.6 What is not built, and what comes next

`ledger-v2.md` 16 lists what is not built and is needed before round R2b: the builds of the v2
contracts and the deployment from them, the client for a v2 deployment with its audit, the run
record, the module of the first production profile, the configuration and the runbook of the
round with the operation package of the one signature, and a measurement against the deployed
cells. None of it is started by this revision, and nothing is deployed or signed by it.

A first use of the new client on a public endpoint needs no key and changes nothing: the
hosted workflow, started by hand with the manifest of round R2a, checks that deployment and
audits its two epochs, each command at a finalized block of its own. It would show whether the
endpoint serves such a block, and whether the new client agrees with the ledger there as the
old one did. The owner agreed to it on 2026-11-25 (A85) and it was run on the same day, once
release 0.1.5 was uploaded and checked (15.6). It reopens nothing of round R2a, whose records
stay as made.

## 15. The review of the local implementation of ledger v2, and the rulings on it

### 15.1 Who wrote what, and on what the record rests

The times are those of Singapore (UTC+8); all are of 2026-11-25. The owner writes in Chinese:
what is given here of his words is a translation.

| When | What | Drafted by | Sent by | Standing in this record |
| --- | --- | --- | --- | --- |
| 04:07 | The upload of release 0.1.4, delivered as 52 files against commit `16d8bb6`: one commit, `b3e07df`, made by the owner through the web interface | the executor (the files) | the owner (the commit) | evidence of the implementation (14.4). The executor compared `main` with its own copy, file by file, and found them equal |
| 04:22 | The advisor's review of that delivery: what it checked on its own, three faults in tools, its opinion on Q30 and on Q31, a recommendation on each of P61 to P66, and an order for the next work | the advisor | the owner, as an attachment | the advisor's review (15.2). It is adopted as far as the owner's statement in the same message names its points, and no further |
| 04:22 | "I adopt the following opinions of the advisor in this round; record it by the actual date of sending of this message and by the scope of the adoption" - with seven numbered points | not stated in the message; the points follow the advisor's review | the owner, as his own message | the owner's explicit adoption: the ground on which A80 to A86 are rulings |

As in section 14, three things are kept apart: what the advisor advised and checked (15.2),
what the owner adopted (15.3), and what the executor reproduced, corrected and verified (15.4
to 15.7). The first two are the sources of the rulings; the third is evidence and rules on
nothing. The advisor's review of the discussion draft on platform Tokenomics keeps its
standing of 14.1: advisor recommendation recorded; owner adoption pending.

### 15.2 What the advisor's review checked on its own, and what it did not

As the review states it. The executor did not witness these checks and repeats none of them as
its own.

| Check | The advisor's result |
| --- | --- |
| The package and its checksum list | the package's hash and all 52 file hashes as stated |
| Against commit `16d8bb6` | 33 files new, 19 replaced, none deleted; a whole tree of 138 files |
| GitHub | the tree at `b3e07df` equal to the delivery, file by file |
| The kernel | its contracts unchanged; the six files under `build/` byte for byte |
| `npm test` | 131 pass, none fails |
| The rows L1 to L35 | all 35 ids appear in the advisor's own test output and pass; the main assertions were read against the implementation |
| `npm run local-run` | 41 of 41 checks |
| The five new compiled interfaces | each equal to a fresh compilation |
| The runtime size of the v2 ledger | recomputed: 24,542 bytes through the legacy pipeline, 21,674 through the IR pipeline |
| The rehearsal record that came with the delivery | its 75 source hashes equal the delivered files; the two hashes of each of its four records recomputed - eight comparisons, all equal |

The advisor's environment was Node 24.22.3 with Hardhat 2.29.2, solc 0.8.24 and ethers 6.17.0.
The executor's Node is 22.23.5: the advisor's run is a reproduction in another environment and
not a copy of the executor's output. The advisor read the script and the results of the 29
changes that should break the tests and did not run them; that part stays the executor's
evidence and is not recorded as checked independently.

### 15.3 The rulings, point by point

| The owner's point | Ruling | Where it is applied |
| --- | --- | --- |
| 1. The review passes in the main; three corrections of tools stay to be closed; the next delivery has `b3e07df` as its base | A80 | this section; the delta of release 0.1.5 has that base |
| 2. Q30: the interfaces are frozen; the interfaces and the deployable bytecode are recorded apart | A81 | `ledger-v2.md` 11.8; `contracts/v2/interfaces.frozen.json`; `test/v2.frozen.test.js` |
| 3. A small delta first, with three corrections | A84 | 15.4; release 0.1.5 |
| 4. Q31 and P66: the IR pipeline, a compile boundary and a locked compiler for v2, the kernel's boundary untouched | A82 | 15.5; `ledger-v2.md` 1. Not built in this revision |
| 5. P61 to P65, each with its boundary | A83 | 14.5; `ledger-v2.md` 3, 6, 11.7, 13 |
| 6. The hosted run, once the small delta is uploaded and checked | A85 | 15.6; `evidence/hosted-ci-4/` |
| 7. The next delivery and what stays | A86 | 15.7 |

The owner's statement adopts P61 to P65 in the short form of A83. The advisor's review words
some of their boundaries more finely, and those wordings are recorded here with the proposals
they belong to. Where one only narrows a claim that a document made, the document is narrowed
accordingly, on this repository's judgment; none of them is recorded as a ruling.

| Proposal | The advisor's boundary, as its review words it | Applied |
| --- | --- | --- |
| P61 | What is adopted is the interface: `countsUnits`, the two commitments, the module that classifies, the ledger that applies. The module that proves membership and the issuer is not delivered | `ledger-v2.md` 7, 16, which say so |
| P62 | 200,000 and 500,000 gas are not said to suit every account. The behaviour and the margin of real FOGA cells are measured before the operation package of round R2b. The strict form of a signature of an externally owned account does not restrict the formats that an account's own ERC-1271 check accepts | `ledger-v2.md` 11.7 |
| P63 | "In force when signed" becomes "can be submitted once signed; the mark or the minimum changes after the transaction has succeeded". "A repeat does not fail" becomes "after the present authority has been verified, a repeat changes no state": when the old key has lost its signing right, `BadSignature` for the old signature sent again is the right behaviour, and the check is not passed over to let a repeated call succeed | `ledger-v2.md` 3, 6; a test in `v2.guard`; no change of a contract, which verified first already |
| P64 | The empty slots of arrays and the repeated keys are corrected. Exit status 4 says that this read of state at the pinned block failed; it does not by itself show that an endpoint never serves past state | `client/lib/canonical.js`, `scripts/report-hash.py`; `ledger-v2.md` 13 |
| P65 | It covers the recovery after an answer was lost for work that is recorded. The deduplication by contribution id and the check of the owner stay as they are; it is not widened into a promise that several processes never send at once | `ledger-v2.md` 13, unchanged |
| P66 | As Q31; the results with solc 0.8.24 stay evidence of the local tests | `ledger-v2.md` 1 |

Two leftovers of wording that the review named are corrected with them. Work that its demander
does not confirm can have a public fact - one exists when somebody recorded it - and does not
have one automatically (`ledger-v2.md` 9, `genesis-mining-mvp.md` 13.7, `acceptance-matrix.md`
row D21). And the fault of the first revision's revocation was a namespace left undefined; the
table of 14.2 had it as "one global mark per digest", which read as if a global revocation had
once been delivered. None was.

### 15.4 The three faults in tools: as reported, as reproduced, as corrected

Each was reproduced by the executor on the tree of `b3e07df` before anything was changed.

| Tool | The fault, as the review reported it | Reproduced | Correction | Tests |
| --- | --- | --- | --- | --- |
| `scripts/sign-permit.js` | `--out` replaced whatever its path named. Given the path of the key file, a symbolic link to it or a second hard link of it, the script read the key, signed, wrote the record over the key file and ended with status 0 | all three cases, with the public test key in a temporary directory: status 0, and the key file held the record | the output path is looked at before the key file is opened - the link itself, not what it points to - and anything that has the name is a refusal; the write then creates the file exclusively, so that the guarantee does not rest on the look. Paths are not compared as text | `v2.permit`: seven taken paths - the key file, the same file spelled another way, a symbolic link to it, a second hard link, a link to nothing, another file, a directory - each refused, nothing printed, the key file's bytes and mode unchanged; the refusal precedes the reading of the key file; a new path is written and holds the printed record; the same path again is refused; the exclusive write tested on its own |
| `client/lib/canonical.js` | an array was serialized with `map`, which passes over an empty slot: `new Array(1)` gave `[]`, and `[1, , 2]` gave text that is not JSON | both | an array is walked by index, and a slot without a value is refused with its position | `snapshot`: five such arrays, through `canonicalize`, `sealed` and `resultHash`; complete arrays as before |
| `scripts/report-hash.py` | a member named twice in one object was read as its last value: a file could state one figure and be hashed with another | at the top and nested: status 0, hashes printed | every object is read member by member, and a name given twice is refused at any depth; no hash is printed | `snapshot`, in the second test of row L35: four files, one of them an audit's record with a member repeated; the same name in different objects is accepted |

What the first fault was and was not: a wrong argument could destroy a key file. It gave
nobody an authority on a chain, and the script had been run with test keys only - the step
that would use a live key is not prepared (`ledger-v2.md` 12). It is closed before that step
exists. None of the three corrections changes a contract, a compiled interface or the form of
a signature. The records of release 0.1.4 hold complete arrays and no repeated member; they
are not made again.

Each new test was run against the fault put back in, and each then failed (15.7).

One thing is named and not changed. The same way of writing a record - replacing whatever the
path names - is in the client's `--out` for `pouw audit` and `pouw verify`, in
`scripts/identity-check.js`, and in the record writers of the deployment and round scripts.
None of those commands opens a key file, and a round that is run again writes to the paths of
its first run by design (`acceptance-matrix.md` rows R1 and R3). A path typed wrongly can
still replace a file that matters there, a key file included.

| Id | Proposal | Why | Status |
| --- | --- | --- | --- |
| P68 | From the client for a v2 deployment on, the client's `--out` creates its file and refuses a path that exists. The scripts that write into a directory of their own keep replacing their own records. Release 0.1.5 leaves both as they are | The fault of this section was the replacing, and it is as easy to mistype a path there. Changing it now would change commands that the runbook of round R2a and the hosted workflow use as they are, and the owner asked for three corrections | Adopted 2026-11-26 (A87): the v2 client's official outputs are created, never overwritten; overwriting only for temporary, regenerable files that are not yet sealed. Applies from the commands of the v2 client on, built in release 0.1.11 (21.2) |

### 15.5 The compiler, and the kernel's builds

The review stated that solc 0.8.24 is inside the range of a known bug of the compiler's
optimizer - `SOL-2026-7`, fixed in 0.8.38 - that the official description includes optimized
code generated through the IR pipeline, with no inline assembly of a project's own needed, and
that the official list by version named no known bug for 0.8.39 when the advisor read it. The
review observed no miscompilation of this project and said that passing tests cannot exclude
one. A82 rules on that.

The executor read the compiler maintainers' note on the bug, dated 2026-10-22, on 2026-11-25,
and found the range and the fix as the review has them: versions 0.8.19 to 0.8.37, fixed in
0.8.38. By that note the bug needs the Yul optimizer enabled; with the IR pipeline any code can
be concerned; the maintainers rate its severity low and an occurrence very unlikely. The
executor has not read the list by version for 0.8.39. That check, with its date and with the
compiler's complete version, belongs to the build record that A82 asks for.

One thing follows that the review did not raise. It is stated because it is true of what is
deployed. The kernel of release 0.1.3 - the six committed builds from which the deployment of
round R2a was made - was compiled with solc 0.8.24 as well, with the optimizer enabled and
without the IR pipeline. That is inside the same range of versions. For builds made without
the IR pipeline the maintainers' note narrows what can be concerned: to helper functions that
the compiler itself generates as Yul, and to inline assembly that refers to no Solidity
variable. The kernel has no inline assembly. No fault of the kernel was observed in the tests,
in the rehearsals or in round R2a, whose two epochs an independent run recomputed from the
chain. A82 keeps the kernel's compiler and its builds as they are, and nothing here changes
them.

| Id | Proposal | Why | Status |
| --- | --- | --- | --- |
| P67 | The kernel's builds and the deployment of round R2a stay as they are and are not rebuilt; the fact above is recorded with them. No deployment that carries value is made from the kernel's sources with a compiler inside the range of the bug. Whether the six builds are checked by a method the maintainers describe is the owner's choice | The deployment of round R2a carries test points that cannot be redeemed, and round R2b runs on ledger v2 (A75). A check is possible without touching a build; it shows less than a build with a fixed compiler would, and such a build would be another deployment | Proposed; Q32 |

### 15.6 The hosted run of the new client (A85)

Run on 2026-11-25, after release 0.1.5 was on `main` and compared with the delivery: the
existing workflow, started by hand by the owner, with the manifest
`deployments/finchain-sepolia-r2.json` and the epochs `0 1`. It needs no key and sends no
transaction. Its record, with the reports as they were downloaded, is `evidence/hosted-ci-4/`.

It is recorded as what A85 says: the new client's verification of the existing deployment of
round R2a on a public endpoint, with an audit at a pinned block.

| | |
| --- | --- |
| Run | ci #4, `https://github.com/garyyang-finchip/finchain-pouw/actions/runs/45546136600`, started at 12:20 (UTC+8) |
| Commit | `d8363aba0d427d0e377692ab241641721308779c`: release 0.1.5 |
| Result | Success: both jobs, `test` and `audit`. The exit status of each command is not in a record of its own and the logs were not read; the `audit` job stops at the first command that fails, and each of the three reports says `ok` |
| The three reports | the check of the deployment and the audits of epochs 0 and 1. Each command connected by itself and took the endpoint's finalized block of that moment; the three reports name the same block, 582204, with one hash and one time. The reports show that; nothing made it so |
| The block | finalized, 23 minutes old when it was read; the close records of both epochs lie within it |
| The deployment | the code at the manifest's five addresses is this repository's build, by the same five code hashes as in the round's records; 23 checks, none failed |
| The two epochs | every figure of round R2a, in both epochs, against each of the round's three sets of audit records: the subject, the table and its hash, the allocation, the GMU, the digest, the seed, the parameters |
| What differs from the round's records | what the client of 0.1.4 on adds: the block read, the close record, the two hashes, and for each tender the authority that was registered with its evidence state - `registered-authority-visible` for all four |
| The hashes | both hashes of each of the three reports recompute with `scripts/report-hash.py` |
| The hosted rehearsal | 41 checks, all passed, from a clean checkout of the commit; the 76 source hashes are the commit's |
| The artifacts | downloaded by the owner; each archive has the digest that the run's page shows |

What it shows: on that day the public endpoint served the state of its finalized block to a
client that asks for every view, every code and every log at one block, and the client of
release 0.1.5 found there what the client of 0.1.3 had found. What it does not show: anything
lasting about the endpoint, which a single run cannot; that the block has that hash on another
node, which was not asked; anything about ledger v2, of which nothing is deployed.

The run reopens nothing of round R2a. Its acceptance (6.11) and its records stay as they are,
and no file under `evidence/r2a/` is changed. It did not wait for the build of v2.

### 15.7 What the executor verified, and what comes next

Everything here is on a local network, as in 14.4. No key of a participant was used.

| What | Result |
| --- | --- |
| The tests | 137 pass, none fails (Node 22.23.5, Hardhat 2.29.2, solc 0.8.24): the 131 of release 0.1.4 and six new ones - the signing script's output path, a statement verified at each submission, an array with an empty slot, and three that hold the frozen interfaces. The refusal of a repeated member is added to an existing test |
| The contracts, the compiled interfaces, the vectors and the kernel's builds | unchanged from `b3e07df`, byte for byte; the test of the freeze holds the first three to their hashes at that commit |
| The rehearsal | 41 checks, all passed, with release 0.1.5 from a clean copy; its record is under `evidence/` |
| The tests against changes that should break them | 38 changes: the 29 of 14.4 and nine new - the three faults put back, in five forms; a statement sent again and not verified, for a revocation and for a raising of the nonce; and two changes of a frozen code. Every one made at least one test fail |

The next delivery (A86), in this order: the compile boundary of v2 with its locked compiler and
its build record, then the reproducible builds, the deployment tooling and a manifest that
names what it supersedes; the client for a v2 deployment, with work and confirmation through a
delegate, its audit and its run record. Beside it and no precondition of it: the module that
shows task units and their issuer, with the other components of the first production
increment, and the two discussion drafts, which stay drafts. A signature with a live key, a
deployment and any operation on a chain are steps of their own operation packages; none is
part of this revision or follows from it without one.

## 16. The compile boundary and the builds of ledger v2

### 16.1 What this revision is

It applies A82 and holds no new ruling. Release 0.1.5 was uploaded on 2026-11-25 at 11:33
(UTC+8) as one commit, `d8363aba0d427d0e377692ab241641721308779c`, made by the owner through
the web interface; the executor compared `main` with its own copy file by file and found them
equal. This revision has that commit as its base. The hosted run of A85 was the owner's to
start on that commit; its record came with the revision after this one (15.6).

### 16.2 What was done

| Part | What it is now | Held by |
| --- | --- | --- |
| The boundary | the directory `contracts/v2`. Every file in it states `pragma solidity 0.8.39;` and imports files of that directory only; every file of the kernel states `0.8.24` as before and imports nothing of v2 | the compiler itself, which refuses a file whose imports state another version; `test/v2.build.test.js`, which also reads from the compiler's records that no compilation held files of both sides |
| The three interfaces v2 calls | `ISeedSource`, `IG0Function` and `ITaskTender8414` have copies in `contracts/v2/external/`, under the same names and with the same declarations. The two sides share them as ABIs and as nothing else | a test: the ABI of each copy equals the kernel's, and the text of each copy is the kernel's text with another pragma and a note that it is a copy |
| Fixtures | the four that import v2 - the ERC-1271 accounts, the switchable guard, the mock cell, the test module - moved from `contracts/testing/` to `contracts/v2/testing/` | the same test: nothing under a `testing` directory is among the sources of a build |
| The reference contracts of ERC-8414 | they state `^0.8.24`, so each is pinned by name to the kernel's compiler and compiled as before | the same test |
| The compiler of v2 | solc 0.8.39 as the package `solc@0.8.39`, installed beside the kernel's `solc@0.8.24` and pinned by the lock file's integrity hash; full version `0.8.39+commit.ce47f2c8.Emscripten.clang` | `build/v2/build-record.json`, and a test that asks the installed compiler for its version and hashes its file |
| Settings | the kernel's: optimizer enabled, 200 runs, EVM version `cancun`. The ledger through the IR pipeline; the policy, the adapter and the cell guard through the legacy pipeline | the build record; a test on the configuration and on each build |
| Builds | `build/v2/`: the policy, the ledger, the adapter and the cell guard, each with its pipeline and with the hash of every source file it is made of, as the compiler wrote them into the contract's metadata | a test: each committed build is what a fresh compilation gives |
| Build record | `build/v2/build-record.json`: the compiler as installed, each contract's settings, sizes and hashes | the same test |
| The reading of known bugs | `build/v2/known-bugs-check.json` (16.3) | a test fails when the v2 compiler is no longer the compiler the reading is about |

Not changed: a rule of the ledger, a compiled interface, a type, a code, a vector; the kernel's
sources, compiler, settings and six builds; the client. The four frozen source files differ
from the commit of the freeze in their pragma line alone, which the freeze allows.

### 16.3 The compiler's own list of known bugs, as read on 2026-11-25

Read by the executor from the compiler's repository, `https://github.com/argotorg/solidity`,
branch `develop`, whose head was `096eb79bf8c06634965637247e3c7ddb505fad1a`: the files
`docs/bugs_by_version.json` and `docs/bugs.json`. Their hashes, and what they held for the
three versions below, are in `build/v2/known-bugs-check.json`.

| Compiler | Released | Entries in the list |
| --- | --- | --- |
| 0.8.39, for v2 | 2026-11-19 | none |
| 0.8.38, considered | 2026-10-22 | two, of one bug: `SOL-2026-8` |
| 0.8.24, the kernel's | 2024-01-25 | seven |

So 0.8.39 is the first version with an empty entry, as the advisor's review had read it, and
0.8.38 is not. An empty entry says that no bug was known on the day of the reading. A bug found
later is added for every version it concerns; the compiler was six days old on that day.

The seven entries for 0.8.24, set against the kernel's builds - legacy pipeline, optimizer
enabled. Section 15.5 named one of them, from the maintainers' note on it, before the list
itself was read. This is the whole list.

| Id | Entry | What it needs | The kernel's sources and builds |
| --- | --- | --- | --- |
| `SOL-2026-8` | a copy between overlapping recursive structs in storage corrupts data (legacy pipeline) | a struct that holds a dynamic array of its own type, and a copy in storage whose target contains its source | no struct of the kernel refers to its own type |
| `SOL-2026-8` | the same, through the IR pipeline | the IR pipeline | not used |
| `SOL-2026-7` | the Yul optimizer keeps stale knowledge of a memory or storage location | the Yul optimizer. Without the IR pipeline, by the maintainers' note: helper functions that the compiler generates as Yul, or inline assembly that refers to no Solidity variable | the optimizer is enabled and the kernel has no inline assembly; generated helpers are part of every build. Reading the sources does not exclude it |
| `SOL-2026-5` | `delete` of one element of a `bytes` array in memory clears a whole word | that `delete`, in the legacy pipeline | the kernel has no `delete` |
| `SOL-2026-4` | two functions in mutual recursion are given one spill slot | the IR pipeline | not used |
| `SOL-2026-2` | a variable of a function in mutual recursion is moved to a fixed memory offset | the IR pipeline | not used |
| `SOL-2025-1` | a write is lost on an array that wraps past the last slot of storage | an array whose slots straddle the end of storage | the kernel lays out no storage by hand; the data of its three arrays lies where a hash puts it |

What this shows and what it does not: for six of the seven the kernel either does not use the
pipeline or does not have the construct, by a reading of its sources. For the seventh nothing
was observed and nothing can be excluded by reading. No build was changed or checked beyond
this reading; P67 and Q32 stand as they were, with this fuller ground.

### 16.4 Findings, and this repository's choices

1. **With solc 0.8.39 the ledger does not fit through the legacy pipeline.** It comes to 24,705
   bytes there, 129 over a chain's limit, and to 21,855 through the IR pipeline. Under solc
   0.8.24 the legacy pipeline left 34 bytes of room. The IR pipeline that A82 rules is, with
   this compiler, the only way the ledger as adopted can be deployed.
2. **The compiled interfaces came out unchanged.** The five files of `client/abi/` for v2 are
   byte for byte the frozen ones under the new compiler, and all 137 tests of release 0.1.5
   pass on the new builds with no change to a test.
3. **Hardhat 2.29.2 prints a notice for solc 0.8.39**: "not fully supported yet". The notice
   names features of Hardhat itself, such as stack traces. The tests do not rely on them.
4. **A deployment of v2 is not made of v2 contracts alone.** It needs a G0 function and a seed
   source, and those are contracts of the kernel, built by solc 0.8.24 (Q33).

| Id | Proposal | Why | Status |
| --- | --- | --- | --- |
| P69 | The shape of the boundary as 16.2 has it: the directory as the boundary; v2's own copies of three interfaces under the kernel's names; the fixtures that import v2 inside the boundary; the reference contracts pinned to the kernel's compiler; each compiler a package pinned by the lock file; the ledger alone through the IR pipeline; the kernel's optimizer runs and EVM version for v2 | A82 asks for a boundary of its own and leaves its shape open. The names are kept because a compiled interface records them and the compiled interfaces are frozen. The settings are kept so that the compiler is the one thing that changes between the builds that were tested before and the builds that are tested now | Implemented in 0.1.6; adopted 2026-11-26 (A87): the boundary as built is confirmed |
| P70 | v2 gets its own copies of `AuditV1` and of the seed sources inside `contracts/v2`, compiled by the v2 compiler, so that every contract of a v2 deployment comes from one boundary and has one build record. The kernel's files and builds stay as they are | Otherwise a deployment of v2 holds two contracts built by a compiler that A82 moved v2 away from. They are small and without storage of their own to corrupt, and round R2b carries test points only, so deploying the kernel's builds of them is defensible as well | Adopted 2026-11-26 with Q33 (A87); not yet built - the next delivery |

### 16.5 What was verified

On a local network, as before. No key of a participant was used and nothing was sent to a
public chain.

| What | Result |
| --- | --- |
| The tests | 143 pass, none fails (Node 22.23.5, Hardhat 2.29.2; the kernel by solc 0.8.24, v2 by solc 0.8.39): the 137 of release 0.1.5, unchanged and now on the builds of the v2 compiler, and six new ones on the boundary and the builds |
| The rows L1 to L35 | every row has a passing test that carries its id, on the new builds |
| The fixed vectors and the frozen interfaces | unchanged, byte for byte; their tests pass |
| The size gate | the ledger's build is 21,855 bytes, 2,721 under the limit; the test asks for 1,024 |
| The kernel | its six builds and its five compiled interfaces are byte for byte those of `d8363ab` |
| A second build | `npm ci` and `npm run export-abi` in a clean copy wrote the four builds and the build record byte for byte as committed |
| The rehearsal | 41 checks, all passed, with release 0.1.6 from a clean copy; its record is under `evidence/` |
| The tests against changes that should break them | 40 changes: the 38 of 15.7 on the new builds, and two new - a copied interface that no longer declares what the kernel's declares, and a build left stale after a source changed. Every one made at least one test fail |
| Gas | each figure of `ledger-v2.md` 11.7 measured again on the new builds: within 2,500 gas of the figure under solc 0.8.24 |

### 16.6 What comes next

In the order of A86: the deployment of v2 from the builds of `build/v2`, with a manifest that
names what it supersedes and holds the code hashes of the guards - which needs the answer to
Q33 first; then the client for a v2 deployment with work and confirmation through a delegate,
its audit and its run record. Beside it: the module that shows task units and their issuer,
and the two discussion drafts. The builds of this revision are candidates for a deployment.
One of them becomes the build of a deployment when that deployment's operation package names
it by commit and by the hashes of its record, and not before.

## 17. The audit of an epoch of ledger v2

### 17.1 What this revision is

It applies A86 in its first part and holds no new ruling. The record of the hosted run was
uploaded on 2026-11-25 at 14:12 (UTC+8) as one commit,
`7e2782fd0f4747fd5e947ebb0cfb00f44ffc0577`, made by the owner through the web interface; the
executor compared `main` with its own copy file by file and found them equal. This revision
has that commit as its base.

A86 names the next main line: the builds and the deployment tooling of v2, the client for a v2
deployment with its audit, and the run record. The deployment waits for the answer to Q33. The
audit does not: it reads a ledger and needs nothing of how that ledger came to be deployed. So
it is built first, as a library, and the commands that take a manifest follow the deployment.

### 17.2 What was built

| File | What it is |
| --- | --- |
| `client/lib/audit2.js` | The audit of an epoch of a v2 ledger at one block (`ledger-v2.md` 13.1): the policy replayed from its log, every receipt the client can read again re-decided, each receipt's transaction, entry and permit, the operators' shares and the allocations, the content keys, the close record |
| `client/lib/report2.js` | The record of such an audit, schema `finchain-pouw.ledger-v2.audit/1`, with the canonical form and the two hashes that the kernel's records have |
| `client/lib/genesis.js` | Seven helpers of the kernel's audit are exported for the new library - the reads at one block, the log queries and their order. No function changes |
| `test/v2.audit.test.js` | Eight tests, the rows L36 to L43 of `ledger-v2.md` 14 |

Nothing under `contracts/`, `build/` or `client/abi/` changes, and no script. The kernel's
audit and its records are as they were.

### 17.3 Findings, and this repository's choices

1. **A permit and its signature are public from the moment they are used.** A delegate passes them
   as the input of its call. When the delegate is a key that sends its own transaction to the ledger
   or to the adapter - the arrangement of A74, in which everyday operation uses a separate delegate
   key - the audit reads the permit there and needs nothing published. Only a delegate that is a
   contract, or a call sent through a relay, leaves the audit with the digest alone.
2. **Whether an account had code when its permit was used cannot be read at a later block.**
   The ledger decides between its two rules by the account's code at that moment, and an
   account can gain code afterwards, by a code delegation for one. The permit itself tells the
   two rules apart, because each rule refuses the other's permits.
3. **A v2 deployment will hold receipts this client cannot read again.** The first production
   profile brings a module of its own. An audit that called such receipts differences would
   fail on every such deployment for no fault of the ledger; one that passed them over would
   hide what it did not check.
4. **The occupancy of content keys reaches back over all epochs.** The audit of one epoch reads
   that epoch's receipts. What was taken before is in the ledger's log of keys.

| Id | Proposal | Why | Status |
| --- | --- | --- | --- |
| P71 | A report keeps differences and undecided receipts apart: `findings`, `undecided`, and the three flags `agrees`, `complete` and `ok`. A command built on the audit succeeds only when `ok`, and tells "agrees, not complete" from "differs" by its exit status | Finding 3. A receipt whose work was not read again is not shown to be wrong, and is not shown to be right either | Implemented in 0.1.7 and corrected in 0.1.8 and 0.1.9; adopted in its direction 2026-11-26 (A87), with the advisor's boundary: `complete` is the completeness of the work's re-decision within what the client reads, the authorization evidence states its own reach, and an authorization that contradicts the receipt is a finding. The command and its exit statuses are built in release 0.1.11 (21.2) |
| P72 | The permit behind a delegated receipt is read from the receipt's own transaction when that transaction is the delegate's call to the ledger or to the module; otherwise it is looked for among permits given to the run; otherwise the digest alone is reported, and said to be alone. A round whose delegates are keys that send their own transactions publishes no permit. A round that uses a contract delegate or a relay puts the signing script's record of each such permit with its evidence | Finding 1. It keeps the audit "from the chain alone" for the arrangement the rounds use, and does not ask a third party to trust a file where the chain has the same content | Implemented in 0.1.7, corrected in 0.1.8 (the entry's own call held in full; an invalid permit in it a finding) and 0.1.9 (full records read as they are); adopted in its direction 2026-11-26 (A87) |
| P73 | Which of the ledger's two rules a permit passed is read from the permit and not from the account's code at the audit's block. No guard named: an account without code, and a signature that must recover to it in the one accepted form. A guard named: an account with code, the binding in force for the epoch, and a signature the audit does not ask the account for again. The account's code at the block is reported and decides nothing | Finding 2. A finding raised on the code an account has today would be false for an account that gained code after it signed; and asking a contract account today would report today's answer as that moment's | Implemented in 0.1.7; adopted in its direction 2026-11-26 (A87), stated as an inference from the permit's form and the frozen rules, not as a reading of the account's code at the time |
| P74 | A G0 receipt of a function the client does not carry: the verdict is taken as recorded and everything that follows from it is re-decided. A G1 receipt of a module the client does not read: the recorded status is replayed as it is; the two rules for task units, the taking of its key and the ledger's store of the key are held all the same | Those rules need the receipt and the log only. Holding them costs nothing and leaves the undecided part as small as it can be | Implemented in 0.1.7; adopted in its direction 2026-11-26 (A87): each receipt says which of its verdict and facts stand as recorded, and arithmetic that agrees is not a check of the work's facts |
| P75 | Content keys taken before the epoch's first receipt are read from the ledger's log of keys; from there on the audit derives the taking from the epoch's own receipts in their order and compares it with the log and with the store | Finding 4. Each epoch's audit holds its own part, and the audits of all epochs together hold the whole. Reading every earlier receipt in every audit would hold it twice and cost a full history each time | Implemented in 0.1.7; adopted in its direction 2026-11-26 (A87): the epoch's own taking is derived, the occupancy from before it is a dependence on the history, and one epoch's audit does not claim to have proven that history again |
| P76 | The record of a v2 audit has a schema name of its own, `finchain-pouw.ledger-v2.audit/1`, and the permits a run was given are members of what it found, so they enter the result hash | The kernel's client goes on writing schema 2 for kernel deployments, so a third revision of that name would not be a later form of the same record. Two runs that were given different permits did not find the same thing | Implemented in 0.1.7 and 0.1.8; adopted in its direction 2026-11-26 (A87): given records are checked and sorted before the canonical record and its hashes are formed |

P68 stands as it was: the client's own `--out` still replaces a file that exists, and the
change is for the commands of the v2 client, which this revision does not add.

### 17.4 What was verified

On a local network, as before. No key of a participant was used and nothing was sent to a
public chain.

| What | Result |
| --- | --- |
| The tests | 151 pass, none fails (Node 22.23.5, Hardhat 2.29.2; the kernel by solc 0.8.24, v2 by solc 0.8.39): the 143 of release 0.1.6, unchanged, and eight new ones |
| The rows L1 to L43 | every row has a passing test that carries its id |
| A mixed epoch | 24 receipts re-decided, with every figure equal to the ledger's: seven of G0 - entered directly, through a delegate by a key and by a contract account behind a guard, and through a delegate that is a contract - and seventeen of G1, with one for every reason of the order but the two of task units, which have a test of their own. The next epoch audited from the first one's subject under a changed policy |
| One block | with an endpoint that notes its reads: every view and every code at the pinned block, every log query at or before it, the hash asked for again |
| The record | both hashes recomputed by `scripts/report-hash.py`; equal result hashes for two runs at one block with the same permits |
| The contracts, the builds and the compiled interfaces | byte for byte those of `7e2782f`: the kernel's six builds, the four builds of v2 with their record, and the ten files of `client/abi/` |
| A clean copy | `npm ci`, `npm test` and `npm run export-abi` in a copy of the delivered tree: 151 tests pass, and the builds are written byte for byte as committed |
| The rehearsal | 41 checks, all passed, with release 0.1.7 from a clean copy; its record is under `evidence/`. The rehearsal deploys the kernel alone and does not run the new library |
| The tests against changes that should break them | 70 changes: the 40 of 16.5, and 30 new ones on the audit of v2 and its record - an operator taken from the receipt's own record, a binding or a declaration read before its epoch, a permit's scope, epochs, nonce or ending not held, a signature of any key accepted, a view read at the latest block, an undecided receipt not listed, and so on. Every one made at least one test fail. One of the new ones was not noticed at first - a permit read from a transaction that only passes a call on - and a test was added for it |

### 17.5 What is not built, and what comes next

Not built: the audit as a command, with a manifest of a v2 deployment and exit statuses (P71);
`status` and `verify` for a v2 deployment; work and confirmation through a delegate in the
client; the run record with the label `delegated-by-owner-permit`. The deployment of v2 from
the builds of `build/v2` still waits for the answer to Q33.

Next, in the order of A86 and as far as no open question stands in the way: work and
confirmation through a delegate in the client's library, which like the audit need no
manifest; then, with the answer to Q33, the deployment tooling and its manifest, and on them
the commands and the run record. Beside it, as before: the module that shows task units and
their issuer, and the two discussion drafts.

## 18. The review of the audit library, and its correction

### 18.1 What this revision is

Release 0.1.7 was uploaded on 2026-11-25 at 15:50 (UTC+8) as one commit,
`4bb88ec6b5f06fac29fb339ef03fcb5c046126a1`; the executor compared `main` with its own copy file
by file and found them equal. The advisor's review of it reached the executor on 2026-11-26 at
00:47 (UTC+8), relayed by the owner, who asked for it to be read and said nothing of adoption.
Its upload check passed on the same figures as the executor's - 162 files, 15 delivered, hashes
equal, contracts and builds unchanged - and the advisor ran the 151 tests and the 41 checks of
the rehearsal again on his own, and recomputed the hashes of the rehearsal's records and of the
sample audit record. His functional review of the library found three faults of the client and
one claim of evidence that the records could not support, and asked for a small correction
before the library passes that review, with the commit of 0.1.7 left as it is. This revision is
that correction. The advisor's own reproduction package was named in the review and not among
what reached the executor; each fault was reproduced here from the review's description before
it was corrected.

### 18.2 The three faults, each reproduced

| Fault | What the executor reproduced | Correction |
| --- | --- | --- |
| 1. The start of the logs | `connect` documented `deployBlock` as the block the ledger was deployed in and read the policy's log from it. The policy is deployed before the ledger and registers its first parameters in its constructor. With the policy at block 1 and the ledger at block 3, an audit from block 3 ended with `Cannot read properties of null (reading 'halvingInterval')`; from 0 or from 1 it passed. The tests had not named a start, so none met it | `deployBlock` is the block of the deployment's first contract, as in the kernel's manifests, and the starts may be named apart (`policyDeployBlock`, `ledgerDeployBlock`, `tenderDeployBlock`). A log that does not reach back is refused with `HistoryIncomplete`, which names the log and the block: parameters not beginning at version 1 or none in force, a profile version without its predecessor, the epoch's receipts with a gap or without the receipt before the first, an epoch the ledger counts and the log does not show. Test L44 |
| 2. The entry's own call not bound to the receipt | With the receipts and the logs kept and one transaction's response replaced for the audit alone: a `submitG0For` whose permit carried a scope bit this version does not know was reported as `permit-not-available` and the audit passed; so did another output hash, another profile key, and the direct entry in place of the delegated one; an input that decodes as nothing passed too. The audit had read an input it could hold against the receipt and did not | A transaction sent to the ledger or to a module the client reads can have recorded the receipt only through its top-level call, so that call is held to the receipt in full: the kind of entry - direct or delegated, G0 or G1 - and for G0 the profile, epoch, job index and output hash, for G1 the tender and the submission of the module's confirmation record. An input that is no entry, or holds no permit of this ledger's version, is a difference and no given permit stands in for it. A transaction sent to another contract is still read for its origin alone, so the supplied-permit and digest-only paths of P72 stay as they were. Test L45 |
| 3. A record's own domain ignored | `permitIndex` took a signing record's message and rebuilt the statement in this run's domain. A record with its `typedData.domain.chainId` set to 1, its digest and its signature left as made here, was read as a local permit, `foreign` stayed empty and the audit passed | A bare message is read, by agreement, in this run's domain. A record that carries its own domain is read as what it says: domain, primary type, types and stated digest must agree with each other and with the frozen types. A consistent record for another chain or ledger is foreign; a record that contradicts itself is unusable; neither is read in this domain. Test L46 |

The three corrections are in `client/lib/audit2.js`. The record (`client/lib/report2.js`)
changes its description and its reading lines, and carries three members more than in 0.1.7:
each receipt's `entry.transaction` (`the-entry`, `to-a-module-not-read` or
`through-a-contract`), the summary `entries.byTransaction`, and for a foreign typed record its
own `domain` in `permits.foreign`. None of these is a change of a frozen interface; the schema
name `finchain-pouw.ledger-v2.audit/1` is kept because no record of that schema has been
published. No contract, no compiled interface and no build changes.

### 18.3 The claim of evidence, restated

Section 17.4 said that each of 70 changes "made at least one test fail". The advisor read the
mutation records and found that 69 carried the test runner's summary of failing tests and one,
M29 - the ledger giving a guard all the gas instead of its bound - carried the word `killed`
and nothing else. The runner had counted any non-zero exit without a compile error as a kill,
which does not tell a failing assertion from a process that ended for another reason. That one
process had ended for memory, as the review records of release 0.1.5 had noted of the same
change, and the claim was not supported for it.

Two things were done. The runner now reads its verdict from the test runner's own summary and
nothing else: `killed` when the summary reports failing tests, `survived` when it reports none,
`does-not-compile` on the compiler's refusal, `timeout`, and `process-ended` with the exit
status when no summary came, which decides nothing. And the test of L13 was made to decide the
change within memory. The memory went where it was not looked for: not to the measured
transaction, whose limit of 5,000,000 was lowered to 1,000,000 all the same, but to the five
refusals before it, sent without a gas limit of their own. Under M29 the guard that never
returns was given the network's whole block gas in those, and the in-process network's trace of
such a transaction took some six gigabytes, whatever the measured transaction's limit was. The
refusals now carry the same 1,500,000 gas limit as the static calls beside them, which is what
that part of the test states - that within a fixed limit the outcome is the ledger's refusal.
Measured three times on the whole test file under M29: a peak of about 1.7 gigabytes, and the
assertion "a refused guard check used 985408 gas" against its ceiling of 700,000 each time. The
records of release 0.1.8 hold 82 changes and 84 runs: 39 of release 0.1.6 as recorded then,
on the working tree during development; the 42 of releases 0.1.7 and 0.1.8 run on the final
clean copy; and M29 run three times on it. The 39 were not rerun. The advisor reran M29 once
on his own and found the same assertion; the peak-memory figures and their cause are the
executor's measurement and no one else's.

### 18.4 What was verified

| What | Result |
| --- | --- |
| The tests | 154 pass, none fails: the 151 of release 0.1.7, of which one - the test of L13 - bounds the gas of its refused transactions and asserts the same things, and three new ones, L44 to L46 |
| The rows L1 to L46 | every row has a passing test that carries its id |
| The three faults | each reproduced on release 0.1.7 as the review described it, and each refused or found by release 0.1.8: the first with `HistoryIncomplete`, the second and the third as findings or as records listed unusable or foreign |
| The contracts, the builds and the compiled interfaces | byte for byte those of `4bb88ec` |
| A clean copy | `npm ci`, `npm test`, `npm run export-abi`: 154 tests pass and the builds are rewritten byte for byte as committed |
| The rehearsal | 41 of 41 checks, with release 0.1.8 from a clean copy; its record is under `evidence/` |
| The changes that should break the tests | 82 in all and 84 runs, with verdicts read from the test summaries: 39 of release 0.1.6 as recorded then; M29 run three times on the final clean copy and killed by its assertion each time; the 30 of release 0.1.7 rerun on that copy, three of them reworded for lines that moved; 12 new ones on the three corrections, all killed. One of the twelve survived its first run - a policy log that begins at a later parameters version - because the test only looked at an epoch those parameters were not in force for; the test now also audits an epoch they are in force for, and the change is killed |

### 18.5 Wording made consistent

The review found two statements of what `undecided` covers: the head of `audit2.js` listed a
missing permit, a contract account's signature and the account's code at the time among what is
"not re-decided", while the body of `ledger-v2.md` 13.1 confined `undecided` to work the client
cannot read again. The latter stands. `complete` is the completeness of the work's re-decision
within what this client reads; the authorization behind each receipt has states of its own in
the receipt's entry, which say how far that evidence reaches and are neither findings nor
undecided. The file head, the record's description and reading lines, 13.1 and the tests say
this one way now. P73 is worded as an inference from the permit's form and the frozen rules,
not as a reading of the account's code at the time.

### 18.6 The advisor's recommendations, recorded

Under A66, each stands beside its item as "advisor recommendation recorded; owner adoption
pending" until the owner adopts it in words of his own.

| Item | The advisor's recommendation |
| --- | --- |
| P71 to P76 | Adopt the six, with the three corrections above as the condition; `complete` confined as in 18.5; P73 named an inference |
| P69 | Confirm the compile boundary as built |
| Q33, P70 | `AuditV1` and the seed source into v2's 0.8.39 build; the new `AuditV1` bound to the new ledger; algorithm and encodings unchanged |
| Q32 | A bounded local comparison of compilation behaviour under the same compiler version, in a directory of its own; the kernel's official builds and round R2a kept; v2's main line not held up by it |
| P68 | The v2 client's official outputs are created exclusively by default; overwriting only for temporary files not yet sealed and regenerable |
| The next batch | This correction first; then the v2 deployment tooling and manifest, work and confirmation through a delegate, and the full local rehearsal; the production module and the two discussion drafts beside them; contracts, frozen interfaces, the kernel's builds and the existing evidence unchanged; Finchain, FOGA and finchain-pouw independent; deployments and public-chain operations by their own operation packages |

The deployment tooling of v2 waits for the adoption on Q33.

## 19. The second correction of the audit library, and the owner's adoption

### 19.1 The adoption (A87)

Release 0.1.8 was uploaded on 2026-11-26 at 01:57 (UTC+8) as one commit,
`39f8a9a85a0fbf906a34d98eb0f793ed6594868c`; the executor compared `main` with its own copy file
by file and found them equal. The advisor's review of it, with a package that holds his
reviews of 0.1.7 and 0.1.8 together, reached the executor on 2026-11-26 at 02:38 (UTC+8). In
the same message, in words of his own, the owner adopted the advisor's recommendations on P71
to P76, P69, Q33/P70, Q32 and P68, and set the conditions of this release (A87). The three
things are recorded apart, as he asked: the advisor's recommendation (18.6), the owner's
adoption (A87, 12.5, and the status of each item), and the executor's evidence (18.4, 19.4).

### 19.2 The two faults, each reproduced

The advisor's package arrived complete this time: the review of 0.1.7 that had not reached the
executor, and the review of 0.1.8 with its probes and their outputs. The two probes of this
round were run on the 0.1.8 tree before anything was changed and found what the review says.

| Fault | What the advisor found and the executor reproduced | Correction |
| --- | --- | --- |
| V018-01. A lawful correction of a profile read as a gap | The history check of 0.1.8 required each `ProfileRegistered` to carry the next version number. The frozen policy allows the steward to replace the last version while its activation epoch is still ahead: the same version number and id, new values, retirement cleared. Three lawful histories - version 1 corrected before the genesis; version 2 for epoch 1 registered twice during epoch 0; a future version registered, retired and registered again - passed the audit of 0.1.7 and were refused by 0.1.8 as `HistoryIncomplete`. The second shows the reach: a correction of a future configuration stopped the audit of an epoch already past | The replay follows the policy's transitions: a registration adds the next version when its activation epoch is later than the last one's, or replaces the last version when the version, the id and the activation epoch are the last one's, with the new values and no retirement; a retirement marks the last version. Anything else - a version without its predecessor, a re-registration for another epoch, a retirement of a version that is not the last - is still refused as a log that does not begin at the start. Tests L44 (the refusals) and L47 (the three lawful histories, and a retirement that stands) |
| V018-02. A full record read through the shorthand | 0.1.8 checked a full record's domain against this run's, but read its message through the signing script's normalizer first, which fills in guard fields, reads the scope by name and tolerates what it does not know, and then hashed the repaired result. Four records were accepted as `permit-supplied` with the signature verified: types without a Permit definition; a message without the guard fields; a `uint32` scope written as `submit-g0`; a domain with an added `salt` | A full record is read as it is. Its structure is checked first - primary type Permit, types defining Permit as the frozen type and nothing else, a domain with the four frozen fields and no other, a message with the eight fields and no other, every value a value of its declared type - and only then its own digest is computed, from its own domain and message as given, and compared with its stated digest and with this domain. A record that fails the structure is unusable, whatever a repaired version of it would have been. A bare message keeps the shorthand, by agreement. Test L46, extended with the four records and six more |

The rest of the library and the record are unchanged. No contract, no compiled interface and
no build changes.

### 19.3 Wording settled with the review

- The production module is a precondition only where a round uses its profile (`ledger-v2.md`
  16; A87). R3's basic access follows A35 and A39; the first production increment runs beside
  R2b and R3 (A70, Q23).
- The record's members added in 0.1.8 are named in 18.2.
- The mutation records are described as 39 inherited, 42 rerun on the final copy and M29 three
  times (18.3), and the review records of 0.1.8 name the rehearsal record that was delivered,
  `local-run-20261125T173705Z.json`.
- The runner writes no cause for a process that ended without a test summary unless the output
  names one; the exit status is recorded and the cause is left undiagnosed.
- P71: the authorization evidence has states of its own and is neither a finding nor undecided;
  an authorization that contradicts the receipt - a permit the ledger would have refused, a
  signature that is not the account's, a call whose input is not the receipt's - is a finding.

### 19.4 What was verified

| What | Result |
| --- | --- |
| The tests | 155 pass, none fails: the 154 of release 0.1.8, of which L44 and L46 carry more cases, and one new one, L47 |
| The rows L1 to L47 | every row has a passing test that carries its id |
| The advisor's probes | run on the 0.1.8 tree: `profile-replacement.test.js` 0 of 3, `full-typed-record.js` four records accepted. Run on this release: 3 of 3; the four records unusable with the fault named, the control still `permit-supplied`; `deploy-start.js` as before |
| The contracts, the builds and the compiled interfaces | byte for byte those of `39f8a9a` |
| A clean copy | `npm ci`, `npm test`, `npm run export-abi`: 155 tests pass and the builds are rewritten byte for byte as committed |
| The rehearsal | 41 of 41 checks, with release 0.1.9 from a clean copy; its record is under `evidence/` |
| The changes that should break the tests | 7 new ones on the two corrections, all killed; 8 earlier ones that touch the audit's history and record reading rerun on the final clean copy, all killed: 15 runs in that release (corrected in 22.4). The rest as recorded for 0.1.8, M29 included, not rerun (A87) |

### 19.5 What comes next

With Q33 ruled, the next delivery is the deployment of v2: the copies of `AuditV1` and of the
seed source inside the v2 boundary with their builds and the known-bugs record, the deployment
tooling, and the manifest with `supersedes` and the guards' code hashes; then the commands of
the v2 client on it, work and confirmation through a delegate, and the run record. The
isolated check of Q32 is a task of its own that holds nothing up. The production module and
the two discussion drafts continue beside them.

## 20. The deployment of ledger v2, as local development

### 20.1 What this revision is

Release 0.1.9 was uploaded on 2026-11-26 as one commit,
`3cd586ab8669c0bbb15ae90e1612c333c79a6bc6`; the executor compared `main` with its own copy file
by file and found them equal. A87 let the deployment tooling and the manifest of v2 proceed as
local development, on the basis of Q33/P70. This revision is that development and nothing
beyond it: nothing is deployed on a public chain, no participant key is read and no operational
permit is signed. It changes no contract of the ledger, no compiled interface and none of the
four v2 builds of release 0.1.9.

### 20.2 What was built

| Part | What it is | Rows |
| --- | --- | --- |
| v2's own copies of `AuditV1`, `L1BlockSeedSource` and `PrevBlockSeedSource` | `contracts/v2/functions/` and `contracts/v2/seed/`, compiled by the v2 compiler, with their builds in `build/v2/` and in its build record. A test holds each copy to the kernel's text apart from the compiler pragma, the imports, the ledger's type and a note that says it is a copy; holds its interface to the kernel build's; and holds the answers of copy and kernel to be the same on one ledger at one block. The tests' v2 fixture uses the copies | a test without a row |
| The deployment | `scripts/deploy-v2.js` with `scripts/lib/deploy2.js`: configuration `finchain-pouw.deploy-config/2`, the plan and its text, the sequence, the read-back, the record `finchain-pouw.deployment-record/2`. The manifest and the record are created and never replace a file (P68) | L48, L50 |
| The manifest and its check | `client/lib/manifest2.js`: the manifest of schema `finchain-pouw.deployment/2` (`ledger-v2.md` 1) and the check of a deployment against it at one block. The audit of `ledger-v2.md` 13.1 connects from the same manifest | L48, L49 |
| The probe of contract accounts | `scripts/cell-probe.js` with `scripts/lib/cellprobe.js`: read-only, at one block, by `eth_call` with a state override (`ledger-v2.md` 11.7) | L51 |
| The rehearsal | `npm run local-run` has a third part: a v2 deployment made by the command, superseding the rehearsal's first deployment, and checked from the outside at the finalized block; five more checks | - |
| The reading of full signing records | three residual cases closed (20.3) | L46 |

### 20.3 The three residual cases of V018-02

Each was reproduced on the tree of 0.1.9 before the correction, by a probe of the reading of
given permits with a record of the signing script, edited.

| Case | On 0.1.9 | Now |
| --- | --- | --- |
| A record that carries a mark of a full record but not its typed data: `schema` and a top-level `domain` without a message; a signing record without `typedData`; a domain of another chain beside bare fields | read through the bare path, and accepted in this domain | a full record is anything that carries a mark of one - `schema`, `kind`, `typedData`, or a top-level `domain`, `types` or `primaryType` - and is never read as a bare message: without its typed data it is unusable |
| A full record without `primaryType`, or without the `EIP712Domain` type | accepted, the missing part supplied | unusable: all four parts of its typed data are the record's own |
| The fields of a type with their members in another order | unusable, the types being compared as text | read: a field is a name and a type, compared in the frozen order; a field with a third member is unusable |

### 20.4 Findings, and this repository's choices

1. **The copies have the kernel's names.** The test framework refuses a contract name that two
   sources declare. The copies keep the names A87 asks to keep unchanged and by which the
   manifest names a deployment's builds; the kernel's tests now name the kernel's contracts by
   path, and the tests' v2 fixture names the copies so.
2. **The tenders' log needs a start the manifest states.** The audit reads the history of a
   tender from `tenderDeployBlock`. The kernel's deployment fell back to block 0 where the
   configuration said nothing; for v2 the configuration has to state the block.
3. **`eth_estimateGas` with a state override cannot be relied on.** The development network
   refuses it, and endpoints differ. A state override in `eth_call` is the common form; a meter
   of 51 bytes, assembled by the probe from a listing that a test holds, measures the call from
   inside it, and a test holds the meter to a transaction's own figure.
4. **The deployed cells cannot be read from here.** The executor's workspace has no route to
   Finchain Sepolia. The probe is a command for the owner to run, read-only and with no key.

| Id | Proposal | Why | Status |
| --- | --- | --- | --- |
| P77 | The manifest of a v2 deployment, schema `finchain-pouw.deployment/2`, and its configuration, schema `finchain-pouw.deploy-config/2`, as `ledger-v2.md` 1 describes them: the four log starts named; the guards by account, each with its binding version, its first epoch and its code hash as the policy recorded them; `supersedes` with the name, chain and ledger of the superseded deployment and the SHA-256 of its manifest file; the ERC-8414 contract's deploy block required; the profiles of a new deployment from epoch 0; a guard named as the cell guard or by address, and only for an account with code | Finding 2. The manifest is what the check of a deployment and the audit read, and each member is one that a check needs | Proposed. Advisor recommendation recorded (2026-11-26): adopt the direction, with the checks of 22.2; the adoption of the format and the acceptance of its implementation recorded apart. Owner adoption pending |
| P78 | The probe measures by `eth_call` with a state override: the guard's committed build and a meter placed at two unused addresses for one call, and refused where there is code; the meter's figure includes the access of the callee, as the ledger's own call does | Finding 3. Nothing is deployed for a measurement, and the build measured is the one a deployment uses | Proposed. Advisor recommendation recorded (2026-11-26): adopt the method, with the corrections of 22.2 before it is used for evidence. Owner adoption pending |
| P79 | v2's copies keep the kernel's contract names; the kernel's tests name the kernel's contracts by path, and the tests' v2 fixture uses the copies | Finding 1 | Proposed. Advisor recommendation recorded (2026-11-26): adopt, keeping fully qualified source paths and build/v2 apart. Owner adoption pending |

### 20.5 What was verified

| What | Result |
| --- | --- |
| The tests | 162 pass, none fails: the 155 of release 0.1.9, of which L46 carries more cases, and seven new ones |
| The rows L1 to L51 | every row has a passing test that carries its id |
| The three residual cases | on the tree of 0.1.9 as the second column of 20.3 says; on this release as the third |
| The contracts, the four v2 builds of 0.1.9, the kernel's six builds and the compiled interfaces | byte for byte those of `3cd586a` |
| The compiler's list of known bugs | read again on 2026-11-26: both files with the hashes of the reading of 2026-11-25 |
| A clean copy | `npm ci`, `npm test`, `npm run export-abi`: 162 tests pass and the builds are rewritten byte for byte as committed |
| The rehearsal | 46 of 46 checks, with release 0.1.10 from a clean copy; its record is under `evidence/` |
| The changes that should break the tests | 27 new ones, all killed; M82 reworded for the new comparison of types and rerun with the six others on the reading of full records, all killed; the rest as recorded, not rerun |

### 20.6 What comes next

The client for a v2 deployment: `status`, `verify` and `audit` as commands on its manifest, work
and confirmation through a delegate, and the run record with its label. Then the operation
package of round R2b: its configuration, the deployment on Finchain Sepolia superseding the
deployment of round R2a, the one signature, and the round. Before that package, the probe is run
against the cells of OG and cell-b, read-only; it was, the same day (20.7). The production
module and the two discussion drafts continue beside them, and the isolated check of Q32 is a
task of its own.

### 20.7 The probe of the deployed cells (design revision v0.1.18)

Release 0.1.10 was uploaded on 2026-11-26 as one commit,
`813d1725b0e1afa5eeedad305c7e1fcc2bbec0b4`; the executor compared `main` with its own copy file
by file and found them equal, and on a clone of it 162 tests pass and the builds are rewritten
byte for byte. The same evening the owner ran `scripts/cell-probe.js` from that commit on the
host of cell-b, read-only and with no key, against the two cells of
`deployments/finchain-sepolia.identities.json`, at the finalized block 645150 of Finchain
Sepolia. Its record is `evidence/cell-probe-20261126T152040Z.json`, reconstructed by the
executor from the `cat` output the owner supplied, and held by the executor against the
committed guard build, the meter and the configuration. Its byte identity with the file on the
host has not been confirmed by a digest computed there (22.3).

| What | OG | cell-b |
| --- | --- | --- |
| The account's views | revision 3; one binding presented for one clause; the registry's verdict satisfied; the anchor active in its AID registry | the same |
| What the guard answers | allows `submitG0` and `confirmTender`, as the views say | the same |
| Gas of the guard, of 500,000 | 157,764 and 157,784 | the same |
| Gas of the signature check, of 200,000 | 10,919; a signature that is not the owner's refused | the same |

What it shows, in the recorded calls: the injected guard allowed both delegated operations for
both cells, with a largest caller-side figure of 157,784 gas against the 500,000 the call was
given; the account refused the probe's foreign signature with a caller-side figure of 10,919
against 200,000. The cap-to-figure ratios are about 3.17 and 18.32; they are not the callee's
exact gas to spare, because a caller-side figure includes the call's own cost. What it does not
show: the figure for the owner's own valid signature, a figure for any later state of a cell, the
whole of a ledger transaction, or anything about a v2 deployment, of which none exists on a
public chain. The endpoint supplied the finalized header of block 645150; release 0.1.10 did not
ask for its hash again at the end. The record names its environment "unspecified", because the
configuration it read named none; it is of the public test network, and it is kept as it was
made. It is an initial observation: the probe's own corrections and its run in the preflight of
round R2b are still due (22.3).

## 21. The client for a v2 deployment

### 21.1 What this revision is

Revision v0.1.18 was uploaded on 2026-11-26 as one commit,
`b70cf55d3d2f419b3664b2bb6efd5601cb7c17f9`; the executor compared `main` with its own copy file
by file and found them equal. This revision is the client for a v2 deployment that A86 names
and that `ledger-v2.md` 16 listed as needed before round R2b: the commands on a v2 manifest,
work and confirmation through a delegate, and the run record. It changes no contract, no
compiled interface and no build. The probe's configuration names its environment from now on
(20.7).

### 21.2 What was built

| Part | What it is | Rows |
| --- | --- | --- |
| The commands on a v2 manifest | `client/pouw.js` tells a kernel's manifest from a v2 manifest by its schema. On v2: `status` with an address's guard binding and minimum nonce; `verify`, with a record of schema `finchain-pouw.ledger-v2.deployment-check/1`; `audit`, the audit of `ledger-v2.md` 13.1 as a command, with `--permits`; `seal` | L54 |
| Work and confirmation | `client/lib/client2.js`: `work` and `bridge` for the key itself, or with `--permit` as the delegate under the participant's permit, the record of `scripts/sign-permit.js` | L52, L53 |
| Refusals before sending | the delegate and the scope held; the ledger's `checkPermit` and the entry itself called without a transaction; the owner of a tender looked at; what is recorded found by its contribution id | L52, L53 |
| Exit statuses | 0 ok, 2 differs, 5 agrees and not complete, for the audit and for the audit job; the job submits nothing on 2 or 5 (P71) | L52, L54 |
| The run record | schema `finchain-pouw.ledger-v2.run/1`, labelled `delegated-by-owner-permit` or `direct-by-key`, with participant, sender and origin apart (A74, condition 7) | L52, L53 |
| Created outputs | every `--out` on a v2 manifest is a new file, refused before anything is read when its path exists (P68) | L54 |
| The rehearsal | its third part now works the v2 deployment with these commands: permits signed by the signing script, the cell's audit job and a tender confirmation through a delegate, a wallet for itself, the audit and the check; nine more checks | - |

### 21.3 Findings, and this repository's choices

1. **A permit can be read in two ways, and only one of them is a signed statement.** The audit
   reads a bare message by agreement, because a deployment may publish permits that way. A
   transaction carries a signature over typed data; the client sends only the record the
   signing script wrote, so that what is sent is what the key signed, field for field.
2. **The ledger can be asked before it is told.** `checkPermit` is a view that makes every
   check of the entry, and the entry itself can be called without a transaction. Asking both
   first means a refused permit costs nothing and opens no epoch.
3. **"Agrees" and "complete" are two answers.** A command that turned both into one exit status
   would report an audit that could not read some receipts as either right or wrong.
4. **The run record cannot know who decided to do the work.** It knows the run that sent the
   transaction and the authority the sending key had. A74 asks that the record say so.

| Id | Proposal | Why | Status |
| --- | --- | --- | --- |
| P80 | The run record of the v2 client, schema `finchain-pouw.ledger-v2.run/1`, with two labels: `delegated-by-owner-permit` when the key sent under a permit, `direct-by-key` when it sent for itself; participant, sender and origin apart; the permit by digest, fields, signer and the SHA-256 of its file; and a reading that the record says nothing about which program decided to do the work | Finding 4; A74, condition 7 | Proposed. Advisor recommendation recorded (2026-11-27): adopt the separation of participant, sender and origin and the record of the route, after the record's meaning is corrected for a receipt recorded before the run, for the declared signer and for the transactions sent; the label not to stand for an owner-only guarantee. Release 0.2.1 makes that correction, with schema `finchain-pouw.ledger-v2.run/2` (22.9). Owner adoption pending |
| P81 | Exit status 5 for an audit, or an audit job, that agrees and is not complete; the job submits nothing on it | Finding 3; P71 | Proposed. Advisor recommendation recorded (2026-11-27): adopt 0, 2 and 5, with 5 meaning that the re-decision of the work agrees and is not complete, not that all evidence of authorization is complete (P71). Owner adoption pending |
| P82 | The client sends a permit only as the signed record of `scripts/sign-permit.js`, read by the audit's rules, after the ledger's `checkPermit` and the entry called without a transaction; `--account` is the kernel's, and on ledger v2 an account takes part through a delegate or by its own key | Findings 1 and 2 | Proposed. Advisor recommendation recorded (2026-11-27): adopt the format of the full signed record and the delegate route of the reference client, once the shared reader and the checks before sending are corrected (22.2, 22.9); the format does not show which program made a file, and that the reference client does not take `--account` on ledger v2 is a limit of the client, not of the account's own `execute`. Owner adoption pending |
| P83 | The run record names how a receipt was entered by the evidence alone: `delegated-by-owner-permit` when its authorization is a permit's digest; for a direct entry, `direct-by-key` when the transaction's origin is the participant, `direct-by-account` when another key sent the transaction in which the participant's account called the entry itself, and `direct-route-unknown` when the origin cannot be read | The advisor's review of 2026-11-28, V0111-02 | Proposed (23.2). Advisor recommendation recorded (2026-11-28, review of 0.2.2): adopt the direction; the fault of V0111-02 is closed (24.5); and (2026-11-28, review of 0.2.3): adopt the direction and the implementation as corrected (25.6). Adopted by the owner on 2026-11-29 (A89) |
| P84 | A signed permit is checked read-only before the first work under it, with `pouw check-permit`: at one block, as the ledger checks it when its delegate sends, recorded as `finchain-pouw.ledger-v2.permit-check/2` (schema 1 up to release 0.2.2); the check of the valid permit is recorded apart from the probe's measurement of a foreign signature | The advisor's review of 2026-11-28 | Proposed (23.3, 24.2). Advisor recommendation recorded (2026-11-28, review of 0.2.2): adopt the direction; accept its implementation once V022-01 is corrected (24.5); and (2026-11-28, review of 0.2.3): adopt the direction and the implementation as corrected (25.6). Adopted by the owner on 2026-11-29 (A89) |

### 21.4 What was verified

| What | Result |
| --- | --- |
| The tests | 165 pass, none fails: the 162 of release 0.1.10 and three new ones, L52 to L54 |
| The rows L1 to L54 | every row has a passing test that carries its id |
| The contracts, the builds and the compiled interfaces | byte for byte those of `b70cf55` |
| A clean copy | `npm ci`, `npm test`, `npm run export-abi`: 165 tests pass and the builds are rewritten byte for byte as committed |
| The rehearsal | 55 of 55 checks, with release 0.1.11 from a clean copy; its record is under `evidence/` |
| The changes that should break the tests | 14 new ones on the client, all killed; M64, on the record module that this release also touched, rerun and killed; the rest as recorded, not rerun |

### 21.5 What comes next

The operation package of round R2b: its configuration, the deployment on Finchain Sepolia
superseding the deployment of round R2a, the permits of the two cells as readable typed data
with their digests for review before any key signs, the delegate keys, the runbook, and the
round. The production module and the two discussion drafts continue beside it, and the isolated
check of Q32 is a task of its own.

## 22. The reviews of 0.1.10, 0.1.11 and the probe's record, and the corrections (release 0.2.1)

### 22.1 What this revision is

Release 0.1.11 was uploaded on 2026-11-27 as one commit,
`d3671198fd68c39a7f7ae6e8096109122752acd0`; the executor compared `main` with its own copy file
by file and found them equal, and on a clone of it 165 tests pass and the builds are rewritten
byte for byte. The advisor's reviews reached the executor after it, in two packages: first the
review of release 0.1.10, with five groups of faults and the probes that show them, and the
review of the commit that added the probe's record, with an independent reading of the six
calls that record holds; then the review of release 0.1.11, which found its delivery, its tests,
its builds and its rehearsal as recorded - 165 tests, the builds rewritten, 55 of 55 checks -
and three further groups of faults in the client, with the earlier review kept byte for byte in
the same package. This revision is the correction of all eight groups, made against release
0.1.11. The owner relayed the reviews and asked for them to be taken in; that is not an
adoption of the advisor's recommendations on P77 to P82, which are recorded as such (22.5).

### 22.2 The five groups of the review of 0.1.10, each reproduced and corrected

The advisor's probes were run on release 0.1.11 before anything was changed and found what the
review says; run on this release, each finds its fault corrected (the probe of the replaced
block now ends in the error the correction raises).

| Group | On 0.1.11 | Correction | Rows |
| --- | --- | --- | --- |
| V0110-01. The reading of full signing records | 9 of 16 records sorted as expected: a full record whose `typedData` is null, false, zero or empty was read through the bare message beside it, and a type given in JavaScript as an array with an empty slot passed. The client's reader of a permit to send shares the reader, and a record with null typed data was sent | the record's form decides the branch, and nothing inside it; a type's fields are read by the index of the frozen type, so an empty slot is no field. 16 of 16, and the four records refused by the client's reader | L46, L57 |
| V0110-02. The checks of a deployment's configuration | a G0 profile with no jobs, the two built-in profiles in each other's pools, and a later parameter version out of range all passed the plan; transactions were sent before the contract or the encoder refused | every parameter version and profile is held, before any transaction, to the types, widths and rules the policy takes and to what the built-in modules can do: `g0.ref` of pool g0 with one job, `g1.tender` of pool g1 with none, both unclassified and counting no task unit; booleans are true or false, never strings; unknown fields are refused; every version and profile is encoded once before sending | L50 |
| V0110-03. The journal of a deployment | a link to nothing at the manifest's path passed the check, seven transactions were sent, and the records were lost when the file could not be made; a transfer whose answer was lost was left out of the partial record, and the command said to deploy again | the output's names are looked at without following links; a journal is created before anything is sent and holds every transaction the moment it is taken - its hash, sender and nonce - and its outcome after it, confirmed, failed or unknown, and in the end the manifest and the record; a transaction of unknown outcome is named with the advice to look it up by its hash, and no advice to deploy again is given | L55 |
| V0110-04. The check of a manifest | a deployment transaction that does not exist, log starts past the chain's head, two blocks of the tender contract that disagree, and a guard binding left out of the manifest all passed | each contract is held to the transaction that created it, in the block the manifest names, in the chain; a log may start at or before its contract's block, never after it or after the block of the check; the two blocks of the tender contract must agree; every account the policy bound a guard to must be in the manifest; the superseded manifest's SHA-256 is reported as a commitment | L49 |
| V0110-05. The probe | the block's hash was not asked for again, an account whose `aid()` failed was read as naming no registry, and a call that succeeded with its bound was reported over it because the caller's figure includes the call's own cost | the block is taken once and its hash asked for again at the end, and nothing is reported when it changed; an unreadable `aid()` is a refusal, with its reason; each call reports the caller's gas, whether it succeeded with the bound it was given, whether its answer has the form the ledger reads, and why it failed, apart. The record's schema is `finchain-pouw.cell-probe/2` | L51 |

### 22.3 The probe's record, and what is known of it

| What | State |
| --- | --- |
| An initial reading of the two deployed cells, OG and cell-b, from release 0.1.10 | made on 2026-11-26 from the host of cell-b; `evidence/cell-probe-20261126T152040Z.json`, kept as it was made |
| The six calls of that record, read again | by the advisor on the same public endpoint at the same historical block 645150, with the record's public signature: the same gas, answers and answer lengths, and the same block hash before and after. This is the advisor's evidence, an independent reading of one endpoint and not a second node, and it does not show that release 0.1.10 asked for the hash again; it did not |
| The record's byte identity with the file on the host | not confirmed when this revision was written: the record was reconstructed from the `cat` output the owner supplied, and a reconstruction that serializes back to itself shows a stable form, not the host file. Confirmed on 2026-11-27 by a digest computed on the host (23.5) |
| The probe's corrections | made in this release (22.2) |
| The corrected probe's run against the cells | due in the preflight of round R2b, from a fixed reviewed commit, with its full record and the record's SHA-256 |

What the record covers is the injected guard for both operations and the refusal of one
well-formed foreign signature, at that block: not the owner's own valid signature, not a whole
delegated transaction, not a later state of a cell. No participant key was read, no operational
permit was signed and no transaction was sent; the probe signed one throwaway digest with a key
made for it. The identities file names its environment, `public-testnet`, from release 0.1.11;
the record's own `unspecified` is kept.

### 22.4 Wording settled with the reviews

- The figures of the probe are stated as measured value against cap - 157,784 of 500,000 and
  10,919 of 200,000 - and the ratios 3.17 and 18.32 as cap to figure, not as gas to spare in a
  whole delegated transaction.
- "Nothing signed" is narrowed, where the probe is concerned, to: no participant key read, no
  operational permit signed, no transaction sent to a public chain.
- 19.4 named 17 reruns for release 0.1.9; the runs of that release were 7 new changes and 8
  earlier ones rerun, 15 in all. The text is corrected; nothing was rerun for it.
- The requirement that a full record name its primary type and the EIP712Domain type is this
  project's format of a signing record, not a rule for every EIP-712 tool, and the format does
  not show which program made a file.
- "Whatever the ledger or the adapter would refuse is refused before anything is sent" (21) is
  narrowed to what is known when the check is made: the chain can change after it, and the
  opening of an epoch is a transaction of its own (22.9).
- `supersedes` names the deployment that later work chooses; it migrates nothing and changes
  nothing of round R2a or its acceptance.

### 22.5 The advisor's recommendations, recorded

Advisor recommendation recorded; owner adoption pending, for each:

| Id | The advisor's recommendation |
| --- | --- |
| P77 | (2026-11-26) Adopt the direction of the configuration and the manifest, with the checks of 22.2; record the adoption of the format and the acceptance of its implementation apart |
| P78 | (2026-11-26) Adopt the method of the state override and the meter, with the probe's corrections, before it is used for evidence; keep the limit of the foreign-signature path |
| P79 | (2026-11-26) Adopt the copies under the kernel's names, keeping fully qualified source paths and the builds of build/v2 apart |
| P80 | (2026-11-27) Adopt the separation of participant, sender and origin and the record of the route, after the record's meaning is corrected for a receipt recorded before the run, for the declared signer and for the transactions sent (22.9); the label does not bring back an owner-only guarantee |
| P81 | (2026-11-27) Adopt the exit statuses 0, 2 and 5; 5 means that the re-decision of the work agrees and is not complete, not that all evidence of authorization is complete (P71) |
| P82 | (2026-11-27) Adopt the format of the full signed record and the delegate route of the reference client, once the shared reader and the checks before sending are corrected; that the client does not take `--account` on ledger v2 is a limit of the client, not of the account's own `execute` |

### 22.6 The numbering (A88)

The owner set the numbering of the packages on 2026-11-27: from 0.2.1 on, and the last number
not past 10. This revision and this release are 0.2.1; the earlier revisions and releases keep
their numbers.

### 22.7 What was verified

| What | Result |
| --- | --- |
| The tests | 170 pass, none fails: the 165 of release 0.1.11, of which L46, L49, L50, L51, L52 and L54 carry more or changed cases, and five new ones - a second test of L51, L55, L56, L57 and L58 |
| The rows L1 to L58 | every row has a passing test that carries its id |
| The advisor's probes of 0.1.10 | run on release 0.1.11: as the review says. Run on this release: 16 of 16 records; the three configurations refused before any transaction; the lost transfer in the partial record; the link at the manifest's path refused with no transaction; the four manifest cases found; the probe's replaced block refused |
| The advisor's probes of 0.1.11 | run on release 0.1.11: as the review says. On this release the scenarios replayed: the paused policy, the retired profile, g0.ref of pool G1 and g0.ref naming another function refused with no transaction and the epoch not opened; the four full records with false typed data refused by the reader; the receipt found before the run recorded with its own route, sender and origin, and the given permit apart; the self-contradicting signer refused; an output in a directory that does not exist refused with nothing sent (L58). The advisor's scripts themselves stop where they expect the faults |
| The contracts, the builds and the compiled interfaces | byte for byte those of `d367119` |
| A clean copy | `npm ci`, `npm test`, `npm run export-abi`: 170 tests pass and the builds are rewritten byte for byte as committed |
| The rehearsal | 57 of 57 checks, with release 0.2.1 from a clean copy; its record is under `evidence/` |
| The changes that should break the tests | 34 new: 17 on the tools, all killed, and 17 on the client, of which 16 killed and one, M154, not noticed by any test - it reports the computed contribution id in place of the receipt's, which no state the client reaches tells apart once the function's identity is held (`ledger-v2.md` 14). Rerun on the corrected code: 30 earlier ones on the tools, 7 of them reworded where the code moved, and 13 on the client, 2 of them reworded, all killed. M99 and M128 retired, their rules now held by M141 and M161 |

### 22.8 What comes next

The operation package of round R2b, prepared beside this release: its configuration, the roles,
the runbook with its order, acceptance table and recovery, the read-only preflight with the
corrected probe, and the permits of the two cells as unsigned templates. The deployment on
Finchain Sepolia superseding the deployment of round R2a, and the signatures on the hosts, use
the corrected tooling after its review; the package can be split into the deployment and,
after it, the final permits and the run. The typed data and the digest that a key is to sign
are made only from the deployment as verified - its chain, ledger, delegate, guard and binding
version, epochs and nonce - and never from a placeholder. The production batch continues as a
package of its own.

### 22.9 The three groups of the review of 0.1.11, each reproduced and corrected

| Group | On 0.1.11 | Correction | Rows |
| --- | --- | --- | --- |
| V0111-01. What the audit job checks before it sends, and the function it does | with a paused policy, a retired g0.ref profile, or g0.ref in pool G1, the job sent the opening of the epoch and then reported the refusal with "nothing was sent"; with g0.ref naming another function legally, it sent the work, which was rejected, returned a contribution id the receipt does not have, and on a second run did not find it | before any transaction: a profile in force whose function is AuditV1 bound to this ledger, by function id, ledger, code against the build and the manifest's AuditV1; the entry asked without a transaction with an output that decides only the verdict, since the real output needs the seed, which finds a paused policy, another pool or no job with the ledger's own reason; the opening is a transaction in the run's record, and a refusal after it says what was sent; the receipt is held to the contribution id and the fields the client computed, and the run reports the receipt's own. A check is of its moment | L56 |
| V0111-02. The run record of a receipt found, and the signer | a run that found a receipt recorded directly, given a revoked permit it never used, was recorded as `delegated-by-owner-permit`, with the delegate as sender and the permit as if the ledger had checked it; the record's `signer` field, which the signature does not bind, was copied as the signer | what the run was given is kept apart from the receipt: the label, the sender, the permit and the origin are the receipt's, the transaction and origin of a receipt found are read back from the ledger's log or written as unknown, and finding it needs no permit in force; the signer field is the declared signer, the key whose ECDSA signature the record holds is recovered from it, and a record where the two differ is refused. Schema `finchain-pouw.ledger-v2.run/2` | L57 |
| V0111-03. The output of a run | an output in a directory that does not exist was found only after the work was sent and recorded: the command failed with nothing printed and nothing written, and a second run found the receipt with no transaction or origin | the place of `--out` is taken by creating the file before anything is read or sent; while the run goes on the file holds the journal of its transactions, each written when the endpoint takes it and again with its outcome, and shown on the standard error; the record takes its place at the end, and a run that stops after sending leaves the journal | L58 |

No contract of the ledger, compiled interface or build changes. Under `contracts/v2/testing`,
which only the tests deploy, the cell stand-in can be made to fail when its registry is asked
for, and `GasBurner` is added, a function that uses all the gas it is given and still answers.

## 23. The open points of 0.2.1, the check of a permit, and the package of R2b (release 0.2.2)

### 23.1 What this revision is

Release 0.2.1 was uploaded on 2026-11-27 as commit `61dc4f027fc3f4b6a61a4bc509a988b8882cdf63`; the
executor compared `main` with its own copy file by file and found them equal. The advisor's
review of 2026-11-28, relayed by the owner, found the five groups of the review of 0.1.10 closed
except three points, still open in the code of 0.2.1, and asked that they be closed in the release
that carries the operation package of round R2b, with that package itself: a configuration, the
roles, the transactions and fees, the read-only preflight, the runbook with its stop conditions
and recovery, the acceptance table, the permit templates and the independent recomputation. This
revision is both. The owner relayed the review and said to take in what is useful and continue;
that is not an adoption of its recommendations, and none is recorded as adopted.

### 23.2 The three points, each reproduced on 0.2.1 and corrected

The tests of rows L59 to L61 were run against the code of release 0.2.1 (with the cell stand-in's
`execute`, which only the tests use) before anything else was changed, and each failed where the
point is: the tenders' log start moved later with its twin field passed the check; with the
journal's second write failing, the command reported the disk error and not the transaction it had
sent; a cell's own entry was labelled `direct-by-key`. On this release all three pass.

| Point | On 0.2.1 | Correction | Row |
| --- | --- | --- | --- |
| V0110-03. A journal that cannot be written | the error handling wrote to the same journal again and failed before it listed what had been sent | every event of the journal is shown on the standard error first, in a line of its own; a write that fails stops the run - nothing more is sent - and the file is not written to again; the stopped run lists every transaction taken with its hash, sender, nonce and outcome, says to look up each of unknown outcome before anything is sent again, and keeps its record in a file of its own; a deployment that is complete when the journal fails still writes its manifest and record, or prints them | L59 |
| V0110-04. The tenders' log start | the two fields that name it were held to each other, which shows only that the manifest is consistent | the start is held to the chain: it holds the ERC-8414 contract's whole history when it is block 0, when the contract had no code at the block before it, or - where that state is not served - when the named creation transaction made that contract at or after it; otherwise it is reported as not verified, and the deployment refuses a configuration it cannot hold so. The configuration may name the creation transaction (`taskToken8414.deployTx`), which the manifest then records | L60 |
| V0111-02. The route of a direct entry | a receipt with no permit was labelled `direct-by-key` | the label is told by the evidence: the participant's key when the origin is the participant, the participant's account when another key sent the transaction in which the account called the entry itself, and not known when the origin cannot be read (P83) | L61 |

### 23.3 The read-only check of a permit

`pouw check-permit` checks a signed permit at one block as the ledger checks it when its delegate
sends - the caller, the scope, the epochs, the nonce and the revocation, the account's signature by
ERC-1271, the guard - each under the ledger's own gas bound, and asks for the block's hash again at
the end. It reads no key and sends nothing; its record is `finchain-pouw.ledger-v2.permit-check/1`.
Before the genesis the ledger takes no permit and the check says so. It is the check of the valid
permit's path, which the probe's measurement of a foreign signature does not stand for (P84).

### 23.4 The operation package of round R2b

`docs/r2b-operation.md` and `deployments/finchain-sepolia-r2b.config.json`: Finchain Sepolia, chain
id 85422; the OG and cell-b as Cell Accounts, both declared under operator 1, the owner's; a
delegate key of each; the cell guard bound to both; the tenders' log from the ERC-8414 contract's
creation block, held to its creation transaction; round R2a superseded and left as it is; 17
deployment transactions, the gas of each step and the funds; the read-only preflight with the
corrected probe; the permits generated only from the verified deployment, reviewed unsigned, signed
once on each cell's host, and checked read-only after the genesis; two epochs of work through the
delegates; the expected figures; the acceptance table; the recovery from each kind of failure; and
the hosted runner's recomputation. Row L62 works the same configuration with stand-ins for the
cells and the tender and holds the expected figures of the package: in each epoch each cell's
audit job is 10 GMU in G0 and takes 25 of G0's 100 points, the cap per address binding; the
confirmation of tender 5, delivered before the deployment, is measured and earns nothing. The
package records the advisor's distinction: the round shows the accounts' identity and the route of
authorization, not that agent software decided or started the work.

Where the OG's signer key is kept - on the host of the OG's node - is written as the package's
understanding, to be confirmed by the owner in its review. The owner listed the directory on
2026-11-28; the path that signs is taken from the node's configuration before it signs (24.4).

### 23.5 The probe's record, confirmed

On 2026-11-27 at 01:41 (UTC+8) the owner computed on the host of cell-b the SHA-256, the size and
the hash of the parsed content of `~/cell-probe-20261126.json`: `906421e9...dfd70`, 3915 bytes and
`9f692f35...ee0c`, equal to those of `evidence/cell-probe-20261126T152040Z.json`. The committed
record is the host's file, byte for byte. The probe was not run again.

### 23.6 What was verified

| What | Result |
| --- | --- |
| The tests | 174 pass, none fails: the 170 of release 0.2.1 and four new ones, L59 to L62 |
| The rows L1 to L62 | every row has a passing test that carries its id |
| The three points on 0.2.1 | the tests of L59 to L61 fail on the code of 0.2.1, each where its point is |
| The contracts of the ledger, the builds and the compiled interfaces | byte for byte those of `61dc4f0` |
| A clean copy | `npm ci`, `npm test`, `npm run export-abi`: 174 tests pass and the builds are rewritten byte for byte as committed; the builds and the compiled interfaces equal those of `61dc4f0` |
| The rehearsal | 58 of 58 checks from a clean copy, with the new check of `pouw check-permit`; its record is `evidence/local-run-20261127T183716Z.json` |
| The changes that should break the tests | 14 new ones, all killed - 13 by the tests and one, the exit status of `check-permit`, by the rehearsal. Four of them first survived: three, M166, M168 and M176, until the tests were made to find them (the journal tried again, the stopped run's own list, the permit check's block replaced); and M178, the exit status of `check-permit`, which the rehearsal finds (corrected in 0.2.3, 24.3). The 55 earlier changes of the files this release touches rerun: one reworded where its line moved, one killed once the test held the refusal's exact words, all killed |

### 23.7 What comes next

The review of this package. Then, as the package sets out, one step at a time: the keys and the
steward's gas, the preflight, the deployment on Finchain Sepolia and its verification, the two
permits generated from it and reviewed, signed on the cells' hosts, checked read-only, and the two
epochs of the round with the audits and the hosted runner's recomputation.

## 24. The review of 0.2.2, the check of a permit, and the conditions of round R2b (release 0.2.3)

### 24.1 What this revision is

Release 0.2.2 was uploaded on 2026-11-28 as commit `23c1903b974b4b5e56faa21ad4804897c7ac061e`; the
executor compared `main` with its own copy file by file and found them equal, and the advisor
found the same. The advisor's review of 2026-11-28, relayed by the owner, ran the 174 tests and
the rehearsal on its own (58 of 58) and found the builds rewritten byte for byte; it found the
three points of 23.2 closed and the operation package of round R2b coherent, and asked for one
bounded correction before the package is executed: V022-01, the read-only check of a permit,
which reported more than it had established; and V022-02, the conditions under which the
package's steps are taken, with two corrections of wording. This revision is that correction. The
owner relayed the review; that is not an adoption, and none of its recommendations is recorded as
adopted (24.5).

### 24.2 V022-01: the check of a permit, each point reproduced on 0.2.2 and corrected

The tests of rows L63 to L65 read the check through ethers' own JSON-RPC provider, whose requests
reach the development network through a function that lets them through, fails them as an
endpoint would, or replaces the block in between. Run against the code of 0.2.2 before anything
was changed, each failed where its point is: the estimate went out as `eth_estimateGas` with one
parameter and no block; a read of the ledger's check that the endpoint could not serve came back as
a refusal, and an epoch it could not serve as accepted with no epoch; a block replaced during the
read of the epoch was reported with its old hash and `hashRechecked`. The advisor's own probe was
not run here: the executor's environment refused to run a script from the review's archive, and
the points were reproduced by these tests instead.

| Point | On 0.2.2 | Correction | Row |
| --- | --- | --- | --- |
| A. The block of the gas estimate | `estimateGas` given a `blockTag` that ethers does not send: the estimate was of the endpoint's latest state, reported as of the block read | asked with `eth_estimateGas` and the block's number as its own parameter, before the hash is asked for again; an endpoint that gives none at that block leaves it null, with the reason in `gasEstimateUnavailable`, and the check stands without it | L63 |
| B. A read the endpoint could not serve | every failure of the ledger's check recorded as a refusal (exit 2), and every failure of the read of the epoch as no epoch | each read - the ledger's check, the account's code, the guard's reading, the epoch - classified as the client's other reads are: a failure that is not the contract's own answer stops the check with StateUnavailable (exit 4); a refusal is the contract's answer only; only the policy's NotStarted leaves the epoch absent, and marks the block as before the genesis | L64 |
| C. The last read after the recheck | the epoch read after the block's hash was asked for again | every read first, the estimate last, then the hash, then the record | L65 |

The record is `finchain-pouw.ledger-v2.permit-check/2`: it adds `beforeGenesis` and
`gasEstimateUnavailable`, and its estimate is of the block it names. No record of schema 1 was
made on a public chain. At the command line a check at a block before the genesis records nothing
and exits 3, a wait, as the client's other reads of a block that has not settled do.

### 24.3 V022-02: the conditions of round R2b

`r2b-operation.md` now says what each step waits for, in blocks, and what stops it:

- the genesis chosen once, one ISO-8601 time given to the plan and to the deployment, from the
  finality lag the preflight reads and the owner's schedule of the two signatures;
- the verification once the finalized block holds the deployment's last transaction, whose block
  the journal names; before that a missing ledger is a wait, not a failed deployment;
- the permit check once the finalized block's time has reached the genesis;
- each stage in its named epoch, with `--epoch` and at least 30 minutes left, and the receipt's
  epoch checked in its record; epoch 1 once the finalized block has reached the end of epoch 0;
  epoch 2 a reserve that does not stand in for epoch 0 or 1;
- the audits with `--require-sealed` once the finalized block holds both close records, whose blocks
  `pouw seal` now prints; the hosted runner with `require_sealed`;
- a new output file for every retry, with three outcomes told apart: a refusal before sending, an
  output that exists, a job recorded already;
- the funds of each delegate and of the steward checked, before the deployment and before each
  epoch's work, against a budget at the fee cap read then, with the rollup's data fee and a margin
  of 50 %. The delegates' budgets add the ledger's gas bounds for the account's signature and for
  the guard in full to every entry under a permit, since the stand-ins' gas is no bound of the
  cells'. The advisor's arithmetic is taken as found: about 2,010,000 gas at 1 gwei is 0.00201
  ETH, above the 0.002 given, before any data fee;
- the steward's funding command with `CHAIN=sepolia` and the endpoint named;
- B5 of the acceptance table as a step of its own: the OG's job run again in epoch 0, to a new file,
  recorded already, with the same receipt and contribution id and no transaction;
- before a cell's key signs, its file located from the node's own configuration and its address
  compared with the account's owner (24.4).

To make these steps exact the release adds, none of it on chain: `--epoch` for `pouw work` and
`pouw bridge` on ledger v2; `scripts/chain-reading.js`, a read-only reading of the finality lag,
the fee cap and the data fee, with the funds check (`finchain-pouw.chain-reading/1`);
`sign-permit.js address`, which prints a key's address and nothing else; the fee readings in the
deployment's plan; the block of a close record in the output of `pouw seal`; and the workflow's
`require_sealed` input. Row L66 holds them, with three new checks of the rehearsal and four it
extends.

The wording the advisor asked for: the package no longer says that every command is rehearsed.
Row L62 rehearses the configuration through the libraries, with stand-ins and a clock moved by
hand, and the rehearsal the commands one by one; neither waits for a public endpoint's finality or
carries a permit between hosts. And 23.6 now says that four of release 0.2.2's 14 changes first
survived - three until the tests were made to find them, the fourth found by the rehearsal.

### 24.4 The OG's signer key

On 2026-11-28 at 03:09 (UTC+8) the owner listed, on E06, the directory `~/foga-og/wallet` and the
files under `~/foga-og` and `~/foga-og-finchain` that name the owner wallet
`0x5Fee42D697975f6154164b29371c1c447F56fb4E`. No key was printed. The directory is readable by its
owner alone and holds `signer.key`, 67 bytes and readable by its owner alone - the size of a
`0x`-prefixed hexadecimal key and a line end - and `wallet.json`, which names the wallet. The
address appears in the configuration of each OG cell, `~/foga-og/og.config.json` and
`~/foga-og-finchain/cell.config.json`. The advisor's review, written before this listing,
recommends that the path that signs be taken from the node's configuration, that the key's public
address be compared with the account's owner before it signs, and that a cell's directory not be
taken for its wallet's. Step 3 of the package does so. The listing is recorded as what it is, a
listing of files; the path that signs is the one the configuration names.

### 24.5 The advisor's recommendations, recorded

Advisor recommendation recorded; owner adoption pending, for each:

| Id | The advisor's recommendation |
| --- | --- |
| P83 | (2026-11-28) Adopt the direction of telling a direct entry by its evidence; the fault of V0111-02 is closed |
| P84 | (2026-11-28) Adopt the direction of checking the actual permit read-only after it is signed and before any work; accept its implementation once V022-01 is corrected |

The same review found V0110-03, V0110-04 and V0111-02 closed, not to be reopened, and release 0.2.2
not to be withdrawn or uploaded again; it found the deployment of round R2b, the two signatures and
the run not started, to be taken step by step after the review of this release. These are the
advisor's findings, recorded as such.

### 24.6 What was verified

| What | Result |
| --- | --- |
| The tests | 178 pass, none fails: the 174 of release 0.2.2 and four new ones, L63 to L66 |
| The rows L1 to L66 | every row has a passing test that carries its id |
| The three points on 0.2.2 | the tests of L63 to L65 fail on the code of 0.2.2, each where its point is, the two cases of point B included |
| The contracts of the ledger, the builds and the compiled interfaces | byte for byte those of `23c1903` |
| A clean copy | `npm ci`, `npm test`, `npm run export-abi`: 178 tests pass and the builds are rewritten byte for byte as committed; the contracts, the builds and the compiled interfaces equal those of `23c1903` |
| The rehearsal | 61 of 61 checks from a clean copy, with three new ones - the key's address alone and the permit check before the genesis, work meant for another epoch, the endpoint reading and the funds check - and the repeat of a job to a new file; its record is `evidence/local-run-20261127T201303Z.json` |
| The changes that should break the tests | 21 new ones, M179 to M200 (no M182), all killed - 17 by the tests and four, of the command line's own lines, by the rehearsal. One first survived, M185 (the account's code read with its failure swallowed): the guard's own read of the code still stopped the check, and L64 now fails only the first request of a read. The 67 earlier changes of the files this release touches rerun: all killed but M154, which no state the client reaches tells apart and is not counted (22.7), and M178, which the tests do not see and the rehearsal kills, as in 0.2.2 |

### 24.7 What comes next

The review of this release. Then, as the package sets out, one step at a time: the keys and the
steward's gas, the preflight with its endpoint reading, the genesis chosen once, the deployment on
Finchain Sepolia and its verification at a finalized block, the two permits generated from it and
reviewed, each cell's key located from its node's configuration and its address compared, the
signatures on the cells' hosts, the read-only checks once the finalized block has reached the
genesis, and the two epochs of the round with the repeat of B5, the close records, the audits and
the hosted runner's recomputation.

## 25. The reviews of 0.2.3 and of the preflight, and the run of round R2b (release 0.2.4)

### 25.1 What this revision is

Release 0.2.3 was uploaded on 2026-11-28 in two commits, `92f8b0a` with 20 files and `3c48477`
with the workflow alone; the executor compared `main` at
`3c484778612df82804f2e1de7f2fcc11e57170c4` with its own copy file by file and found the 191 files
equal. The executor's message to the owner had put the tree at 190 files; it is 191, the workflow
in `.github/` included, and no file was missing - the advisor's review asked for this count to be
corrected, and it is here. Two reviews of the advisor followed the same day, relayed by the owner:
the review of release 0.2.3 (25.2) and the review of the round's preflight and chosen plan
(25.3). Round R2b was then deployed and run with release 0.2.3 under its operation package (25.4).
This revision writes into the software and the package what the reviews and the run established
(25.5). The owner relayed both reviews; neither is adopted by being relayed (25.6).

### 25.2 The review of release 0.2.3

The advisor found the upload as delivered - 18 files replaced and 3 added, each hash as listed,
the tree of 191 files equal to the base with the delta - ran the 178 tests on its own (rows L1 to
L66 each with a passing test), rewrote the contracts' builds, ABIs and fixed vectors byte for
byte, ran the rehearsal on its own (61 of 61), and found the 102 source hashes of the executor's
rehearsal record to be those of the delivered tree. It found V022-01 closed on its three points,
with its own runs of L63 to L65: the estimate asked at the block as `eth_estimateGas`'s own
parameter; a read the endpoint could not serve kept apart from the contract's refusal, NotStarted
alone a wait before the genesis; every read before the block's hash is asked for again. Its old
probe, run unchanged, stops at its first scenario of an endpoint failure on the corrected
StateUnavailable, which it does not catch; that is no regression, and the review does not say
that the old probe passed. It found the conditions of the operation package in place, and
accepted `--epoch` with one limit kept: it checks the epoch when the command starts and does not
hold the transaction to that epoch - G1's frozen interface takes no target epoch - so the
30-minute margin and the check of each receipt's epoch stay, and no interface changes for it. It
recorded the executor's mutation evidence as the executor's: M185 found once strengthened, M154
still not found and not counted, M178 found by the rehearsal.

It set two conditions on the funds check, to be met with release 0.2.3 as it stands:

| Condition | The reason |
| --- | --- |
| A reading is used only when its record says both `dataFee.how` `getL1FeeUpperBound` and `coverage.covered` `true`; a fallback, a missing data fee or an unknown method is a stop and a new reading, whatever the terminal printed | release 0.2.3 fell back, when `getL1FeeUpperBound` failed, to `getL1Fee` of bytes all `0xff`, and could still print COVERED; since Fjord the fee is of the data compressed (FastLZ), and repeated bytes compress well, so that fee bounds no other transaction of the size, and one failed call does not show that the chain prices by the byte. The advisor reproduced, with synthetic parameters, a COVERED with the margin that did not cover the data fee of another valid transaction of that size; that shows the reasoning wrong, not that Finchain's balances were short |
| The steward's check at 32,768 bytes a transaction, the delegates' at 2,000 | the largest transaction of the steward, the ledger's deployment with its constructor arguments as encoded, is about 22,538 bytes; 32 KiB covers the six builds and their envelopes and, with room, the configuration, funding and close calls. The margin stays at 50 %; the steward's `--value` is the delegates' funding as configured and changes with it; after the deployment a delegate's check reads its balance, never `--funds` |

The general tool was to make the fallback an explicit unavailable afterwards; release 0.2.4 does
(25.5). The review recommended adopting P83 and P84 (25.6), and recorded: the upload of 0.2.3 and
its corrections accepted; R2b to proceed step by step under the two conditions; the run's
acceptance not started.

### 25.3 The review of the preflight and the chosen plan

The advisor checked the preflight's records - their 12 hashes, the host's 8 - and found the
identities and roles as configured, the two cells under operator 1 and the two delegates two keys,
not two operators; the corrected probe at its block with the hash asked for again; the plan's 17
transactions, configuration, log starts, guard and operator bindings and superseded deployment as
the package sets them; the genesis chosen once, 2026-11-29 11:30 UTC+8, `plan-A` kept as a record
and no longer an option; the OG's key located from the service's start command. The three funds
records were arithmetically right, and all three had `fundsAssumed` true: they showed the planned
funds sufficient, not the funds there. The advisor read the funding itself on the public endpoint:
transaction `0x832167bfbc84d57e13d43650340b4a7fa455b604caa3faf404ccf8522b30599f` in block 716188,
0.02 ETH to the steward; at block 716594, its hash asked for again, the steward's balance 0.02 ETH
and nonce 0, and the operator fee scalar and constant 0. That is a reading of the same endpoint,
not a second node's. The transfer was not to be sent again, and E05 was to stay without a deployer
key.

It found three faults in the one-line deployment command the executor had given, each reproduced
in a simulation: a glob that found two records where three were meant still led to the deployment;
old records left by reads that failed with EEXIST could be checked in place of new ones; and `tee`
returned 0 for a deployment that failed. It supplied `deploy-reviewed-r2b.sh` in its place, tried in
16 simulated cases, and noted that it holds the real `--yes`. The owner ran it on E05; it is
`evidence/r2b/deploy-reviewed-r2b.sh`, with its run in `evidence/r2b/deploy-20261128/`.

### 25.4 The run of round R2b

| When (UTC+8) | What | Records |
| --- | --- | --- |
| 2026-11-28 | The preflight; the steward's 0.02 ETH from host A (block 716188); the plan for the genesis 2026-11-29T03:30:00Z | `evidence/r2b/preflight-20261128/` |
| 2026-11-28, 15:34 | The deployment by the reviewed script: 17 transactions, blocks 718288 to 718306, 10,696,715 gas, read back as configured | `evidence/r2b/deploy-20261128/`, `deployments/finchain-sepolia-r2b.json` |
| 2026-11-28, evening | `pouw verify` a MATCH at finalized block 730812; the two permits generated from the verified manifest, signed where the owner keys are - the OG's on E06, cell-b's on E05 - each key located from its node's service | `evidence/r2b/permits-20261128/` |
| 2026-11-29, 11:55 to 16:16 | The three permit checks accepted at finalized block 754189; epoch 0, receipts 1 to 3, and the repeat of B5; epoch 1, receipts 4 and 5; the seals; the audits with `--require-sealed` at finalized block 762108, each a MATCH | `evidence/r2b/run-20261129/` |
| 2026-11-29, 16:42 | The hosted runner, ci #5, holding no key: the verification and both audits at finalized block 762864, the same in every member but the block read | `evidence/r2b/hosted-ci/` |

The figures are those that section 7 of the package expects. Two things happened that the package
did not say. The chain deployer's transfer failed on E05, which holds no deployer key, and was made
on host A, the Mac mini; no key was made or moved. And epoch 0's close record is in the
transaction of the OG delegate's opening of epoch 1 (block 758763): the ledger seals the epoch
before when it opens an epoch, so the steward's `seal 0` found epoch 0 sealed and recorded nothing.

### 25.5 What release 0.2.4 changes

| Point | Release 0.2.3 | Release 0.2.4 | From |
| --- | --- | --- | --- |
| The data fee of `scripts/chain-reading.js` | the oracle's upper bound, else `getL1Fee` of 0xff bytes | the upper bound, else unavailable with the reason, and coverage NOT ESTABLISHED; row L66 holds it with an oracle that refuses the upper bound and answers `getL1Fee` | the first condition (25.2) |
| The funds check in the package | COVERED | used only with `getL1FeeUpperBound` and COVERED; the steward's at `--tx-bytes 32768`, its `--value` the delegates' funding; balances once funded | both conditions (25.2) |
| The steward's funding | from the chain deployer's host | from host A, once; never sent again to make a reading pass | the run (25.4) |
| A cell's key, located | from the node's configuration | from the command its node's service is started with: `--wallet`, else `FOGA_OPERATOR_KEY_FILE`, else the defaults; the paths read on E06 and E05 written in | the executor's wording in 0.2.3, which took the advisor's "running configuration" for the configuration file; corrected by the readings of 2026-11-28 |
| The deployment's `--yes` | typed | sent by a reviewed script that checks its inputs, waits for the funding to be finalized and keeps the exit status | the review of the preflight (25.3) |
| `--epoch` | named and checked | its limit written | the review of 0.2.3 (25.2) |
| An epoch's close record | written by `seal` | also written by the opening of the next epoch; `seal` of a sealed epoch changes nothing | the run (25.4) |
| The status of the documents | the package prepared, v2 not deployed | v2 deployed for round R2b and the round run; not accepted | the run |

### 25.6 The advisor's recommendations, recorded

Advisor recommendation recorded; owner adoption pending, for each:

| Id | The advisor's recommendation |
| --- | --- |
| P83 | (2026-11-28, review of 0.2.3) Adopt the direction and the implementation as corrected |
| P84 | (2026-11-28, review of 0.2.3) Adopt the direction and the implementation as corrected |
| - | (2026-11-28, review of 0.2.3) The two conditions of the funds check (25.2), written into the package by this release |
| - | (2026-11-28, review of the preflight) The deployment sent by its script in place of the one-line command (25.3); the owner ran the script on E05 |

The advisor's technical advice, the owner's adoption and the evidence of what was run are kept
apart. Round R2b's acceptance is for the advisor's review of the run and the owner's adoption; it
is not recorded here.

### 25.7 What was verified

| What | Result |
| --- | --- |
| The tests | 178 pass, none fails; L66 extended with an oracle that refuses the upper bound and answers `getL1Fee` |
| The rows L1 to L66 | every row has a passing test that carries its id |
| The fallback on 0.2.3 | the extended L66 fails on the `reading.js` of 0.2.3: the data fee read as 10^12 wei by `getL1Fee of non-zero bytes`, where 0.2.4 has none and says why |
| The contracts of the ledger, the builds and the compiled interfaces | byte for byte those of `5ebc94f` |
| A clean copy | `npm ci`, `npm test`, `npm run export-abi`: 178 tests pass and the builds are rewritten byte for byte as committed |
| The rehearsal | 61 of 61 checks from a clean copy; its record is `evidence/local-run-20261129T085711Z.json`, whose 102 source hashes are those of the delivered tree |
| The changes that should break the tests | three new ones, M201 to M203 - a missing upper bound read as no data fee, the same with no reason, the fallback of 0.2.3 restored - all killed by the tests. The five earlier changes of the two files the release touches rerun: M194 to M197 killed by the tests and M200 by the rehearsal |
| The records of round R2b | each rebuilt from the output pasted from its host and equal, byte for byte, to the SHA-256 computed there (`evidence/r2b/README.md`) |

### 25.8 What comes next

The advisor's review of the run of round R2b against the acceptance table of `r2b-operation.md`
8, B1 to B8, with its records in `evidence/r2b/`, and the owner's adoption; and the review of
this release. Nothing in this release is a condition of that review: round R2b ran with release
0.2.3.

## 26. R2b advisor technical acceptance, and the review of release 0.2.4: 2026-11-29

After reviewing the repository at `68452532657f24e44d6f9b6fc6c1989162b7c552`, the advisor accepted
round R2b technically against the acceptance table of `r2b-operation.md` 8, B1 to B8, and found
the correction of release 0.2.4 sound. This dated addendum records that outcome. It is not the
owner's adoption, which is recorded with his own statement, its date and its scope when he gives
it; no A number is given to it before then. No round was run again, nothing was deployed or
signed again, and no hosted run was made for this record.

| Item | Accepted scope or supporting evidence |
| --- | --- |
| Software and environment | Round R2b run with release 0.2.3 on Finchain Sepolia, chain ID 85422; public-testnet, controlled-self-test, cell-account-integration. Release 0.2.4 reviewed apart, as a later correction of a tool |
| Commits | The run's source and the hosted run: `5ebc94f848800f02316b73a86e9988123ec01570`; the hosted records: `db15327f0e5d915b84f4a21f1c6f9abc8bef7e20`; the reviewed head, 249 files, the uploads of both deltas checked in order: `68452532657f24e44d6f9b6fc6c1989162b7c552` |
| Deployment | Ledger `0xA37C344559cebC73086DBfAe8fF8c7a7dFd5577C`, 17 transactions in blocks 718288 to 718306 by the steward, nonces 0 to 16; the journal's 36 lines; the manifest and the build hashes as recorded; `deployments/finchain-sepolia-r2b.json`, `evidence/r2b/deploy-20261128/` |
| Permits | Both bound to chain 85422, the ledger, the guard `0x898644471a222Fd8EDd6aaB54476dE37ACE3a730` at binding 1, nonce 0 and epochs 0 to 2, the OG's of scope 3 and cell-b's of scope 1; each digest recomputed and each owner recovered from its signature, the unsigned and the signed typed data the same; nothing was signed for the review |
| B1 to B8 | Each passed: the preflight; the deployment; the Cell Accounts as participants under operator 1; the route through the delegates under the permits, checked before the first work; the repeat of B5; in each epoch 25 test points to each cell, 50 allocated and 950 not; the host's audits ok, agreeing, complete and sealed at finalized block 762108; the hosted runner's verification and audits, ci #5, at finalized block 762864, agreeing with the host's results |
| Hosted run | [46243843544](https://github.com/garyyang-finchip/finchain-pouw/actions/runs/46243843544): the advisor read the public page - ci #5, run by hand, source `5ebc94f`, Success in 2 min 38 s, the job `audit` 27 s, the artifact digest `sha256:312c60c7f7fa6e363b49798b251f396dacc59b1d52d4fb6ef537d44a496fc302` - and checked the workflow passes `--require-sealed` |
| The comparison of B8 | Against the host's audits only `snapshot`, `observedAt`, `recordedAt`, `reportHash` and `resultHash` differ; the six hashes of the three hosted records were recomputed; with the host's whole snapshot put in place in memory, each hosted audit's `resultHash` is the host's. The original records are unchanged |
| Release 0.2.4 | Independently: 178 tests, every row L1 to L66 with a passing test, the builds and the 72 protected files rewritten as committed, the rehearsal 61 of 61, the 102 source hashes of both rehearsal records those of the reviewed source; a probe of nine cases on the old and the new reading, the new one never falling back and keeping a valid zero upper bound as zero |

Source of the acceptance outcome: the advisor's review of 2026-11-29, relayed by the owner, with
its English record of the technical acceptance. Its counts of checks - 56 on B1, B2 and the
permits, 58 earlier on B3 to B7, 48 on B8
- measure the work of the review and are not added up into guarantees. The hash of the
downloaded `audit.zip` is the executor's evidence: the advisor checked the page's digest and the
four records, not the archive's bytes. The hosted runner is an independent place of execution on
the same public endpoint, not an independent source of the chain's state; `complete` means that
every receipt the client reads was decided again, not that every historical authorization was
shown. Of the hosted run, the three commands each chose finalized block 762864; the workflow does
not promise that they will always choose one block.

Three statements stay exact, as the review asks. The confirmation of tender 5 was the OG's, as
demander, sent by its delegate under its permit; the worker credited with its 50 measured GMU is
cell-b. That receipt was subsidized nothing because it was delivered before the genesis;
`declared-related` is its relation, a label of its own, and the zero is not explained by the two
cells being one operator. Epoch 0's close record is in block 758763, written by the opening of
epoch 1; the steward's `seal 0` in block 761694 changed nothing; epoch 1's is in block 761775.

The review found three documents still stating, as their present, that ledger v2 was not
deployed, and supplied the corrections of `roadmap.md`, `production-service.md` and the rows D18
to D21 of `acceptance-matrix.md`, which keep those rows' evidence to the tests on a local network.
They are applied as supplied; the same correction is made in `architecture.md`, which the review
did not list. Historical descriptions of releases are kept as they were.

The acceptance covers the controlled integration of Cell Accounts on a public test network: the
identities, the bounded delegation, the guard, the measurement, the deduplication, the
allocation, the seals and the recomputation. It does not show agent software acting by itself, an
independent third party, the delivery of a production AI service, redeemable points, token
rights, or PoUW ready for mainnet. The client goes on reporting the limits of the historical
evidence of authorization.

Advisor recommendation recorded; owner adoption pending, for each:

| Id | The advisor's recommendation |
| --- | --- |
| P83 | (2026-11-29) Adopt the implementation as corrected: a direct entry's route told by its evidence. Its pending record does not stand in the way of this closure, and does not undo the run that was authorized and done |
| P84 | (2026-11-29) Adopt the implementation as corrected: the actual permit checked before the first work, at a fixed finalized block. The same holds |
| - | (2026-11-29) The stage named "R2 (R2a and R2b): the two routes technically validated; R3 and the entry into P2 next". The review does not divide the stages again where the roadmap's mapping of R3 to P1 and P2 crosses, and declares no economic stage complete |
| - | (2026-11-29) Next, in parallel and neither a precondition of the other: the onboarding of R3 - a third party as a worker only, with its declaration as an independent operator, its configuration, its run and recovery, the audits and an acceptance table, the third party running no Finchain node, the run once the party and the round's operation package are there; and the first production increment - the specification, schema, fixtures, evaluator, counter and evidence envelope, then the `g1.inference` profile and adapter, the reference worker and demander, the recount and a rehearsal with a deterministic stand-in. Under A87 the production module is a precondition of R3 only if R3 chooses its profile. Tokenomics and the replication of OG nodes go on apart and hold neither up |

Finchain, FOGA and finchain-pouw keep their versions, acceptances and operational approvals
apart. A new deployment, an operation on a live host, a signature or a transaction still goes
through an operation package of its own.

The owner adopted the acceptance and the recommendations above on 2026-11-29 (A89).

## 27. The next stage: round R3 and the first production increment (release 0.2.5)

### 27.1 What this revision is

On 2026-11-29 the advisor recommended how to settle the next stage, and the owner adopted the
matters put to him and those recommendations the same day (A89). This revision designs the two
lines that follow, as documents: round R3 (`r3-plan.md`, with a guide for its third party,
`r3-onboarding.md`) and the build of the first production increment (`production-increment-1.md`).
It changes no code, no contract and no record. Where the adopted direction leaves a choice of form
open, the choice is this repository's and is proposed below; each is in force once ruled.

The advisor's wording of the operator cap in round R2b is applied: the allocation of round R2b was
computed under the operator's aggregate cap, and the audits recomputed it alike; but there the two
addresses' own caps together equalled the operator's, so the 25 test points each do not by
themselves show that adding addresses gains nothing. That evidence remains the local tests'
(`architecture.md` 9).

### 27.2 Proposals

| Id | Proposal | Where |
| --- | --- | --- |
| P85 | Round R3 uses the deployment of round R2b as it is. Its operation package computes the budget of the epochs it plans; only if that is too small to observe does the steward register one test parameter version from a named later epoch - budget, halving and caps written out, the standard mode, `subsidizeDeclaredRelated` false - and nothing earlier changes. No rule of issuance follows from it | `r3-plan.md` 4 |
| P86 | Round R3 has a round file, `finchain-pouw.round/1`, a view of the deployment that binds its manifest by SHA-256 and its ledger, and gives the round's environment, labels, epochs, expected parameters, parties and steward's scope; the client takes it with `--round`, and the records and the audit's reader take its labels in place of the manifest's. Round R2b's manifest and records are unchanged | `r3-plan.md` 3 |
| P87 | Before the round's first work, a read-only check at one finalized block, `pouw round-check`: the parties' admissions and operators for the round's epochs, the parameter version and the budget, the tender's owner, authority, asset and bounty, and that the operators that must differ do | `r3-plan.md` 5 |
| P88 | The demander of round R3 is a plain wallet under operator 1, made for the round; the OG's route stays possible with a new bounded permit in the operation package | `r3-plan.md` 2 |
| P89 | A new test tender, the demander its acceptance authority, its bounty in the native asset at least the parameter version's minimum; the World's hashlock verifier the alternative. The client gets both sides of a tender as commands. The relation and the eligibility are recorded as the ledger gives them, the judge's operator read before | `r3-plan.md` 6 |
| P90 | The epochs of round R3 recomputed on E05 and by the hosted runner, and by the third party if it wishes; a third party that audits is named as the worker that recomputed the ledger elsewhere, not as a check of quality independent of the supplier | `r3-plan.md` 8 |
| P91 | The acceptance table of round R3, C1 to C9 | `r3-plan.md` 10 |
| P92 | The components of the first increment that do not depend on the model are built first; the tokenizer's counts, the serving configuration, the procurement and the cost wait for the model, whose comparison reports passing deliveries, what can be pinned, the cost of a passing task with failures in it, latency and stability, and whether it can later be run by the operator | `production-increment-1.md` 1, 2 |
| P93 | Development fixtures, with public answers, are never issued or counted; acceptance fixtures are made new, committed by a root before the first task, their references revealed after the deliveries are bound and the window has closed; a fixture whose answer is public is retired across sets and deployments | `production-increment-1.md` 3 |
| P94 | A delivery is bound to its task and worker by a commitment made before the commit deadline, and revealed after it; a reveal opening another account's commitment, or a late commitment, is refused | `production-increment-1.md` 4 |
| P95 | The hashlock verifier's equality is set against C1 to C3 and the binding to the worker; if it cannot carry the commitment of P94, the profile has a verifier of its own as the tender's acceptance authority; the ledger's frozen interfaces do not change | `production-increment-1.md` 5 |
| P96 | The profile's module enters a deployment only with the client's re-decision of its receipts; an increment whose receipts the audit lists as undecided is not accepted | `production-increment-1.md` 5 |
| P97 | The operating report and the reconciliation of payments are built in the first increment: the model's actual cost with failures, the Holder's funding apart from payments, the three states of a payment, prepaid credit opened to closed, gas, cost, income and test points apart, a missing figure reported as missing; a payment on a test network never reported as income | `production-increment-1.md` 6 |

### 27.3 What comes next

The review of this revision. Then release 0.2.6: the client's round file and round check, both
sides of a tender as commands, and the off-chain components of the first increment, with their
tests. The operation package of round R3 is written when its third party is known. (Release 0.2.6
is section 28.)

## 28. The tools of round R3, the model-independent components, the economic records (release 0.2.6)

### 28.1 What this revision is

The advisor reviewed revision 0.2.5 on 2026-11-29 and, on 2026-11-30, assessed the next stage as a
whole - the five lines of work, the split of Finchain's M5, the grouping of this release, the
production acceptances, the second increment, the economic records and the Tokenomics revision,
node replication, the mainnet's tiers, and a schedule of target windows. The owner's adoption of
2026-11-29 (A89) covers the stage; the advisor's corrections of revision 0.2.5 are applied in this
release, and the assessment's recommendations are recorded here as the advisor's, in the form A66
asks, where they go beyond what A89 adopted. The advisor's statement that the first item of its
own list is settled is also applied: the owner's adoption of 2026-11-29 ("the matters put to him
that day and the advisor's recommendations") covers item (10) of A89, the permissioned steward
pilot, so its source is kept and no further confirmation is asked; the operation package of round
R3 still discloses the steward's powers.

Three groups, each reviewable on its own:

| Group | What | Where |
| --- | --- | --- |
| 1. The tools of round R3 | the round file `finchain-pouw.round/1` and its binding; `--round` on `status`, `verify`, `audit`, `work` and `bridge`; `pouw round-check` in two phases; `pouw tender mint`, `fund`, `submit`, `accept` and `read`; the labels of a record taken from the round; the hosted workflow's `round` and `token_id` inputs | `client/lib/round.js`, `client/lib/tender2.js`, `client/pouw.js`, `client/lib/report2.js`, `deployments/finchain-sepolia-r3.round.json`, `.github/workflows/ci.yml`; rows L67 to L70 |
| 2. The components of the first increment that do not depend on the model | `specs/g1.inference/1/`: the instruction, the output schema, the canonical forms, six development fixtures, measurement rule version 1 with its stand-in counter; `client/lib/inference/`: the task identities and fixture sets, the evaluator C1 to C3, the measurement interface, the envelope and its check, the recount | rows L71 to L74 |
| 3. The economic records | `specs/economics/1/`: the work record and the operating report, with the rules of consolidation; `client/lib/economics/`: the records with exact amounts and the nature of each source, the operating report, the consolidation by work type and by operating entity | rows L75 to L77 |

The corrections of the review of revision 0.2.5, applied:

| Correction | Applied as |
| --- | --- |
| The round file binds the parameter version with every value, or its canonical hash: a version number and a budget do not tell a version from one registered later under the same number with other values | `params.values` and `params.sha256` in the round file; the check reads `paramsFor` of each epoch, hashes the values and reports "another version with the same values" and "the same version, other values" apart (L68) |
| The labels of a round describe where its configuration comes from and never override the chain's operator, relation or eligibility | the records under a round carry the round's labels and a reading that says so; the figures and the relations are the chain's, with or without the round (L70) |
| `round-check` in two phases: the readiness before the tender, and the tender itself after `mint` and `fund` against its real id and state | `--phase ready` and `--phase tender --token-id` (L68, L69) |
| One finalized block, its hash asked for again after the last read; a future epoch's state reported as the plan registered at the block, not as in force; a state that does not hold, a history that could not be replayed and an endpoint that could not serve a read reported apart | `g.pinBlock`, `g.recheck`; the states `passed`, `in-force` and `planned` per epoch; `history` and `incomplete` in the record; exit 2, 5 and 4 |
| The sending tools keep the established rules: the output reserved first, each transaction written down as the endpoint takes it with hash, sender and nonce, an unknown outcome reconciled before any retry | the tender commands send through `client2.js`'s `sendTx` with the same journal and `--out`; each step reads where the tender stands and sends nothing that is done (L69) |
| Accepted and paid are two facts; a payout that degraded to a credit is not money received | `payment.state` of an accepted submission - `paid`, `credited`, `withdrawn` - from the contract's events and its credit balance, in `tender accept`, `tender read` and the tender phase of the check (L69) |
| The acceptance table distinguishes what the round executes, what it inherits and what it does not execute | `r3-plan.md` 10, revised |
| For release 0.2.7: the existing hashlock already binds the worker; what is to be built is the enforced timing and the qualified acceptance path, not left to the client's patience; a default tender's `Accepted` must not bypass the profile's reveal and quality conditions; the module and the audit re-decide the same path and ship together | recorded for 0.2.7 (P101); the evaluator, the envelope and the recount of this release are the off-chain half of that path |

### 28.2 Proposals

| Id | Proposal | Where |
| --- | --- | --- |
| P98 | A test tender of round R3 allows one completion, so a pending submission by any address holds its one slot until it is judged or released. The operation package has the demander reject a submission that is not the worker's before the worker submits, and the tender phase of the check lists such submissions as `other` | `r3-plan.md` 6; L69 |
| P99 | The canonical form of a delivered result (`result/1`) is RFC 8785 with numbers written as its section 3.2.2.3 says, so that an amount of 14.5 can be delivered; the records of this repository keep their integer restriction. The hash of a result is `keccak256` of its canonical bytes | `specs/g1.inference/1/canonicalization.md` 2 |
| P100 | The economic records of version 1 are kept beside the ledger as versioned, off-chain records: one work record per request through all its attempts, an operating report per entity and period, consolidation by work type first and then by operating entity, internal transfers offset, related-party and independent demand apart, a missing figure missing and never zero, and nothing derived from one | `specs/economics/1/consolidation.md` |
| P101 | Release 0.2.7 delivers together: the profile's acceptance path with its enforced timing (commit before the deadline, reveal after it, the reference revealed after the reveals), the module and the client's audit that re-decide that path, the adapter, the reference worker and demander, and the rehearsal with the deterministic stand-in; a default tender's `Accepted` does not qualify a delivery under the profile | `production-increment-1.md` 2, 4, 5 |
| P102 | The cost of retries in the operating report is the cost of every attempt that did not complete and of every completed attempt after the first that completed; the full cost includes them, and the cost per qualified delivery divides the full cost by the deliveries that qualified | `specs/economics/1/consolidation.md` 3; L77 |

### 28.3 What was checked before delivery

| Check | Result |
| --- | --- |
| The tests | 189 pass, none fails: the 178 of 0.2.4 unchanged, and eleven new, the rows L67 to L77 |
| The rows L1 to L77 | every row has a passing test that carries its id |
| The contracts of the ledger, the builds and the compiled interfaces | byte for byte those of `2178a91`; one contract added for the tests only, `contracts/v2/testing/GreedyReceiver.sol`, a fulfiller whose address does not take a pushed payout, outside the builds |
| A clean copy | `npm ci`, `npm run local-run`: 61 of 61 checks; its record is `evidence/local-run-20261129T180753Z.json` |
| The changes that should break the tests | ten new ones, M204 to M213, all killed: the version compared by its number only; a planned epoch read as in force; the round file bound by name and not by hash; accepted taken as paid; the latest submission taken for the worker's; C2 skipped; the units without their limits; a key counted before counting again; a missing amount summed as zero; an internal transfer counted as revenue |
| The committed round file | reads, binds the committed manifest of round R2b, and lists what the operation package fills in (L67) |
| The documents | no reference to an undefined id; no line over the width; no Chinese; no attribution |

### 28.4 Recorded, not adopted

The advisor's assessment of 2026-11-30 recommends, beyond what A89 adopted: that Finchain's M5 be
split into M5a (public availability and the reference version) and M5b (governance and operation,
item by item, with the Safe's deferral kept and the proof mode, the permission map, the endpoints'
independence and basic recovery stated now); that the mainnet's PoUW be gated by three tiers of
operating scope - a controlled technical record, real paid service, valued subsidy or FCT - each
with its own conditions, rather than by a complete Tokenomics for every deployment; that the
design of the second production increment, autonomous procurement, be delivered before its
implementation is opened by a separate ruling; that the Tokenomics discussion draft of 2026-11-25
be revised with a table of changes rather than restarted; that node replication begin with an
installation and acceptance standard verified in isolation; and target windows for the next
deliveries. Each is "advisor recommendation recorded; owner adoption pending" (A66) until the owner
rules on the four classes of decision the assessment names: the scope of M5's split, the priority
of the economic records and of the A and B frameworks, when the second increment's implementation
opens, and the third party and the model of round R3.

### 28.5 What comes next

The review of this release. In parallel, as the assessment orders them: the comparison of the
model candidates; the design of the second increment; the economic record schema with a report
sample; the A framework (installation and acceptance of a node) and the B revision (the accounts,
payment and stress model) with its table of changes; Finchain's M5 document alignment as a
delivery of that repository. Release 0.2.7 (P101). The operation package of round R3 when its
third party is known.

## 29. The corrections of the advisor's review of 0.2.6 (release 0.2.7)

### 29.1 What this revision is

The advisor reviewed revision 0.2.6 on 2026-11-30: the delivery's consistency passed - the upload
tree byte for byte the baseline plus the delta, 189 tests, the rehearsal's 61 checks, the build
reproduced - and the three new groups did not pass technical acceptance, on eight groups of
reproducible problems, V026-01 to V026-08, each with a probe the advisor ran on an isolated local
copy and whose observed output came with the review. The owner adopted the review and the order
of its corrections on 2026-11-30 ("absorb it, start"): the tools of round R3 first (V026-01 to
04), the production components (V026-05, 06), the economic records (V026-07, 08), the document
corrections with them. This release is those corrections and nothing else; the on-chain module of
the first increment (P101) moves to release 0.2.8. No contract, no build and no frozen interface
changes; no receipt and no sealed evidence is touched; the committed round file of round R3
changes one sentence of the steward's scope.

The advisor's probes were not run here (they are the advisor's scripts, against an isolated copy);
each case they observed was written again as a regression of this repository's own tests, with
the failing input, the result on 0.2.6 as the advisor observed it, and the behaviour after the
correction asserted. The rows L78 to L85 carry them; the cases the review changed in rows L69,
L72, L74, L76 and L77 were rewritten.

| Group | Problem on 0.2.6, as observed | Corrected as | Evidence |
| --- | --- | --- | --- |
| V026-01 | `work --round` with another admitted worker's key, in epoch 0 against a round of epochs 1 to 2, version 1 against the round's 999: exit 0, two transactions, a new receipt, the record with the round's label and no round member | every step that sends under `--round` is held to the round at the moment before its first transaction (`round.js sendGate`, P103): the file filled in, the party of record, the epoch and `--epoch`, the parameter values by hash, the admission and operator, the tender contract and the tender fixed; nothing sent otherwise, the constraints and the round's SHA-256 in every record | L78: the advisor's case as a subprocess, zero transactions; the control sends; part 4 of the rehearsal |
| V026-02 | the workflow ran `round-check --phase ready` before the audit of a finished round, which fails on R3b (an epoch ended), so the hosted audit under a round (C8) could not run | the `review` phase: every epoch ended, the states during them, the tender confirmed; the escrow and the pause reported and deciding nothing; the workflow's `round_phase` input, `review` by default; a non-zero exit still stops the run | L79; the rehearsal's part 4 in the workflow's order (review, then audit) |
| V026-03 | the same `mint` again made a second tender; `fund` re-funded a tender whose bounty was paid out; T6 failed on a stranger's rejected submission; the worker's new result after a rejection was answered with the old rejected submission as done | done as each step defines it (P104): a mint gone on from with `--resume` by its transaction's hash, receipt and events, a pending, unknown or failed transaction said apart, `--new` for another; a deposit by this key's `TenderFunded` event or the escrow, none into a complete tender without `--add`; a rejected submission of another address history (T6); the same result done, another a conflict, a new attempt after a rejection, `--again` for the same one; C6 narrowed to those rules | L80; part 4 of the rehearsal (`--resume`, a second `fund`) |
| V026-04 | the second of two acceptances to one fulfiller, paid, was recorded as credited because the address's aggregate credit from the first was not zero | `payment.state` from the events of the accepting transaction alone; the aggregate credit reported as what it is; `withdrawn` only when the address's credit is zero after a withdrawal since; `evidence-insufficient` where the acceptance's event or its transaction cannot be read | L81: the advisor's receiver, credited then paid; read back at a block; withdrawn; the log range short |
| V026-05 | the recount said `qualified` with no fixture set, with the counts taken out of the envelope, with another rule, evaluator and limits claimed, with the same rule name and another weight (829 units), and with a free input text counted (2049 units) | `finchain-pouw.recount/2`: every dimension decided on its own and none standing for another - integrity, binding by content (the rule's SHA-256, the evaluator, the limits, the counter, the input serialization by name and hash), membership, quality, metering on the committed text alone, counting from the history the audit read, the receipt on chain not verified and said so; `qualified` only when all decided and holding, `withheld` naming what was not decided, `not qualified` when one was decided against; the units only under the bound rule. The envelope turns to `finchain-pouw.envelope/2` with the rule's hash, the input serialization and the counts required of a completed delivery | L82: each of the advisor's cases, now withheld or not qualified; L74 |
| V026-06 | `"constructor":42` passed C1; `const`, `anyOf` and `pattern` of the economic schemas were not enforced; `0` and `1e-13` equal under C3; a member twice kept the last; `new Array(1)` and `[1,,2]` canonicalized to wrong text; `1e400` threw; an amount took a Number past 2^53 | a strict reader (`client/lib/json.js`: no member twice, no number a double does not hold, no lone surrogate, each fault at its offset, C1 `invalid-json`); a validator of the subset the published schemas use with every keyword enforced and any other refusing the schema (`client/lib/jsonschema.js`), members the object's own; C3 compares doubles exactly and version 1 declares no tolerance; the result canonicalizer refuses an empty slot, a non-finite number, a lone surrogate and a value that is not a plain object; an amount is a decimal string, a bigint or a safe integer | L83, L72, L76; `canonicalization.md` 2, 4, 5 |
| V026-07 | a test payment was revenue; a null attempt cost made the full cost the other costs' sum and an EUR cost was dropped; a missing subsidy made the dependence 0 and missing GMU 0; an unpaid bounty was an `onchain` procurement cost; a demander whose operator was not known, and a payment made by the entity's own address, were independent revenue | test payments listed and never revenue, their costs real; a cost not recorded or in a currency not converted makes the total missing with `costCoverage` naming what is not covered; the dependence missing unless both parts of the funding are stated; GMU and units missing where a record lacks them; a settled bounty the procurement cost with the record's own source, an unpaid one a commitment listed; demand relation and funding source judged apart - unattributed where an operator is not known, internal where the payer is the entity's, independent revenue by the payer's operator | L84 |
| V026-08 | a record given twice counted twice; an internal payment offset on the revenue side only; a demander-only record in the entity's qualified deliveries; the operator `"1"` against `1` turned revenue to 0 and kept the delivery; the marginal contribution was the profit under another name | one version per request - the same record once, two differing records of one request a conflict listed under `alignment` and counted nowhere; a purchase whose `purchaseRef` names a payment inside the entity offset with it (`internalCostsOffset`); the delivery figures over the entity's own deliveries as worker, what it bought under `procurement`; the operator normalized to a whole number, text that is not one refused; `marginalContribution` `unavailable` until a classification of variable and fixed cost exists, the profit under one name | L85 |

The document corrections of the same review, applied: the steward's powers in the round file
listed by when each takes effect - an admission and a declaration from the next epoch, a parameter
version from the epoch it names, a pause at once; "the recount from the envelopes alone" replaced
by the recount's inputs (`production-increment-1.md` 1); the hashlock's binding to the worker
stated as it is - the fulfiller of the submission is bound, the timing is what the module adds
(`production-increment-1.md` 5); the status of the production profile stated as it is - the
off-chain first version built and corrected, the module not built, no delivery recorded
(`production-service.md`, head); the ERC-8506 pinned schemas, the Unit and Grade validation and
the mapping listed as not delivered, and the envelope stated to be no record of ERC-8506
(`production-service.md` 4.2); the unified idempotence claim of C6 narrowed to each step's rule,
with the look-up of an unknown outcome before any retry (`r3-plan.md` 10); the scope of the
rehearsal stated - 61 checks of 0.2.6 covered none of the R3 tools - and part 4 added, which runs
them at the command line on the v2 deployment, a send the round does not allow and the review
after the round included (72 checks, `finchain-pouw.local-run/5`); the eleven tests of 0.2.6
mapped to functions, failure paths and outputs by the rows L78 to L85 and the rewritten rows.

### 29.2 Proposals

| Id | Proposal | Where |
| --- | --- | --- |
| P103 | Under `--round`, every step that sends is held to the round at the moment before its first transaction: the round file filled in, the party of record the round's for the step, the chain's epoch one of the round's (a tender step: the round not over) and `--epoch` one of them, the parameter version in force the round's with every value, the party admitted and under the round's operator, the tender contract the round's and the tender the round fixes - none before the mint, the fixed one after, the submission the round's worker's. Nothing is sent otherwise; the record carries the round's SHA-256 and the constraints with what the chain showed; the check and the transaction are two moments and the contract decides the transaction. The `review` phase of `round-check` is the check of a finished round for its audit, and the hosted audit runs it first | `ledger-v2.md` 13.3; `r3-plan.md` 5; L78, L79 |
| P104 | A tender step is done as that step defines it: a mint is an operation of its own, gone on from with `--resume` by the transaction a run sent and never told from another mint by its label, `--new` minting another on purpose; a deposit is done by this key's deposit in the contract's events or the escrow holding the amount, and a complete tender is not deposited into again without `--add`; a submission is done when the same result is pending or accepted, another result while one is a conflict, after a rejection a new result a new attempt and the same result again only with `--again`; a payment's state is read from the events of its own accepting transaction, never from the address's aggregate credit | `ledger-v2.md` 13.3; `r3-plan.md` 6, 10; L80, L81 |
| P105 | The recount decides each dimension on its own - integrity, binding by content, membership, quality, metering on the committed input text, counting from the audit's history, the receipt on chain - and is `qualified` only when every one is decided and holds; `withheld` names what was not decided and never becomes a yes. The envelope binds the measurement rule by its content hash and the input by its serialization's name and the hash of its text (`finchain-pouw.envelope/2`, `finchain-pouw.recount/2`; no record of version 1 was committed anywhere) | `production-service.md` 5, 6; L82 |
| P106 | The inputs this client judges are read strictly and validated in full: a JSON text with a member twice, a number no double holds or a lone surrogate is not a value; the published schemas are enforced keyword by keyword and a schema with a keyword outside the enforced subset is refused rather than read in part; members are an object's own; a result's numbers are compared exactly under C3, with no tolerance in version 1; an economic amount is a decimal string, a bigint or an integer a double holds | `canonicalization.md` 2, 4, 5; L83, L76 |
| P107 | The economic figures hold the three commitments of `consolidation.md` 4 in the implementation: a request counted once in one version and a conflict counted nowhere; both sides of a payment inside the entity offset; nothing derived from a missing figure, a cost not recorded or not converted making its total missing with the coverage named. Test payments, internal transfers and unattributed revenue are listed apart from independent revenue, which is shown by the payer's operator; a settled bounty is the procurement cost and an unpaid one a commitment; the delivery figures are the entity's own deliveries; the marginal contribution is unavailable until a cost classification exists | `consolidation.md` 3, 4; L84, L85 |

P101's release number moves from 0.2.7 to 0.2.8; its content is unchanged. The direction the
advisor gave on P98 to P102 (its review, section 5) is applied: P98 keeps the single-completion
tender and the manual release with T6 and the retry corrected and the possibility of another hold
disclosed; P99 keeps the JCS numbers with no tolerance added to C3; P100's figures are not
presented as operating evidence; P101 waits for the module with the timing enforced; P102 stands
as the operational definition of failure and extra-attempt cost, the full cost over every attempt,
with the denominator and the missing propagation corrected.

### 29.3 What was checked before delivery

| Check | Result |
| --- | --- |
| The tests | 197 pass, none fails: the 189 of 0.2.6, of which L69, L72, L74, L76 and L77 were rewritten on the review, and eight new, the rows L78 to L85 |
| The rows L1 to L85 | every row has a passing test that carries its id |
| The contracts of the ledger, the builds and the compiled interfaces | byte for byte those of `e80b65f`; no contract added |
| A clean copy | `npm ci`, `npm run local-run`: 72 of 72 checks, eleven of them the new part 4; its record is named in `evidence/README.md` |
| The changes that should break the tests | 32 new ones, M214 to M245, all killed, and M207, M208 and M213 rewritten for the corrected code and killed: the gate not holding the party, the epoch, the parameter values or a file not filled in; the work record without the round; the review phase as the ready phase; a rejected stranger holding the tender; a mint without the look-up, a complete tender refunded, a conflict as done, a rejected submission as done, the payment from the aggregate credit, a transaction not known said done; the units under an unbound rule, no set as membership, the rule by name, a free input counted; an inherited name on the prototype, a member twice kept, a tolerance in C3, const and anyOf not enforced, an unsafe Number; a test payment as revenue, an unknown operator independent, an attempt without a cost as nothing, a cost in another currency dropped, two versions both counted, an internal purchase a cost, a bought delivery the entity's, an unpaid bounty a cost, the operator as text, the workflow's phase |
| The probes of the review | not run here; each case rewritten as a regression with the input the advisor used and the outcome asserted (L78 to L85), the observed 0.2.6 outputs kept in the review package outside the repository |
| The documents | no reference to an undefined id; no line over the width; no Chinese; no attribution |

### 29.4 Recorded, not adopted

The advisor's recommendations of 28.4 stand as recorded, the owner's rulings on the four classes
of decision pending. The review of 0.2.6 adds none beyond them; its conditions for the real run of
round R3 - a third party confirmed, the round file and its parameters filled in, these corrections
reviewed, the operation package made - and for a production run - a qualified acceptance path, a
model and a provider account, a controlled acceptance configuration - are conditions of those
runs, not adoptions.

### 29.5 What comes next

The review of this release. Release 0.2.8 (P101), the module of the first increment with its
audit, adapter, reference parties and rehearsal, which needs no third party and no model account.
In parallel: the model comparison; the second increment's design; the A and B frameworks;
Finchain's M5 document alignment. The operation package of round R3 when its third party is known
and these corrections are reviewed.

## 30. The corrections of the advisor's review of 0.2.7 (release 0.2.8)

### 30.1 What this revision is

The advisor reviewed revision 0.2.7 on 2026-12-01: the delivery's consistency passed - main
4a6c03a byte for byte the baseline e80b65f plus the delta, 197 tests, the rehearsal's 72 checks
with the new part 4, the build and the compiled interfaces reproduced, the 115 source hashes of
the record matching - and of the eight groups of the review of 0.2.6, V026-04 and V026-06 were
closed within their scope and six were closed in part, each with a reproducible boundary case
left, ten in all, numbered V027-01 to V027-10 in the advisor's package. The owner adopted the
review and its order on 2026-12-01: the four boundaries of the R3 tools first, the production
qualification and the economic figures next, the manual's six points in parallel with the model
comparison. This release is those corrections and nothing else; the on-chain module of the first
increment (P101) moves to release 0.2.9. No contract, no build and no frozen interface changes;
no receipt and no sealed evidence is touched. The changes that should break the tests of 0.2.7
(M214 to M245) were not run by the advisor independently and remain the executor's evidence, as
the advisor noted; the same holds of M246 to M265 below.

| Group | Boundary left on 0.2.7, as the advisor observed it | Corrected as | Evidence |
| --- | --- | --- | --- |
| V027-01 (of V026-01) | with the chain in epoch 1 and a round of epoch 0 alone, `tender fund` was refused when the epoch was read - and when `currentEpoch()` alone failed, S3 was recorded as not decided, the gate said ok, the client exited 0 and sent the deposit | every constraint of the gate is required: one that does not hold and one that could not be decided - the epoch not read, a fact not given, a read the endpoint did not serve - each refuse, and the record names the read that failed; the client passes a read failure to the gate instead of a null | L78: the gate with a null epoch, a missing fact and a failing read; the real client against an endpoint that serves everything but `currentEpoch`, exit 1, nonce unchanged |
| V027-02 (of V026-02) | a tender of the round's static form with no escrow, no submission, no completion and no receipt passed the review (T7 and T8 were not entered when the worker had no submission) | in the review T7 requires the worker's submission accepted and its bounty paid or credited by the events of the accepting transaction, and T8 its receipt in the ledger; no submission, a pending or rejected one, and no receipt each fail; a review with no tender named fails T0 | L79: an empty tender, a pending submission, no tender |
| V027-03 (of V026-02) | the round fixed tender 2, whose owner had changed, and the review failed; with `--token-id 3`, another tender, complete, the review passed while the record carried the round's SHA-256 | once the round file fixes a tender, `--token-id` may name it and no other (refused before any read); before it is fixed, `--token-id` names the tender for the check | L79 |
| V027-04 (of V026-03) | a plain `transferFrom` of a tender, put in a record as a mint step, was recovered as `tender-mint` done | the resumed transaction is shown to be the step it is said to be: sent by the key the record names, to the tender contract, calling the step's function, with the step's event by that sender (a mint's Transfer from the zero address, a deposit by the sender, a submission by the sender), and the record's tender and submission the transaction's; the call is written into the record | L80: a transfer refused by its call, another sender refused, another key's deposit its own, a record naming another tender refused |
| V027-05 (of V026-05) | the envelope kept the task's content key and description, the recount was given another document with the serialization, the counts and the envelope's hash made consistent with it; two findings were listed and the delivery was qualified with 744 units | the identity of the task is a dimension of its own - the content key and the task description from the document given against the envelope's - which decides: `differs` withholds the units and the qualification whatever the other dimensions find; the diagnostic values stay in the dimensions | L82: the advisor's construction, and the description alone changed |
| V027-06 (of V026-05) | with no template in the rule or the envelope, `inputSerialization.template = arbitrary-template/999` with a 32,000-character text, its hash and its count was qualified with 2,049 units and no finding | profile version 1 allows one serialization, `default/1`, named in `measurement.json` (`inputSerializations`); the envelope is not built with another, the recount refuses another in its binding and its integrity, and the recount rebuilds the serialization from the specification and the document - a text handed to it is never what is counted. Another serialization is another profile version | L82 |
| V027-07 (the qualification's wording) | the record's `qualification` excluded the receipt on chain while P105's text counted it among the dimensions that must hold; a `rejected` receipt given by the caller left the delivery qualified | `localQualification` over the dimensions the recount decides, and `chainReceiptStatus` apart - what the audit read, or `not-verified` - neither implying the other, said in the record and in P105 | L82 |
| V027-08 (of V026-07) | a failed attempt without a cost made the full cost missing and the retry cost 0; an EUR cost vanished from its kind | a missing or unconverted figure reaches every subtotal it is part of - the retry cost, the cost by kind - with the known part and the coverage named | L86 |
| V027-09 (of V026-08) | a customer task's cost line of 40 and the entity's own procurement record of the same payment of 40 were both counted: cost 80, profit 20 | one economic flow is counted once across records: a cost line that names a procurement record of the entity (by request id, work id or the payment's reference) is that procurement and no second cost, listed under `linkedToProcurement`; cost 40, profit 60; two flows naming no common reference stay two | L86 |
| V027-10 (of V026-07) | a test payment of 100 the entity made was a procurement cost; a bounty credited 100 and received 0 was a cost of 0 with complete coverage and no obligation; worker and demander both under operator 1 made a payment internal though the payer was operator 2, and though the payer was not known | the procurement's cash paid, credit owed and test payments are three figures, credit owed a cost and an obligation; the money's source is judged before the demand's relation - internal only when payer and recipient are both the entity's, unattributed when the payer is not known, related when the demander is the entity's or related and the money outside, with the payer's operator shown; an outside payer does not make a demand independent, and no internal offset without the payment inside | L86 |

The manual's six points of the same review are the manual's own revision, kept outside the
repository with the manual (`r3-onboarding.md` is unchanged by them, save that step 19's path is
named as the independent work wallet's).

### 30.2 Proposals

No new proposal. P103's completion condition is met by V027-01 to 03 and P104's by V027-04;
P105 is revised to the two statuses and the one serialization of profile version 1 (its text in
29.2 is read with this section); P106 stands in its scope - the enforced subset named, a keyword
outside it refused; P107 is carried into the subtotals, the linked flows, the procurement's three
figures and the payer's precedence.

### 30.3 What was checked before delivery

| Check | Result |
| --- | --- |
| The tests | 198 pass, none fails: L78 to L82 extended with the advisor's cases, L86 new |
| The rows L1 to L86 | every row has a passing test that carries its id |
| The contracts of the ledger, the builds and the compiled interfaces | byte for byte those of `80809c5`; no contract added |
| A clean copy | `npm ci`, `npm run local-run`: 72 of 72 checks; its record is named in `evidence/README.md` |
| The changes that should break the tests | 19 new ones, M246 to M265 (M252 withdrawn as equivalent: a mint's Transfer is from the zero address once the call is checked), all killed |
| The probes of the review | not run here; each case rewritten as a regression with the input the advisor used and the outcome asserted |
| The documents | no reference to an undefined id; no line over the width; no Chinese; no attribution |

### 30.4 Recorded, not adopted

As 29.4. The advisor's rulings on the four classes of decision stand as recommendations; the
owner's adoption is pending. The economic report is not evidence of unit profit or
self-sustainment and is not an input of framework B until the review of this release closes
V027-08 to 10; none of this is a condition of round R3.

### 30.5 What comes next

The review of this release; the manual's second version with its attached files; release 0.2.9
(P101); the model comparison; the second increment's design; the A and B frameworks; Finchain's
M5 document alignment.

## 31. The on-chain path of the first production increment (release 0.2.9)

### 31.1 What this revision is

Release 0.2.9 carries out P101, moved here from 0.2.7 by section 30.1: the profile's acceptance
path on chain, the module that records its receipts, the audit that re-decides them, the
reference demander and worker, the rehearsal with the stand-in, and the copies, validation and
mapping of the pinned ERC-8506 schemas (P59). It is the first release since 0.1.6 that adds
contracts: two, beside the frozen set, which is untouched - `GenesisPolicyV2`, `GenesisLedgerV2`,
`TenderAdapter8414V2`, `AuditV1`, the seed sources and the guard are byte for byte those of
`e49dcf8`, their builds and the compiled interfaces included, and the ledger's rules for task
units (`ledger-v2.md` 7) are used as they were built, not changed. Nothing is deployed on a
public chain by this release: the two contracts enter a deployment through
`scripts/deploy-inference.js` under an operation package of its own, when the owner rules on
acceptance 1 (`production-increment-1.md` 2).

The comparison that section 5 of the increment plan called for was made. The World's hashlock
verifier settles a submission whose hash equals a hash the demander committed; the submission's
`resultHash` is therefore the answer's hash, readable before any commitment of the worker, and
whoever submits it first is its fulfiller (P94). It cannot carry a commitment before the reveal.
The profile therefore has a verifier of its own, `InferenceVerifierV1`, which the tender names
as its acceptance authority and which the ERC-8414 contract calls inside `settleFulfillment`
(v3 of the standard's reference contract, the one pinned). The route is as section 4 of the
plan states it, with the commitment strengthened by the chain, the tender contract and the
tender (P108). `specs/g1.inference/1/commitments.md` defines every hash of the path.

Two things the rehearsal showed are recorded as they are. First, the reference ERC-8414 contract
holds one bounty in escrow for every pending submission: a demander who lets several workers
commit to one fixture funds that many bounties (`demand --completions`), and one of them is
paid; this is the standard's protection against more pending deliveries than the vault can
pay, and the profile does not work around it (P111). Second, the ledger's caps apply to the
profile's receipts as to any G1 receipt: in the rehearsal the second delivery of the same pair
in one epoch was recorded as a whole task unit and measured, and not subsidized under the pair
cap of the R2a parameters (reason 9). That is the parameters' rule and not a defect; a
production run sizes its caps in its own parameter version.

| Built | Where | Evidence |
| --- | --- | --- |
| The verifier: configure once per tender by its owner, before any delivery; a reveal in its window that opens the commitment, proves membership and states the envelope; settlement by the reference, refusal on the record for a mismatch, refusal of a silent delivery | `contracts/v2/inference/InferenceVerifierV1.sol`, `MerkleV1.sol` | L87 to L91 |
| The module: a receipt for a settlement by the profile's path alone, the worker's envelope hash required, the unit from the proofs against the version's roots, direct or under the owner's permit | `contracts/v2/inference/InferenceModuleV1.sol` | L89, L92 to L95 |
| The audit's re-decision of the path from the chain: outcome, machine settlement, the three timings against the deadlines, the commitment recomputed from the reveal transaction's input, the unit from the confirming transaction's proofs; carried in the record of `pouw audit` | `client/lib/audit2.js`, `report2.js` | L96, the rehearsal's part 5 |
| The deployment of the profile beside a v2 deployment: both contracts from `build/v2`, the version registered with the roots, the set's committed form published, a manifest that extends the deployment's | `scripts/deploy-inference.js`, `client/lib/manifest2.js` (`profiles`, `extends`), `pouw verify` | the rehearsal's part 5 |
| The reference demander, worker and settling party, as a library and as `pouw inference demand`, `commit`, `reveal`, `decide`, `confirm`, `read` | `client/lib/inference/chain.js`, `cli.js`, `commit.js` | the rehearsal's part 5 (acc-3 at the command line) |
| The rehearsal's part 5 with the deterministic stand-in: 11 checks, record schema `finchain-pouw.local-run/6` | `scripts/local-run.js` | `evidence/` |
| ERC-8506: the four schemas copied byte for byte with NOTICE and SHA256SUMS; the validator extended to `$defs`, local `$ref`, `allOf`, `oneOf`, `not`, `if`/`then`/`else`; the mapping of 4.2 as two Unit records and a Grade, written and validated for the stand-in; the Source's vocabulary and the Receipt's two members as formats | `specs/erc-8506/2b62b617/`, `client/lib/jsonschema.js`, `client/lib/inference/erc8506.js`, `scripts/erc8506-records.js`, `specs/g1.inference/1/erc-8506/` | L97 to L99 |

### 31.2 Proposals

| Id | Proposal | Where |
| --- | --- | --- |
| P108 | The ERC-8414 submission is the commitment: its `resultHash` is `keccak256(abi.encode(COMMIT_DOMAIN, chainId, taskContract, tokenId, contentKey, worker, keccak256(canonical answer), salt))` with `COMMIT_DOMAIN = keccak256("finchain-pouw.inference.commit/1")`. The reveal and the reference are both made on chain, the answer bytes in the reveal's event and the reference bytes in the settlement's; equality is of canonical bytes. The order `submittedAt <= commitDeadline < revealedAt <= revealDeadline < decidedAt` is enforced by the verifier on the chain's clock, and the audit re-decides it from the chain | `commitments.md` 3 to 7; L89 to L91, L96 |
| P109 | A tender of the profile is configured once, by its owner, before any delivery, with the verifier as its acceptance authority, a root that is not zero, `now < commitDeadline < revealDeadline`, a `judgmentWindow` of at least `revealDeadline - now` and a `settleBy` of zero or after the reveal deadline; the demander sets `submitBy` to the commit deadline. A tender that does not meet this is not of the profile and is refused at configuration | `commitments.md` 7; L88 |
| P110 | The worker states its envelope's hash at the reveal and the module records a confirmation only with that hash; a demander's confirmation that states another envelope is refused (`EnvelopeNotTheWorkers`). A judge's acceptance, however it came about, is not a settlement by the profile's path and gets no receipt (`NotSettledByTheProfilePath`); the work fact remains open to anyone | `commitments.md` 4, 6; L89, L92 |
| P111 | The verifier checks the reveal's proof against the tender's root and the module checks the confirmation's proof against the version's root; a delivery in the tender's tree and not in the version's settles and is recorded as not a task unit. A tender takes as many pending commitments as the demander funds bounties for (`--completions`), the reference contract's escrow rule being kept | `commitments.md` 2; L89, L94; the rehearsal's part 5 |
| P112 | The profile enters a deployment of ledger v2 beside it: `deploy-inference.js` deploys the two contracts from `build/v2`, registers the version with the set's root and the issuers' root for an epoch not begun, publishes the set's committed form, and writes a manifest that names the deployment's contracts, the two new ones under `contracts` and `code`, the version under `profiles.g1.inference` with the set's file and SHA-256, and the deployment it extends under `extends`; the deployment's own manifest is not changed. `pouw verify` with the new manifest checks the two contracts' code, their wiring, the version in force with its roots and the ERC-8506 pin; the older manifest still audits the module's receipts, since the audit reads the module from the chain | `ledger-v2.md` 13.4; the rehearsal's part 5 |
| P113 | The audit re-decides a receipt of the inference module from the chain: the verifier's outcome `SETTLED`, the submission machine-settled, the three timings within the deadlines, the answer hash equal to the reference hash, the content key and the envelope hash those of the reveal, the commitment recomputed from the reveal transaction's input and compared with the submission's result hash (`recomputed-from-the-reveal-transaction`; `reveal-through-a-contract` and `no-reveal-transaction` are the other states), and the unit expected from the confirming transaction's proofs against the version's roots compared with the unit recorded; `complete` requires all of it | `ledger-v2.md` 13.4; L96 |
| P114 | The ERC-8506 pin is carried out as the plan stated: the four schema files copied byte for byte under `specs/erc-8506/2b62b617/` with NOTICE and SHA256SUMS, their hashes held in the client and refused when they differ; the validator enforces the keywords those schemas use and still refuses any other; the two Unit records and the Grade of 4.2 are written by `erc8506-records.js` for one execution object and validated, the stand-in's records committed under `specs/g1.inference/1/erc-8506/` and labelled as the stand-in's; a model's records are written when a model is chosen. The Source's vocabulary and the Receipt's two members are taken as formats and no Source or Receipt record is written. The pin is one of `pouw verify`'s checks | `production-service.md` 4.2; L97 to L99 |
| P115 | The `pouw inference` steps are each one call with a record of their own (`finchain-pouw.inference-run/1`, `inference-read/1`): the commit's record holds the worker's salt and the envelope and is what the reveal is made from, with the published set given again and held to the SHA-256 the record names; the envelope alone is written apart for the demander; a confirmation exits 0 whenever the ledger recorded a receipt, its eligibility in the record; a read exits 3 while the delivery is undecided. A record names a file by its name and its SHA-256, never by a path of the machine that ran (a path says where a file lay, which no reader can check, and names an environment that is nobody's business). The steps take no `--round`: a round file fixes a tender of `g1.tender` | `ledger-v2.md` 13.4; the rehearsal's part 5 |

### 31.3 What was checked before delivery

| Check | Result |
| --- | --- |
| The tests | 212 pass, none fails: L87 to L96 new in `v2.inference`, L97 to L99 new in `erc8506`, L83 extended with the validator's new keywords, the build boundary extended to the two contracts |
| The rows L1 to L99 | every row has a passing test that carries its id |
| The contracts of the ledger, the builds and the compiled interfaces | byte for byte those of `e49dcf8`; two contracts added beside them, built by the v2 compiler from v2 sources, legacy pipeline (`build/v2/InferenceVerifierV1.json`, `InferenceModuleV1.json`, `build-record.json`) |
| A clean copy | `npm ci`, `npm run local-run`: 83 of 83 checks, the new part 5 included; its record is named in `evidence/README.md` |
| The changes that should break the tests | 26 new ones, M266 to M291: 25 killed, three of them (M274, M288, M290) only after the cases they found missing were added to L91, L83 and L97; M284 withdrawn as equivalent on any chain a correct module wrote - the audit's expected unit equals the stated one there, and L96 holds the derivation through `member` and `named` instead |
| The documents | no reference to an undefined id; no line over the width; no Chinese; no attribution |
| After the first upload (main `37c2cda`) | the walk found two fields of the evidence record naming files by an absolute path of the machine that ran the rehearsal, written by the new `demand` and `commit` records; corrected the same day (P115: name and SHA-256, never a path), the rehearsal rerun from a clean copy, and the record replaced in a second upload. Nothing else differed |

### 31.4 Recorded, not adopted

As 30.4. The deployment of the profile on Finchain Sepolia, the choice of the model and the
counting version are the owner's rulings (acceptance 1, P92); nothing here anticipates them. The
rehearsal's records are evidence of the path with a stand-in and of nothing a model did.

### 31.5 What comes next

The review of this release; the model comparison package; the second increment's design; the A
and B frameworks; the alignment document with Finchain's milestone for the AI-chain-node phase,
under the name the owner gives it.

## 32. The operation package of the profile on Finchain Sepolia (release 0.3.1)

### 32.1 What this revision is

Release 0.3.1 prepares round I1: the `g1.inference` profile added beside the R2b deployment on
Finchain Sepolia and worked for one epoch with the stand-in (`docs/inference-operation.md`). It
adds no contract and changes none; the builds of 0.2.9 are those the package fixes by hash. What it
adds is the tooling the round needs and that a public chain asks for: an acceptance set made with
fresh salts on the operator's host and kept off the repository, the steward's admissions,
declarations and funding in the same planned deployment, and a plan that names the set by name and
SHA-256 rather than by a path. The round is the owner's to rule on; nothing in this release sends a
transaction on a public chain.

| Built | Where | Evidence |
| --- | --- | --- |
| The acceptance-set maker: synthetic documents of the task class with invented names, each reference checked against its own document by C1 to C3 before anything is written, a salt each from the operating system, the file outside the checkout with mode 0600 and never over a file | `scripts/make-acceptance-set.js` | L100 |
| `deploy-inference.js --admit name:operator,... --fund name:eth,...`: the steward's admissions and declarations from the next epoch and its funding of the round's keys, planned and journaled with the deployment; the plan names the set by name and SHA-256 | `scripts/deploy-inference.js` | the rehearsal's part 5 |
| The operation package of round I1: the roles and keys (no FOGA, cell, OG or chain deployer key), the transactions with measured gas, the read-only preflight, the steps, the acceptance table, what goes wrong | `docs/inference-operation.md` | review |
| An open way to put a model behind the worker: a provider configuration (`finchain-pouw.provider/1`) of kind `chat-completions` (the request shape most hosted providers and local model servers accept) or `stand-in`, the key read from the environment variable it names and refused when written in it; the request is the profile's published input; the answer and the provider's reported usage come back, with the cost at a stated price | `client/lib/inference/provider.js`, `specs/g1.inference/1/providers/` | L101 |
| A run of a fixture set through one or more providers: per delivery the verdict of C1 to C3, reported usage, latency and cost, side by side, with no ranking drawn | `scripts/model-run.js` | L101, a stand-in run on the development set |

### 32.2 Proposals

| Id | Proposal | Where |
| --- | --- | --- |
| P116 | Round I1 runs on E05 with round R2b's steward and three keys made for it (`inf-demander` under operator 3, `inf-worker` under operator 4, `inf-settler`), extends the R2b deployment without changing it, and works three fixtures with the stand-in - two settled, one refused - in the epoch after the deployment; the stand-in's answers are written by the operator who holds the set, and every envelope names the stand-in. Advisor review and owner adoption pending | `inference-operation.md` |
| P118 | Models are compared lightly: the market is young and models differ widely, so the repository offers an opening any model can come through (the common chat-completions request shape and the stand-in; another shape is added as a kind when a provider needs one) and a side-by-side record, and does not build a benchmark or rank providers. The choice of the model for acceptance 1 stays the owner's. Advisor review and owner adoption pending | `provider.js`, `model-run.js` |
| P117 | An acceptance set for a public round is made on the operator's host by `make-acceptance-set.js`, never committed and never pasted before the reveals close; its committed form is published by the deployment and the set itself may be published with the evidence once the references are on chain | `inference-operation.md` 6 |

### 32.3 What was checked before delivery

| Check | Result |
| --- | --- |
| The tests | 214 pass: L100 and L101 new |
| The rehearsal | 83 of 83, part 5 now deploying the profile with an admission and a funding, its plan holding no path |
| The documents | no line over the width; no Chinese; no attribution |

### 32.4 After the first run of a hosted model (release 0.3.2)

The owner ran `model-run.js` on E06 with a hosted model through the chat-completions kind, on the
development set: five of six accepted; the sixth, the memorandum with no payment and no issuer,
rejected by C3 (the amount and the parties differ from the reference) after passing C1 and C2.
That is the checks doing their work, not a defect. The run showed three things the opening
needed, added in this release:

| Built | Where | Evidence |
| --- | --- | --- |
| `requestExtras` in a provider configuration: further request members a provider takes (where its reasoning goes, another name for the output limit), sent as given; the model, the messages and the stream setting cannot be replaced through it | `client/lib/inference/provider.js` | L101 |
| The provider's finish reason in every answer, so a truncated reply is told from a wrong one | `provider.js`, `model-run.js` | L101 |
| The delivered text in the run record (`finchain-pouw.model-run/2`), so a rejection can be read afterwards | `scripts/model-run.js` | review |

The model's identity, its price and the run record stay on the owner's host; nothing of the
provider's account enters the repository. The tests: 214 pass.

## 33. Round I2's tools, and a commitment that kept no salt (release 0.3.3)

### 33.1 What this revision is

Release 0.3.3 prepares round I2, acceptance 1 with the owner's model on Finchain Sepolia
(`docs/inference-operation.md` 10), and corrects a defect of 0.3.2 that the rehearsal of round
I2's shape found before round I1's step 4 was run.

The defect. `pouw inference commit` sent the commitment and only then built the envelope and the
record. A record carries no number with a fraction (RFC 8785 with integers only), and the record
held the answer as an object: an answer whose amount had cents - as most fixtures of a made set
have - failed after its transaction, so the salt was never written and the commitment could not
be opened. The development fixtures the rehearsal used through the command line had whole or
null amounts, so 0.3.1 and 0.3.2 passed. Now the envelope and the record are built and sealed
once before the transaction with the next submission id; the record holds the answer as its
canonical text; and a failure after the transaction states the salt and the answer hash in its
message. No transaction of round I1 was affected: its deployment does not commit, and steps 4 to
7 are run with 0.3.3.

| Built | Where | Evidence |
| --- | --- | --- |
| `deploy-inference.js --add-version`: a new version of the profile on the module a manifest names, with a new set, nothing deployed, the earlier versions listed under `previous`; refused on a manifest without the profile | `scripts/deploy-inference.js` | the rehearsal's part 5b |
| The worker's model step: one fixture of the published set to a provider, the delivered text as the answer file and a supply file (`finchain-pouw.supply/1`) - external service, the model requested and the one the reply names, the finish reason, the provider's reported counts, who funds the service, the cost at a stated price as a decimal string - with C1 and C2 printed | `scripts/model-answer.js` | part 5b |
| The commit: built and sealed before its transaction; the answer as canonical text in its record; an answer that is not one JSON object, a supply file of another schema, a counter named in a file, and `--stand-in` with `--supply` refused before anything is sent | `client/lib/inference/cli.js` | part 5b |
| The rehearsal's part 5b: a new version, two tenders answered through a chat-completions model server on the host, one with a fractional amount, settled, confirmed and audited; 87 checks, the record schema unchanged | `scripts/local-run.js` | `evidence/` |

### 33.2 Proposals

| Id | Proposal | Where |
| --- | --- | --- |
| P119 | A used acceptance set is replaced by a new version of the profile on the same module, registered for an epoch after the last confirmation under the version it replaces; a manifest lists the versions it replaced under `previous` | `inference-operation.md` 10 |
| P120 | Round I2 runs on E05 with round I1's keys; the model's key is entered into the session and written nowhere; the worker sees the published set only; every envelope states an external service and the provider's reported generation, the public counts being the stand-in counter's; acceptance 1 holds when at least one model delivery is settled and recorded and the epoch's audit is complete, the number settled being recorded as it is. Advisor review and owner adoption pending | `inference-operation.md` 10 |
| P121 | A step that sends a transaction whose aftermath must be recorded builds and checks that record before sending, and states what it must not lose in its error when the aftermath fails | `cli.js` |

### 33.3 What was checked before delivery

| Check | Result |
| --- | --- |
| The tests | 214 pass |
| The rehearsal | 87 of 87 from a clean copy |
| The documents | no line over the width; no Chinese; no attribution |

## 34. Round I1, and the request id of an envelope (release 0.3.4)

### 34.1 Round I1 on Finchain Sepolia

Round I1 (`docs/inference-operation.md`) was run on E05 on 2026-12-01 and 2026-12-02; its records
are in `evidence/i1/`, each the host's file byte for byte. The facts:

| Step | Fact |
| --- | --- |
| Preflight, 2026-12-01 | the R2b deployment verified at finalized block 868824 (client 0.3.2); the steward's 0.01598 ETH not covering the 0.017 ETH it forwards. The owner kept the package's funding as written and deposited 0.5 ETH from Sepolia through the OptimismPortal; the check then said covered |
| Deployment, 2026-12-01 20:39Z | `scripts/deploy-inference.js` of release 0.3.2: ten transactions in blocks 871455 to 871464; the verifier `0x3471398200911efe407CdDb458f0D128dCdD0114` and the module `0x5C11bEF622205716423a3A436f15283405404Db0`, read back as built; version 1 of the profile from epoch 33 |
| Run, 2026-12-02, release 0.3.3 | tenders 10, 11 and 12 demanded at 07:21Z, committed at 07:29Z before their deadlines, revealed at 07:42Z, decided at 07:53Z: 10 and 12 settled, 11 refused, reason mismatch, its reference revealed; receipts 6 (eligible) and 7 (pair cap), each a whole task unit, in epoch 38 |
| Seal and audits | epoch 38 sealed in block 894839; audited at finalized block 894924 with the profile's manifest and with the R2b manifest: each `ok`, agreeing, complete, each receipt's path re-decided and its commitment recomputed from the reveal transaction, the same result hash |

The executor records that the conditions of the acceptance table (`inference-operation.md` 7)
are met by these records (`evidence/i1/README.md` 4). The acceptance of the round is the
advisor's and the owner's: advisor review and owner adoption pending (A66).

The funds check was first run with 32,768 bytes for each of the steward's ten transactions, an
upper bound for ten deployments; the two deployments carry 9,116 and 8,554 bytes of code and the
other eight a few hundred bytes. The package now says so (`inference-operation.md` 4). The
shortfall was not the estimate's: the balance was below the value forwarded.

### 34.2 The tender ids of the operation package

Steps 4, 6 and 7 read a tender's id from its demand record with
`node -e 'console.log(require(process.argv[1]).tokenId)' $O/demand-$f.json`. With `$O` a path
relative to the checkout, Node resolves `out/...` as the name of a module and fails: the first
commit loop sent nothing, and the commitments were made with the ids 10, 11 and 12 given by hand,
within the deadlines. The package now reads each record with `fs.readFileSync` and `JSON.parse`,
which take a relative path; the command was run against a copy of a demand record of the round
at a relative path.

### 34.3 The request id of an envelope

The defect. `pouw inference commit` named in the envelope the request id of a supply file, or
none (`0x00...00`) without one. The stand-in's commit has no supply file, and the supply file of
`scripts/model-answer.js` carries no request id: every envelope made at the command line named
none. A request id is fixed by the demander before the first attempt, and the tender's task
binding cites it (`production-service.md` 4.1); the demand record holds it with the task document
the tender binds. The rehearsal built the envelopes of its in-process tenders with the demand's
request id and did not check the command line's, so 0.3.1 to 0.3.3 passed.

Round I1's three envelopes name none. They are kept as they were made, and their hashes are those
receipts 6 and 7 hold; a reader of round I1 takes each request id from the demand record, whose
task document hashes to the task hash its tender binds (checked for all three).

The correction. The commit takes `--task`: the tender's task document, or the demander's record
that holds it. Before anything is sent its canonical hash is held to the task hash the tender
binds and its content key to the fixture's; the envelope names its request id, and the record
names the file by name and SHA-256 with the request id. A supply file that names a request id is
refused.

### 34.4 Built

| Built | Where | Evidence |
| --- | --- | --- |
| Round I1's records and index; its manifest as `deployments/finchain-sepolia-i1.json` | `evidence/i1/`, `deployments/` | the records |
| `boundTaskDocument`: a task document taken only as the tender binds it | `client/lib/inference/chain.js` | row L102 |
| The commit's `--task`; the request id from it; a supply file's request id refused | `client/lib/inference/cli.js`, `client/pouw.js` | the rehearsal's parts 5 and 5b |
| The rehearsal: the command line's envelope names the demand's request id; another tender's task document refused with nothing sent and no record; part 5b's envelopes name theirs. 88 checks, the record schema unchanged | `scripts/local-run.js` | `evidence/` |
| The operation package: the tender ids read by a relative path, `--task` in steps 4 and I2-3, the data fee of the funds check, round I2 on the committed manifest | `docs/inference-operation.md` | 34.2 |

### 34.5 Proposals

| Id | Proposal | Where |
| --- | --- | --- |
| P122 | A worker's envelope names the request id of the task document its tender binds, held to the tender's task hash before anything is sent; no other source states it | `cli.js`, `chain.js` |

### 34.6 What was checked before delivery

| Check | Result |
| --- | --- |
| The tests | 215 pass: L102 new |
| The rehearsal | 88 of 88 from a clean copy |
| The round I1 records | each file's SHA-256 that of the archive's, which is the host's; every hash a record states recomputed; each envelope's hash its commitment record's and its receipt's; no path of a machine, no key |
| The documents | no line over the width; no Chinese; no attribution |

## 35. Round I2's first attempt, and a round in one process (release 0.3.5)

### 35.1 The first attempt

On 2026-12-02 the owner ran round I2 (`inference-operation.md` 10) on E05 with release 0.3.4.
Version 2 of the profile was registered from epoch 40 (blocks 896643 to 896645) and `pouw
verify` showed it planned and not yet in force at a block of epoch 39. In epoch 40 tenders 13 to
17 were demanded and answered by MiniMax-M3.1-Flash through the owner's provider configuration
on E05 (the configuration of E06, its key read from `MINIMAX_API_KEY`); each answer passed C1 and
C2 and each was committed before its deadline, the envelopes naming their demands' request ids.

The reveals were not sent. The block of commands for step I2-4 was typed in a shell that no
longer held the round's variables, and that block ran nothing; by then the reveal windows had
closed (12:07:42Z to 12:08:40Z), and the judgment windows closed about an hour later. No delivery
was decided, no reference revealed and no receipt made. The set, version 2 and its root stand.

The executor's package asked a person to be at the terminal at two moments fifteen minutes
apart, after a model step and a set of commitments that took two minutes; a round of the
profile depends on clocks the verifier enforces, and nothing else needs a person in between.

### 35.2 What the envelopes of 0.3.4 and earlier say about stand-ins

An envelope whose counter was the stand-in counter carried one statement, that the counter and
the supply are stand-ins and that no model produced the output. With a model behind the worker
the counter is still the stand-in counter (no tokenizer is named), so the statement was false
for every model delivery: the five envelopes of the first attempt, and the two of the
rehearsal's part 5b. They are kept as they were made; their supply section is right
(`external-service`, the provider, the model named, the reported usage).

### 35.3 Built

| Built | Where | Evidence |
| --- | --- | --- |
| `scripts/inference-round.js`: a round in one process - for each fixture the tender, the model's answer and the commitment, then the reveals once the chain's time has passed the commit deadlines, the decisions once it has passed the reveal deadlines, the confirmations of the settled deliveries; each step the command a person would type, with its record; every input checked before the first transaction; a record of the round naming no path | `scripts/` | the rehearsal's part 5c |
| `pouw inference recover`: the pending deliveries of a tender whose judgment window has closed released, the tender cancelled by its update authority, the escrow reclaimed; refused with nothing sent while a delivery can still be decided | `client/lib/inference/chain.js`, `cli.js`, `client/pouw.js` | part 5c |
| The envelope's statements, one for the counter and one for the supply; the check takes the old single statement only with a stand-in supply | `client/lib/inference/envelope.js` | row L74, parts 5 to 5c |
| The operation package's section 11: the first attempt's facts, the variables in a file, the escrow recovered, the round under nohup, the seal and the audit | `docs/inference-operation.md` | 35.1 |

### 35.4 Proposals

| Id | Proposal | Where |
| --- | --- | --- |
| P123 | A round of the profile is run by one process that waits for the verifier's deadlines read from the chain; a person starts it and reads its record, and is not needed between its first transaction and its last | `scripts/inference-round.js` |
| P124 | An envelope states each stand-in for itself: the counter's statement when the counter is a stand-in, the supply's when the supply is | `envelope.js` |

### 35.5 What was checked before delivery

| Check | Result |
| --- | --- |
| The tests | 215 pass |
| The rehearsal | 91 of 91 from a clean copy |
| The documents | no line over the width; no Chinese; no attribution |

## 36. Two views for showing the work (release 0.3.6)

For the owner's presentation of 2026-12-03 to his company, two read-only scripts:
`scripts/chain-watch.js` prints each block of one or more chains as it is made - number, time,
transactions, gas, the seconds since the block before - with the safe and finalized heads behind
it, by default for
Finchain Sepolia and the Finchain mainnet through their public endpoints; `scripts/pouw-live.js`
prints where a PoUW deployment of ledger v2 stands, read from the chain at the latest block: the
current epoch and when it ends, the profiles in force, every epoch since genesis with its
receipts, GMU measured and subsidized, budget in test points and whether it is sealed, and, from
a round's record, its tenders. Neither holds a key or sends anything. The rehearsal runs both
(part 5c); 92 checks.

## 37. Round I2 (release 0.3.7)

Round I2 (`inference-operation.md` 10, 11) ran on E05 on 2026-12-02; its records are in
`evidence/i2/`, each the host's file byte for byte. The facts:

| Step | Fact |
| --- | --- |
| Version 2, 10:39Z | registered on round I1's module from epoch 40 with the five-fixture set's root (blocks 896643 to 896645); verify in epoch 39 shows version 1 still in force, and at a finalized block of epoch 45 every check passes |
| The provider on E05 | the owner's configuration of E06 (`minimax`, `MiniMax-M3.1-Flash`, the key from `MINIMAX_API_KEY`); the development set six of six accepted |
| First attempt, epoch 40 | tenders 13 to 17 answered by the model and committed, never revealed (35.1); escrow recovered at 14:54Z with round I1's tender 11 |
| Second attempt, epoch 41 | `scripts/inference-round.js` from 14:55:52Z to 15:27:15Z: tenders 18 to 22 answered by the model, committed, revealed, all five settled by the reference, receipts 8 to 12 (8 eligible, 9 to 12 under the pair cap), each envelope naming its demand's request id and stating only the counter as a stand-in |
| Seal and audits | epoch 41 sealed in block 916777; audited at finalized block 926220 with the version's manifest and with the R2b manifest: each `ok`, agreeing, complete, each path re-decided, the same result hash |

This is the profile's first round in which a model produced the answers that the reference
settled: each of the five answers, canonical, is byte for byte its reference. The executor records
that the conditions of the acceptance table (`inference-operation.md` 10) are met by these records
(`evidence/i2/README.md` 4). The acceptance of the round is the advisor's and the owner's: advisor
review and owner adoption pending (A66).

Release 0.3.7 adds the records and their index, and the manifest of version 2 as
`deployments/finchain-sepolia-i2.json`. No code changed; the last rehearsal is that of 0.3.6
(`evidence/local-run-20261202T171905Z.json`), whose sources are the code of this release, the
version field of `package.json` and its lock file aside.

## 38. Phase 1 on the mainnet: the operation package (release 0.3.8)

### 38.1 What the package carries out

A90 sends PoUW to the Finchain mainnet once the tests on Finchain Sepolia are done; A91 says how.
`docs/mainnet-operation.md` is the package: new keys on E05, the steward funded once from the
chain deployer on the Mac mini, the ERC-8414 contract, ledger v2 from
`deployments/finchain-mainnet-p1.config.json` with the parameters round R2b used from its epoch 1,
the `g1.inference` profile from epoch 0 with a fresh acceptance set, a round of five tenders by the
round runner at 0.0001 ETH, a G0 job in epoch 1, both epochs sealed and audited. The demander and
the worker are declared under operators 3 and 4, as in rounds I1 and I2; all keys are the owner's,
and the deployment's labels say `controlled-self-test` and `test-points`.

On 2026-12-02 `scripts/chain-watch.js` showed the mainnet's public endpoint about twelve hours
behind the clock, its safe head equal to its latest: host B served what it had derived from L1
and nothing the sequencer had made since. A deployment through it would wait for its receipts as
long. The package reads the state of both nodes first, without changing anything, and runs through
the endpoint that host B forwards transactions to when the public one is behind (P127). The audits
of record wait for the finalized block, however far behind it is; the G0 job, which must be sent
within its epoch, reads at the latest block, and says so.

### 38.2 The ERC-8414 contract

The covenant World's TaskToken on Finchain Sepolia was deployed by FOGA's bundle from the standard's
repository at commit `b3da62e`; this repository holds byte-for-byte copies of its six files under
`contracts/vendor/erc8414`, so far as test fixtures only. Compiled the way the standard's
repository compiles them - its `foundry.toml`: solc 0.8.24, the optimizer at 1 run, the default
EVM version cancun, the metadata hash ipfs, the files under their paths in that repository - the
copies give the World's runtime code byte for byte, code hash `0xc574b660...a2aa`, which the R2b
manifest records. `scripts/build-erc8414.js` makes that build with the kernel's pinned compiler
package and writes `build/erc8414/` with a record of its own; the builds under `build/` and
`build/v2/` are not made again. The build is this repository's own, made from the standard's
source: no build product of FOGA or of another repository is copied into this one.

### 38.3 Built

| Built | Where | Evidence |
| --- | --- | --- |
| The ERC-8414 build and its record: compiler, settings, the source's commit and file hashes, the code hash and the contract whose code it reproduces | `scripts/build-erc8414.js`, `build/erc8414/` | row L103 |
| `scripts/deploy-task-token.js`: the contract deployed from that build by the steward, planned before anything is sent, journaled, read back at its block - the code against the build, the name and the symbol, the start of its history - and recorded | `scripts/` | row L103; the rehearsal's part 6 |
| `scripts/deploy-v2.js --task-token`: the record's contract, block and transaction as the deployment's ERC-8414 contract; refused when the configuration names one too, when the record is of another chain, when its read-back failed | `scripts/deploy-v2.js` | part 6 |
| The mainnet configuration: one parameter version, the two built-in profiles, two keys under operators 3 and 4 | `deployments/finchain-mainnet-p1.config.json` | part 6 |
| Off a test network, the envelope states that the bounty is real value moving between the owner's keys, an internal transfer and never income; the check finds it missing | `client/lib/inference/envelope.js` | row L104 |
| The chain reading says how old the endpoint's latest block is, and flags an endpoint more than two minutes behind | `scripts/lib/reading.js`, `scripts/chain-reading.js` | 38.1 |
| The rehearsal's part 6: the package's sequence on a deployment of its own, six checks, and the gas and the largest transaction of each key, which the package's cost table and funds checks use | `scripts/local-run.js` | `evidence/local-run-20261203T115220Z.json` |
| The vendor notice: the copies are deployed, as this build, on a chain that has no ERC-8414 contract | `contracts/vendor/erc8414/NOTICE` | 38.2 |
| The operation package | `docs/mainnet-operation.md` | A91 |

### 38.4 Proposals

| Id | Proposal | Where |
| --- | --- | --- |
| P125 | On a chain without an ERC-8414 contract, a deployment deploys the standard's reference contract from a build of this repository whose runtime code is that of the contract the protocol was tested against, and names it by the record of that deployment | `scripts/build-erc8414.js`, `scripts/deploy-task-token.js`, `scripts/deploy-v2.js` |
| P126 | Off a test network, an envelope of a controlled fixture states that its bounty is real value moving between keys of one owner, an internal transfer and never income | `envelope.js` |
| P127 | Before a key sends on a chain, the endpoint's latest block is read with its age; an endpoint behind the chain is not used to send, and no node is changed to make it current | `scripts/chain-reading.js`, `mainnet-operation.md` |

### 38.5 What was checked before delivery

| Check | Result |
| --- | --- |
| The tests | 219 pass |
| The rehearsal | 98 of 98 from a clean copy, each source file's SHA-256 that of the delivered file |
| The documents | no line over the width; no Chinese; no attribution |

## 39. The post-quantum round (A92)

### 39.1 What it is

On 2026-12-02 the US Office of the National Cyber Director, the NSA and CISA stated that frontier
AI companies had disclosed findings that affect some cryptography in use, assessed them as no
immediate and widespread threat, and urged a faster move to post-quantum cryptography; the same
day the Ethereum Foundation set itself the goal of a post-quantum Ethereum before the end of 2027,
without an activation date. The owner opened a round to leave Finchain an opening for that
migration, so that it can follow the first wave once the schemes are settled, without a fork after
the Tokenomics is designed.

The round prepares; it changes no running contract, chain or key. Its premise is cryptographic
agility: the scheme that authorizes an account or a party can be replaced, and what was earned
under the old one carries over. No post-quantum scheme is assumed to be safe for good, since the
findings of 2026-12-02 were of classical cryptanalysis aided by AI, not of a quantum computer.

### 39.2 What Finchain can open alone

| Layer | Today | Who changes it |
| --- | --- | --- |
| Participant and holder accounts: PoUW parties, FOGA cells, future token holders | ECDSA keys, or contract accounts answering ERC-1271 | this project, in contracts |
| PoUW, FOGA and future incentive contracts | `ecrecover` for accounts without code, ERC-1271 for accounts with code | this project |
| The chain's operating keys: unsafe-block signer, batcher, proposer, challenger, L1 owner | ECDSA | rotation by this project; a new scheme with the OP Stack, through a network upgrade |
| Settlement and the bridge on Ethereum | ECDSA accounts, BLS consensus | Ethereum |

What the first two rows change keeps Finchain an OP Stack L2: as long as its batches go to
Ethereum and its disputes and settlement are decided there, the schemes its accounts accept do not
make it an L1. A private change to op-node or to the execution client is ruled out: it would leave
the standard OP Stack and its upgrades. A new scheme changes no balance and no chain id; nothing in
the round needs a token to be reissued.

### 39.3 Constraints found in the code

- Ledger v2 gives an account with code at most 200,000 gas for `isValidSignature`
  (`SIGNATURE_GAS`) and a guard at most 500,000 (`GUARD_GAS`). Both are constants of the build
  deployed on 85422 and on 8454; a verification that needs more is a refusal, whatever gas costs.
  A scheme for the permit path must fit, or the party acts on a direct path, calling an adapter
  itself as `confirm` does. Whether a direct path asks a guard of an account with code is checked
  before the rehearsal.
- Ledger v2 refuses a permit from an account with code, an externally owned account with an
  EIP-7702 delegation included, unless a guard is bound to it.
- An EIP-7702 delegation is authorized by the account's ECDSA key, and that key keeps control: a
  delegation alone retires nothing.
- FOGA's cell account (`contracts/src/FogaCellAccount.sol` of the FOGA repository) answers
  ERC-1271 for ECDSA signatures of 65 bytes only, and a deployed account cannot be upgraded in
  place. FOGA's succession path - an ERC-8004 agent moved to a new account, the old one naming its
  successor, genesis step T9 - is the route to a new verifying account.
- A post-quantum signature is tens to hundreds of times longer than 65 bytes. Its bytes go into
  the batches Finchain posts to Ethereum, the chain's running cost (finchain `docs/mainnet.md`,
  decision 10).
- A migration authorized by the old key is worthless once that key can be forged: the chain cannot
  tell its holder from an impostor. A migration happens while the old credential is trusted, or
  against a recovery credential registered before.

### 39.4 The three items

| Item | Delivers | Accepted when |
| --- | --- | --- |
| PQ-1, the Tokenomics constraint | a design-constraint section of the Tokenomics: entitlements held by address and account; how a holder migrates; how unclaimed rewards, locks and delegations carry over; when an old authorization stops counting; one payout per receipt; the timing rule of 39.3 | the owner adopts it with the Tokenomics |
| PQ-2, the key inventory | for Finchain Sepolia and Finchain mainnet, every key that can change the bridge or upgrade contracts, submit batches, sign unsafe blocks, propose or challenge, or act as a PoUW steward: where it lives, what it can do, how it is rotated and revoked, ranked by the assets and parties its failure would reach; from addresses and configuration only, no key is read | the list is complete against the deployment records of both chains |
| PQ-3, the rehearsal on 85422 | one test party moves to a candidate scheme, does real PoUW work, and rotates its credential | the new authorization does the work; the old one is refused; the party's receipts and entitlements carry over and are claimed once; the verification gas and the L1 data cost are measured |

### 39.5 Status

Adopted on 2026-12-05. The order: PQ-2 before PQ-3, and PQ-3 after phase 1 on the mainnet closes
(38) and after finchain's second operations package. On 2026-12-06 the owner had PQ-2 built at
once, since it reads and changes nothing: it is finchain's `docs/key-inventory.md`, with the same
list in `manifests/key-inventory.json` and the read-back `make key-inventory CHAIN=<name>` of that
repository. The read-back ran on both chains on 2026-12-05 at 16:56 UTC, every holder as recorded
and every role of each chain's deployment intent covered, which meets PQ-2's condition; the
acceptance is the owner's. It found that three
roles can move to a contract account, and so to another scheme, by this project alone - the owner,
the challenger and the PoUW steward - and three cannot: the proposer, checked as the transaction's
origin, the batcher and the unsafe-block signer. On 2026-12-07 the advisor's review found PQ-2's
condition met - eleven holders of eleven on the mainnet and fourteen of fourteen on Finchain
Sepolia, seven roles of seven on each - and recommended its adoption (41.1); the owner adopted it
the same day, closing PQ-2 (A93). Release 0.4.0 builds PQ-3 and runs it on the in-process network
(41.2); PQ-1 is not built. The receipts of
phase 1 on 8454 stay as recorded. Whether a scheme is enabled on 8454, and when, follows the
rehearsal and the upstream releases that can be tested, not a year announced in advance.

## 40. Phase 1 on the mainnet: the run (release 0.3.9)

### 40.1 The facts

The owner ran the package of 38 (`docs/mainnet-operation.md`) on E05 and on the Mac mini on
2026-12-05 and 2026-12-06 with release 0.3.8. Its records are in `evidence/p1/`, each the host's
file byte for byte; the two manifests are `deployments/finchain-mainnet-p1.json` and
`deployments/finchain-mainnet-p1-inference.json`. All times UTC; the genesis is 09:32:41 on
2026-12-05, epochs of two hours.

| Step | Fact |
| --- | --- |
| The endpoint | the public endpoint current, its latest block zero seconds old; every step ran through it |
| The steward's funds | 0.008 ETH from the chain deployer on the Mac mini; COVERED |
| The ERC-8414 contract | `0x027bf3a7fcDD293d440bC9faD09bf62f38830451`, block 719097, from `build/erc8414`: code hash `0xc574b660...a2aa`, that of the Sepolia World's contract; `Finchain PoUW Task`, `PTASK`; three read-backs `ok` |
| Ledger v2 | 11 transactions in blocks 719494 to 719504, ledger `0x86e57747196B4f19E39B790c291643e09320A71D`, pointed at that contract; read back as configured |
| The profile | `g1.inference` version 1 from epoch 0, registered in block 719518 before the genesis with the fresh set's root; the three parties funded with 0.002, 0.001 and 0.001 ETH |
| The check, epoch 1 | `pouw verify` at the latest block, 58 of 58; the parties' funds COVERED |
| The round, epoch 2 | `scripts/inference-round.js` from 13:39:05Z to 14:10:17Z: tenders 1 to 5 at 0.0001 ETH answered by MiniMax-M3.1-Flash, committed, revealed, all five settled by the reference and confirmed; receipts 1 to 5, whole task units, receipt 1 eligible and 2 to 5 under the pair cap |
| The G0 job, epoch 3 | at 15:35Z the worker recomputed epoch 2, agreed and recorded receipt 6, eligible, 10 GMU |
| Seals | epochs 2 and 3 sealed on 2026-12-06 in blocks 759652 and 759653 |
| Verify and audits | `pouw verify` at finalized block 757735, 58 of 58, exit 0; the audits of epochs 2 and 3 at finalized block 763051 with `--require-sealed`, each `ok`, agreeing, complete, no finding, nothing undecided, each path re-decided |
| The model's records | the ERC-8506 unit, grade and claims of the profile with the execution of kind `service-version`, validated against the pin `2b62b617` |

The gas of each key is within a few dozen units of the rehearsal's for the steward, 45,237 more
for the demander and 6,103 more for the worker, of 7.6 and 2.5 million (`evidence/p1/README.md`
10). This is the first time PoUW's settlement path ran on the Finchain mainnet, and the first
time the ERC-8414 contract existed there.

### 40.2 Where the run differs from the package

Two differences, each recorded as it is (`evidence/p1/README.md` 7). The fundings were smaller
than the package's - the steward 0.008 ETH in place of 0.05, the parties 0.002, 0.001 and 0.001 in
place of 0.01, 0.005 and 0.003 - and every funds check found them COVERED. The round ran in epoch
2 and the G0 job in epoch 3, not in epochs 0 and 1: the profile was in force from epoch 0 as
planned, epochs 0 and 1 hold no receipt, and the seals and audits of record are of epochs 2 and 3.
Epochs 0 to 7 share one parameter version and the same budget of 1000 test points, so the
figures are those epoch 0 would have had. The provider configuration `~/pouw-providers/minimax.json`
was written on E05 for the run, with the provider and the model of round I2.

### 40.3 Its state

The executor records that the conditions of the acceptance table (`mainnet-operation.md` 7) are
met by these records, with the two differences of 40.2 (`evidence/p1/README.md` 9). The
acceptance of phase 1 is the advisor's and the owner's. The advisor's review of 2026-12-07 passed
it and recommended its adoption (41.1); the owner adopted it the same day, closing phase 1 (A93).
With finchain's second operations package done, PQ-3's run on 85422 is free to follow.

### 40.4 The `ws` pin

`npm ci --omit=dev` reports a high-severity advisory: `ws` 8.21.0, which `ethers` 6.17.0 takes
exactly, falls in GHSA-37g9-w4hg-h9qr - memory exhaustion through unbounded automatic replies to
pings - for `ws` from 8.0.0 to before 8.23.0. No file of this repository opens a WebSocket: the
client and the scripts read and send over HTTP, so no record was exposed. Release 0.3.9 pins
`ethers`'s `ws` to 8.23.1 through `overrides` in `package.json`, scoped to `ethers`; the
development tools' own `ws` 7.5.14 is untouched, and `npm audit --omit=dev` finds nothing.
`ethers` stays at 6.17.0.

| Id | Proposal | Where |
| --- | --- | --- |
| P128 | A runtime dependency with a published advisory is pinned to a fixed release that is outside the advisory's range, through `overrides` scoped to the package that brings it, and the tests and the rehearsal run with the pin before the release | `package.json`, `package-lock.json` |

### 40.5 What was checked before delivery

| Check | Result |
| --- | --- |
| The archive | its SHA-256 that of E05; 71 entries; no key, no set; every file but `round.log` here byte for byte |
| The records | each figure of `evidence/p1/README.md` read from the records it names |
| The tests | 219 pass with the pin |
| The rehearsal | 98 of 98 from a clean copy with the pin, each source file's SHA-256 that of the delivered file (`evidence/local-run-20261206T105749Z.json`) |
| The documents | no line over the width; no Chinese; no attribution |

## 41. PQ-3 built, and a provider that can be withheld (release 0.4.0)

### 41.1 The advisor's review of 2026-12-07

The owner relayed it on 2026-12-07 with the instruction to begin. Recorded as A66 has it.

| Item | The advisor's finding | Status |
| --- | --- | --- |
| Phase 1 on the mainnet (40) | technically accepted: the 65 hashes of the evidence agree; `pouw verify` 58 of 58; five settled in epoch 2; the G0 recomputation of epoch 3 agrees; both epochs sealed and audited at finalized block 763051; the shift to epochs 2 and 3 and the smaller fundings recorded as they are | recommended adoption; adopted by the owner on 2026-12-07 (A93) |
| PQ-2, the key inventory (39.5) | accepted: 11 of 11 holders on the mainnet, 14 of 14 on Finchain Sepolia, 7 of 7 roles on each | recommended adoption; adopted by the owner on 2026-12-07 (A93) |

Four rulings for PQ-3, which the owner's instruction puts in force for the work:

| Ruling | What it says |
| --- | --- |
| The scheme | ETHFALCON-512, the EVM variant, as the primary; Falcon-512 as NIST submitted it for local correctness and the comparison of gas; ML-DSA in the next round. The source fixed at one commit, its licence notices kept; the exact variant and the gas measured are reported, upstream being experimental, unaudited, and its hash construction changed |
| The role | a worker: a test contract account of a fixed address acts, an outer wallet only relays; the ERC-8414 fulfiller, the worker of the PoUW receipt and the payee of the bounty are all the contract's address |
| The deployment | the PoUW deployment on 85422, used again, with the test account, the verifier and the party's registration added; the direct path is used - the ledger's 200,000-gas cap on a signature and the permit's guard belong to the delegated path; a new question that no receipt has measured |
| The timing | coding and local tests at once; the run on 85422 after the owner adopts phase 1; whether 8454 enables a scheme follows the results |

The acceptance the advisor asks for: after a rotation, the old key signs a fresh authorization,
never used, and is refused; the new key does valid work; the same address still holds the receipts
from before the rotation; a second confirmation of the same work returns the original receipt; the
bounty is paid once; the cost table gives the verification gas, the transaction's gas, the
calldata bytes and the L1 data fee in columns of their own. The advisor also asked that public
templates and manuals be able to withhold the provider, the model and the endpoint (41.3).

### 41.2 PQ-3 on the in-process network

`docs/pq3.md` is the whole of it: the two verifiers vendored under `third_party/ethfalcon` and
built into `build/pq`, the signer `tools/pqsign`, the codec `client/lib/falcon.js`, the account
`contracts/v2/pq/PQWorkAccount.sol` with its build in `build/v2`, and `test/pq3.test.js`. Every
condition of the acceptance above holds on the in-process network: the account works under ECDSA,
moves to ETHFALCON key A while ECDSA is trusted, then to key B; the old key's fresh
authorizations are refused at each step, for the current generation and for the one before; the
receipts of epochs 0 and 1 and the entitlement of epoch 0 are unchanged; a second confirmation
returns the receipt that exists and a second acceptance is refused. An ETHFALCON verification
costs about 1,350,000 gas inside the account and a submission about 1,547,000, against 7,035 and
207,635 under ECDSA; a signature is 1,064 bytes against 65 (`docs/pq3.md` 6). The L1 data fee is
the run on 85422's to measure.

### 41.3 The provider withheld

The records of phase 1 name the provider, the model and the endpoint's host, as every round's
did. Under the principle that a node's intelligence is its own, a provider configuration now says
whether records meant for publication name them: `"disclosure": "withheld"`, with a salt of 32
bytes in `commitmentSalt`. Withheld, each reads `withheld` in the supply file of
`scripts/model-answer.js` (and so in the envelope), in the round's record of
`scripts/inference-round.js` and in the record of `scripts/model-run.js`, which carry instead a
commitment: the SHA-256 of the canonical form of the name, the endpoint's host, the model and the
salt. The supply with everything named, and the commitment's opening, are written to `private/`
beside the records, mode 0600, and stay on the host; an archive of the records leaves `private/`
out (`docs/inference-operation.md` 12). What produced the output - a hosted service - is stated
either way, and a configuration that says nothing writes what every earlier release wrote. The
evidence already published stays as it is, each record byte for byte with its hash.

| Id | Proposal | Where |
| --- | --- | --- |
| P129 | Code of a third party is copied byte for byte under `third_party/<name>`, with its licences, a `NOTICE` naming its repository, commit and licence, and `SHA256SUMS`; a script compiles what is deployed into a build directory of its own with a build record; no contract of the protocol imports it; the tests hold the hashes and the builds | `third_party/ethfalcon`, `scripts/build-ethfalcon.js`, `build/pq`, `test/pq3.test.js` |
| P130 | A record meant for publication names no provider, endpoint or model that the provider configuration withholds; it states the kind of supply and carries a salted commitment to what it withholds, and the named record stays on the host | `client/lib/inference/provider.js`, `scripts/model-answer.js`, `scripts/inference-round.js`, `scripts/model-run.js`, `test/disclosure.test.js` |

### 41.4 What was checked before delivery

| Check | Result |
| --- | --- |
| The tests | 227 pass; the PQ-3 tests also from the recorded vectors with no signer present |
| The vendored files | each as `SHA256SUMS` pins it, each the file of the ETHFALCON commit |
| The builds | `node scripts/build-ethfalcon.js --check` and `npm run export-abi` reproduce what is committed |
| The signer | the reference compiled with ETHFALCON defined reproduces the repository's `ethfalcon512-KAT.rsp` byte for byte; `pqsign` accepts its four ETHFALCON vectors and refuses the four NIST ones |
| The disclosure | a withheld supply file holds no name, host or model; the named one stays in `private/`; a public one is what earlier releases wrote |
| The rehearsal | 98 of 98 from a clean copy, each source file's SHA-256 that of the delivered file (`evidence/local-run-20261206T191246Z.json`) |

### 41.5 The run on Finchain Sepolia (release 0.4.1)

With phase 1 adopted (A93), release 0.4.1 adds `scripts/pq3-run.js`, the operation of PQ-3 on the
R2b deployment (`docs/pq3.md` 7, 8): four steps - `plan`, `keys`, `deploy`, `run` - on E05, the
steward sending three transactions (the relayer's funding, the account's admission and its
operator's declaration), the demander of round I1 three tenders, and a relayer made for the run
everything else. The run takes three epochs one after another and stops, or waits with `--wait`,
where the next one is due; every transaction is journaled when the endpoint takes it and is never
sent twice. Its record holds the checks of 41.1 and the cost table with the L1 data fee of each
receipt.

| Id | Proposal | Where |
| --- | --- | --- |
| P131 | PQ-3 runs on the R2b deployment with keys of its own beside the round's: the steward funds, admits and declares and does nothing else; the demander pays and confirms; a relayer made for the run deploys and relays and authorizes nothing; the old credentials' authorizations are refused by `eth_call` at a block the record names, not by transactions sent to fail; the three phases fall in three epochs one after another, each begun with at least 20 minutes left | `scripts/pq3-run.js`, `docs/pq3.md` 7, 8 |

| Check | Result |
| --- | --- |
| The run, end to end | twice on a development node, from an empty state to the record, every condition holding; the second time with an eligible bounty, so that the entitlement read before the first change was not zero; a further `run` after the record sent nothing |
| The tests | 228 pass |
| The rehearsal | 98 of 98 from a clean copy, each source file's SHA-256 that of the delivered file (`evidence/local-run-20261207T040541Z.json`) |

### 41.6 The run on Finchain Sepolia: the records (release 0.4.2)

The owner ran PQ-3 on E05 on 2026-12-07 with release 0.4.1 and returned its four files by `cat`;
they are `evidence/pq3/`, byte for byte, with an index (`docs/pq3.md` 9). Every condition of the
acceptance of 41.1 holds on them, read at block 1124981. Recorded for the advisor's review; under
A66 the executor records no acceptance.

| The condition (41.1) | What the records show |
| --- | --- |
| After a rotation, the old key signs a fresh authorization, never used, and is refused | after the change to key A, the ECDSA key for generations 2 and 1; after the change to key B, key A for generations 3 and 2; each at the nonce the account was at, refused with `BadSignature` by `eth_call` at blocks 1123574 and 1124977; each signature recovers to the old ECDSA key or verifies under the old Falcon key, and not under the new one |
| The new key does valid work | tender 2 under key A in epoch 102 and tender 3 under key B in epoch 103, submitted, accepted and confirmed; receipts 14 and 15 eligible, the account their worker |
| The same address holds the receipts from before the rotation | receipts 13 and 14 read again at block 1124981, unchanged, the account their worker; the entitlement of epoch 98 read before the first change, unchanged |
| A second confirmation of the same work returns the original receipt | tender 2 confirmed again in block 1124981: receipt 14 returned, none recorded, 15 receipts before and after |
| The bounty is paid once | a second acceptance refused with `TaskToken: not pending`; the account's balance up by three bounties, one per tender |
| The cost table, four columns | `docs/pq3.md` 9: verification gas, transaction gas, calldata bytes and the L1 data fee of each receipt, in columns of their own |

Beyond them, key B's signature was refused when sent again, it verifies under `ZKNOX_ethfalcon`
directly, and the account's nonce counts its five calls and its generation the two changes. One
difference from the plan: the phases fell in epochs 98, 102 and 103, not in three consecutive
epochs. The first process ended while it waited for epoch 99 and was started again in epoch 102;
it resumed from its state, and the journal holds each of the 25 transactions once. The script had
required each phase in a later epoch than the one before, not the next one, and the record's
check, worded "one after another" in release 0.4.1, tested that. No condition of 41.1 asks for
consecutive epochs.

| Id | Proposal | Where |
| --- | --- | --- |
| P132 | PQ-3's three phases fall in three epochs from the admission on, each later than the one before and each begun with at least 20 minutes left, as `scripts/pq3-run.js` always required; P131's "one after another" reads so. A script that waits for epochs or deadlines ignores a hangup itself and in the Node.js processes it starts, and its operation starts it with `setsid` | `scripts/lib/common.js`, `scripts/lib/hangup.js`, `scripts/pq3-run.js`, `scripts/inference-round.js`, `test/hangup.test.js`, `docs/pq3.md` 8 |

For the review:

| Item | Status |
| --- | --- |
| PQ-3 on Finchain Sepolia: every condition of 41.1 holds on the records of `evidence/pq3/` | reviewed by the advisor on 2026-12-08 (42.1); adopted by the owner on 2026-12-11, PQ-3 closed (A95) |
| Whether a scheme is enabled on the Finchain mainnet, which 41.1 makes follow the results | open. What the results give it: a submission under ETHFALCON-512 takes about 7.4 times the gas of one under ECDSA, its verification about 1,350,000 gas; the L1 data fee is under 0.1 percent of a call's fee on this chain; the verification fits the direct path only, the delegated path giving a signature 200,000 gas; the source is experimental and unaudited upstream; ML-DSA is the next round's (41.1). Option A adopted by the owner on 2026-12-11 (A95): no scheme enabled on the mainnet and no date set until the ML-DSA comparison and a security review |

### 41.7 What was checked before delivery

| Check | Result |
| --- | --- |
| The records | the archive put back together from the pasted parts, SHA-256 `c989ab2b199120fe7d4fcaf6c562b70ea47a0162645aff49dc882f57293da6f9`, gzip intact; its four files are those of `evidence/pq3/`; no key, no key file's content, no API key; `run.log` names the host's path of the record in its last line, as a transcript does, and the record names none |
| The records, recomputed | `test/pq3.evidence.test.js`: the code hashes of the account and the verifier those of the builds here; every executed and refused authorization's digest recomputed from the call it names, its signer recovered or verified; the cost table complete with the L1 data fee of each receipt |
| The hangup | `test/hangup.test.js`: with `ignoreHangup` a run and the Node.js step it runs both finish after a hangup to their process group; without it, the run ends. On this machine a Node.js process started with `nohup` alone ended on a hangup, its mask of ignored signals holding SIGPIPE and SIGXFSZ only |
| The tests | 235 pass |
| The rehearsal | 98 of 98 from a clean copy, each source file's SHA-256 that of the delivered file (`evidence/local-run-20261207T180328Z.json`) |

## 42. The advisor's review of 2026-12-08; PQ-1, the Tokenomics and round R3 (release 0.4.3)

### 42.1 The advisor's review of 2026-12-08

The owner relayed it on 2026-12-08. The advisor read the records of `evidence/pq3/` against the
chain: the 25 transactions' receipts and L1 data fees, the four files' hashes, the account's
entitlement for epoch 98 at blocks 1123570 and 1124981 through the public endpoint - 0.054931640625
test points both times - and reran `test/pq3.evidence.test.js` (4 of 4) and `test/hangup.test.js`
(3 of 3), with the finalized block at 1126134. He corrected a statement of his previous review:
the budget of round R2b does not reach zero at epoch 81, since the deployment keeps a test point as
10^18 of its smallest unit before it halves it. Recorded as A66 has it.

| Item | The advisor's finding | Status |
| --- | --- | --- |
| 1a, the epochs 98, 102 and 103 | accepted as recorded, no rerun: each of the six conditions is verified in its phase; the interruption fell after phase 1 and before the first change; after it the old entitlement was read, then the key changed, then the new key worked; each of the 25 transactions sent once | adopted by the owner on 2026-12-11 (A95) |
| 1b, the words "one after another" | the record and its hashes kept with the explanation of `evidence/pq3/README.md` 5; later records say that each phase's epoch is strictly later than the one before | adopted by the owner on 2026-12-11 (A95) |
| 1c, P132 | both points adopted: a phase begins with at least 20 minutes of its epoch left; a long task on E05 across epochs starts under `setsid`, and the script and its Node.js children handle the hangup; the exit of the old process stays recorded as a likely cause | adopted by the owner on 2026-12-11 (A95) |
| 1d, PQ-3 | technical acceptance passed; closure recommended under A66. One operator's worker contract account moved ECDSA to ETHFALCON A to ETHFALCON B on the direct path; receipts 13 to 15 stayed with one address; three bounties paid once each; a second confirmation returned receipt 14; the refusals verified by `eth_call` at named blocks. Test points showed that an entitlement carries over, the tender that a payment is made once. The scheme's audit, the delegated path, FOGA's cell succession and the mainnet stay apart | adopted by the owner on 2026-12-11 (A95) |
| 2a, the mainnet 8454 | option A: no scheme enabled and no date set in this round; the account and the verifier stay on 85422; the L1 data fee's share holds for the test network's rates of the run only | adopted by the owner on 2026-12-11 (A95) |
| 2b, the direct path | kept as one supported path; compatibility with delegation is a later design, by a new ledger or an activated precompile if a third party acting for a worker is ever needed, the deployed v2 kept | advisor recommendation recorded; owner adoption pending |
| 2c, ML-DSA | on 85422 by the same flow and the same six conditions: ML-DSA-44 of FIPS 204, one fixed implementation, the standard test vectors, the same worker role, tender shape, two changes and ECDSA baseline; the cost table with the signature bytes, the calldata, the verification gas, the transaction gas and the L1 data fee; the carry-over asserted as before > 0 and after = before | advisor recommendation recorded; owner adoption pending; scheduled by A94 (D) |
| 2d, the bar for 8454 | first the comparison of both schemes on the same terms; before workers on 8454 may use one, an independent audit of the verifier and of the account's authorization and key change, its important findings fixed and tested again; cost and capacity measured under the mainnet's transaction and block limits; how a holder migrates on a lost key, a flaw or a retired algorithm written down. A precompile only where a promised cost or delegation depends on it; FOGA's succession only where FOGA cells are claimed to be supported | advisor recommendation recorded; owner adoption pending |
| 2e, FOGA | in the post-quantum route as FOGA's own test on E06: a test cell's predecessor retired, the same agentId taken up by a new account, the old authorization void, one controlled work by the successor; assets, permissions and open tasks checked; beside the ML-DSA comparison; the OG keeps running | advisor recommendation recorded; owner adoption pending |
| A to D, the order of work | answered; adopted by the owner with A amended (A94) | adopted (A94) |

### 42.2 PQ-1 and the Tokenomics version 0.1

`tokenomics.md` is the whole of it. PQ-1 is its first chapter: an entitlement belongs to an
address; the same address keeps everything across a change of credential, as PQ-3 showed; a new
address takes over by a succession record, authorized while the old credential is trusted or by a
recovery credential registered before, with each kind of entitlement's fate stated; an old
authorization stops counting from the block of the change or of the succession; a claim is made
once; and what a contract of value provides before it is deployed. The rest follows the anchors of
A94 (C): the units kept apart, the roles and flows, the work types accounted apart with customer
payment, internal transfer, production cost and project subsidy distinguished, a budget fixed
before it is split, FCT's functions in the adopted order with governance's boundaries, packages,
financing and protocol rewards apart, losses and abuse, and stress tests with example numbers.

| Id | Proposal | Where |
| --- | --- | --- |
| P133 | An entitlement belongs to an address, an account without code or a contract account, and never to a key or a signature scheme; a contract of value keys every record by address | `tokenomics.md` 1.1 |
| P134 | A move to a new address is a succession recorded once, authorized by the predecessor's trusted credential or its earlier recovery credential: unclaimed entitlements claimable by the successor once; history kept under the predecessor; locks and bonds moved with their terms; delegations ended; one participant for the caps | `tokenomics.md` 1.3 |
| P135 | An old authorization stops counting from the block of the change of credential or of the succession, used or not; signed statements are bound to a generation or read against the succession | `tokenomics.md` 1.4 |
| P136 | A migration is honored while the old credential is trusted or by a recovery credential registered before; after a scheme is declared broken with a date, not by that scheme alone; a recovery takes effect after a delay the current credential can use to cancel it | `tokenomics.md` 1.6 |
| P137 | A customer's payment is split into lines with named payees - supply, execution, verification, base service, protocol fee - and counted once; no protocol fee in the pilots | `tokenomics.md` 3.3 |
| P138 | Each period's budget, per work type, is fixed before it is split; remainders are kept, eligibility is not loosened to spend them, and an earned entitlement is never diluted | `tokenomics.md` 5.2 |
| P139 | Governance sets later budgets, caps, eligibility and parameter versions within a charter, and cannot change a recorded figure, reduce an earned entitlement, judge an AI result, spend escrow or raise the total cap outside the charter | `tokenomics.md` 6.2 |
| P140 | A node package is a service and carries no FCT; financing, if any, is an arrangement of its own; an early seat carries no FCT allocation by default | `tokenomics.md` 7 |
| P141 | Version 0.2's numbers are tested at least against the scenarios of section 10: demand short, subsidy down, concentration, FCT falling 80%, model cost doubled, nodes five times with flat demand, verification above margin, three parties as one | `tokenomics.md` 10 |

### 42.3 Round R3's operation package

`r3-operation.md` writes the package of `r3-plan.md` for the worker of A94: who does what, the
values bound into the round file when they are known - the two addresses and two consecutive
epochs first, the tender's id after the mint - and fourteen steps from the worker's key to the
records. The round file now carries the labels `second-operator-pilot` and
`internal-participant`, and its worker is marked as no third party, in place of the labels of a
round with a participant from outside (P86 is kept in form). `scripts/r3-steward.js` is the
steward's part, which no command of the client made: the two admissions and declarations, timed so
that they are in force for the round's first epoch, and one funding of each party, each
transaction journaled and never sent twice, and a record listing each with its hash, for C9 of
`r3-plan.md` 10. It
refuses, with nothing sent, a round file without the parties or the epochs, a first epoch an
admission sent now cannot reach, and a key that is not the steward.

| Id | Proposal | Where |
| --- | --- | --- |
| P142 | The steward's part of round R3 is `scripts/r3-steward.js`: admissions and declarations in force for the round's first epoch, each party funded once, every transaction journaled and listed; the round file bound with the parties and the epochs before it, the tender after the mint and before the first epoch | `scripts/r3-steward.js`, `test/r3-steward.test.js` (L105, L106), `r3-operation.md` 3, 4 |

### 42.4 What was checked before delivery

| Check | Result |
| --- | --- |
| The tests | 238 pass |
| The steward's script | on the in-process network and at the command line through an endpoint: both parties admitted and declared for the round's first epoch, each funded once, nothing sent the second time, the ready check holding afterwards; the refusals with nothing sent |
| The rehearsal | 98 of 98 from a clean copy, each source file's SHA-256 that of the delivered file (`evidence/local-run-20261207T185542Z.json`) |
| The documents | no reference to an undefined id; no line over the width; no Chinese; no attribution |

## 43. The node-economics round of 2026-12-10; ECO-1 and ECO-2 (release 0.4.4)

### 43.1 The round, as the owner relayed it

On 2026-12-10 (UTC+8) the owner brought a discussion he had held with two advisors, comparing
Finchain as it runs with Ethereum under proof of stake, and asked that it be absorbed into the
strategy: the next work is to detail the division of node work and the economic arrangements.
The ground: on Ethereum a full node earns no protocol reward and runs for its own benefit, for
the services it sells, for non-financial reasons or on grants; a validator earns issuance,
priority fees and possibly MEV while the base fee is burned; a block builder optimises blockspace
under proposer-builder separation; and proof of stake pays capital for security without paying
infrastructure as such - a public-goods gap the owner named and both advisors accepted. The
second advisor's mapping to Finchain, and his formal recommendation of the same day, are recorded
below as A66 has it: advisor recommendation recorded; owner adoption pending. The owner's own
words of the day adopted nothing of them yet; he relayed the advisor's agreement to start ECO-1
and ECO-2 at once, and this release carries them as the executor's deliveries for review.

| The advisor's finding or recommendation | Status |
| --- | --- |
| Finchain's verifier nodes take no part in any proof-of-stake consensus: no staking yield can be copied. On an OP Stack chain the base fee is not burned but collected by the Base Fee Vault, beside the Sequencer and L1 fee vaults and, where active, the Operator Fee Vault; host A bears the batcher's L1 cost and hosts B, C and D receive no fee automatically | advisor recommendation recorded; owner adoption pending |
| No "chain revenue" enters the Tokenomics before the mainnet's fee vaults are audited read-only: addresses, balances, recipients, withdrawal rights, what was collected; with the batcher's, proposer's and challenger's actual L1 costs, and the distinctions collected/withdrawable, estimated/received, consumed/refundable, capital/revenue, test network/customer | advisor recommendation recorded; owner adoption pending; built as ECO-2 (43.3) |
| Six principles: G1 capital, infrastructure and useful-work contributions apart; G2 no FCT for being online, synced or holding a wallet; G3 chain verification and AI-work verification are different work types; G4 one PoUW economy, no mandated production method, model identity private by default; G5 the protocol reward a budgeted allocation, not all income; G6 PoUW changes neither sequencing nor finality | adopted by the owner on 2026-12-11 as design principles, not an approval of FCT issuance (A95) |
| A twelve-role economic matrix with the Operator as the unit of consolidation; infrastructure service procurement as a formal purchasable work class in four services, the verifier paid for the procedure, anti-fake rules, standby services studied, no sequencing right for a verifier by its own act | drafted as ECO-1 (43.2); its framework adopted by the owner on 2026-12-11, the incentive parameters left to ECO-4 (A95) |
| The three ledgers kept, with cross-ledger rules; Tokenomics v0.1 revised (6.1 to 6.6: real revenue first, a capped decreasing incentive, bonds not universal staking, FCT never mandatory gas, PQ-1 included, ten stress scenarios); a work router studied at the AI-work layer and nothing of PBS, MEV or block rights; economic records for R3, M6 and the twenty-node test; deliverables ECO-1 to ECO-4, ECO-1 and ECO-2 first | advisor recommendation recorded; owner adoption pending |
| The correction of the same day, which the owner brought as important: PoUW rewards every protocol-conforming, verifiable useful contribution - compute, intelligence production, intelligence verification and evaluation, and qualifying infrastructure - by customer payment and/or a budgeted incentive, and is never a node-operations subsidy scheme alone; a node online earns nothing, but its qualified work takes part in PoUW before any redeemable reward exists; Ethereum lends its division of labour, not its reward rules | the basis of ECO-1; its four classes of value adopted by the owner on 2026-12-11 with G1 to G6 (A95) |

### 43.2 ECO-1: the Role & Payment Matrix and the PoUW Contribution & Reward Matrix

`role-payment-matrix.md`: what PoUW rewards, in four classes of value and two mechanisms with
separate books; the twelve roles with where each work fact is recorded, who pays on what basis,
protocol-incentive eligibility, cost attribution and what is not paid for; the contribution
matrix by class with the contribution fact, the verification standard, the commercial
remuneration, the eligibility and the cost attribution; the trace test; the economic records of
R3, M6 and the twenty-node test; and what ECO-4 changes in `tokenomics.md`. The stress scenarios
ECO-4 adds to `tokenomics.md` 10: public RPC revenue short; host A down and a standby started;
nodes trading orders to fake demand; gas revenue not covering the L1 cost; how many nodes and
services survive after the subsidy ends.

| Id | Proposal | Where |
| --- | --- | --- |
| P143 | PoUW rewards verified useful contribution in four classes - infrastructure and chain services, AI compute and resource supply, AI intelligence production, AI intelligence verification and evaluation - paid by customer remuneration and/or a budgeted protocol incentive with separate books; a contribution record is neither | `role-payment-matrix.md` 0 |
| P144 | Raw GPU hours, model tokens and verification counts are never equated unconditionally into one reward; a verifier is paid for the procedure, a "fail" verdict included; no eligibility rises with a reported cost | `role-payment-matrix.md` 2 |
| P145 | An economic record beside the technical acceptance of R3, M6 and the twenty-node test: the actual operator and control, the costs borne, the remuneration received, who paid, and for the network test the independent operators, roles, completion, failure domains, costs, real payments, results with and without subsidy, capabilities procured | `role-payment-matrix.md` 4 |
| P146 | The Operator is the unit of consolidation by actual control; one delivery through internal roles is counted once; capital is never a PoUW contribution | `role-payment-matrix.md` 1 |
| P147 | An independent chain verifier is paid for an accepted service capability or actual work under a profile, never for uptime, synced blocks or a wallet held; a takeover of sequencing is never a verifier's own act | `role-payment-matrix.md` 1 |
| P148 | The trace test: an income without a payer, a piece of work and evidence is not an income of this system | `role-payment-matrix.md` 3 |

### 43.3 ECO-2: the chain revenue and cost reconciliation, in the finchain repository

Delivered to the finchain repository as `scripts/chain-revenue.sh`, `docs/chain-revenue.md` and
`chain/funding.example.json`, with `make chain-revenue`: at one finalized block of each layer it
reads the four fee vaults (collected, held, paid out, recipient, withdrawal network and minimum),
the fee parameters on L2 and L1, the roles' balances and L1 transaction counts, the dispute games
with bonds in flight and unclaimed credit, and the roles' funding transfers from a ledger the
owner fills in by hash, each verified on L1; it computes each role's spend as funding minus
balance minus what it holds in bonds, the batcher's average per transaction, and the L1 data fee
collected against the batcher's spend. Read-only; a balance is never income; a figure not read is
pending audit, never zero. What the deployment files lead one to expect before the first run:
every vault pays the owner's account on L2 once it holds 10 ETH, the operator fee is zero, and a
quiet chain's fee revenue is small against a batcher spend of about 0.3 ETH to 2026-11-30. Its
first run on 8454 is the owner's, on host B, and the ledger needs the hashes of the transfers the
records name. ECO-3 and ECO-4 follow.

### 43.4 ECO-2's first run on the mainnet, 2026-12-10

The owner ran `make chain-revenue` on host B on 2026-12-10; the record is in the finchain
repository (`manifests/evidence/chain-revenue-8454-20261210T060812Z.json`, its
`docs/chain-revenue.md` section 7), pinned at L2 block 928345 and L1 block 26597808, 21.5 days
after the L2's genesis, every figure read and nothing pending. The funding ledger lists ten
transfers to the three roles, read from a public explorer and each verified on L1.

| Figure | ETH |
| --- | --- |
| The chain's fee revenue, collected in its four vaults (sequencer 0.0000304, base 0.0000000076, L1 data 0.0000083, operator 0); none withdrawable, each vault paying the owner on L2 only at 10 ETH | 0.0000387 |
| The batcher's L1 spend, 9,271 transactions | 0.350660 |
| The proposer's L1 spend, 23 games, beside 0.88 held in bonds and credit | 0.013266 |
| The challenger's L1 spend, 66 transactions | 0.007011 |
| The chain's L1 operating spend | 0.370937 |

What it settles for the Tokenomics: the chain's fee revenue is about 0.01 percent of its L1
operating spend, and the L1 data fee its users paid covers 0.0024 percent of the batcher's cost.
Chain base revenue, the first of the three income sources of the advisor's mapping, is zero for
any budget; the chain runs on the owner's capital, and the revision of `tokenomics.md` (ECO-4)
enters it as measured, with the cost line beside it. Whether the fee parameters, the batch
cadence or the vaults' terms change is the owner's, and not this item's. A second run some days
later measures the daily cost since the batch cadence of 2026-12-03.

### 43.5 What was checked before delivery

| Check | Result |
| --- | --- |
| The tests | 238 pass |
| ECO-2's script | against a canned pair of endpoints: the vault arithmetic exact to the wei, the games and bonds summed by status, the ledger's transfers verified and a wrong one refused with the role's spend left pending, no ledger reported as pending; shellcheck at the repository's severity |
| The rehearsal | 98 of 98 from a clean copy, each source file's SHA-256 that of the delivered file (`evidence/local-run-20261209T205316Z.json` for release 0.4.4, `evidence/local-run-20261210T061640Z.json` for release 0.4.5) |
| The documents | no reference to an undefined id; no line over the width; no Chinese; no attribution |

### 43.6 The advisor's ruling on ECO-2, 2026-12-10

The owner relayed it on 2026-12-10 after the first run. Recorded as A66 has it.

| Item | The advisor's ruling | Status |
| --- | --- | --- |
| ECO-2 | technically accepted, closure recommended: measured on the mainnet, every figure recomputable, nothing pending | advisor recommendation recorded; owner adoption pending |
| The two deliveries of the first run | to be uploaded and walked | uploaded and walked on 2026-12-10 (finchain `c37a592`, this repository `8607970`) |
| Finchain's fee parameters | unchanged: the activity is controlled testing, with no data of real demand to price against | advisor recommendation recorded; owner adoption pending |
| The batch cadence | the present one batch an hour kept; its real daily cost measured first, not judged from the cumulative cost of the early cadence | advisor recommendation recorded; owner adoption pending |
| The vaults' minimum withdrawal of 10 ETH | unchanged, studied apart: changing it does not solve the revenue and may bring an upgrade and permissions risk; the vaults' version and who can change them to be confirmed first | advisor recommendation recorded; owner adoption pending |
| ECO-3 and ECO-4 | started at once, in parallel; they wait for nothing | delivered in this release (43.7) |
| The boundary of the chain's revenue | not zero, but no support for operations: written as "the chain's fee revenue is no source of an operating or incentive budget at this stage", never as "the chain has no revenue"; host, power, upkeep and inference costs come on top | written in `tokenomics.md` 3.4 (P152) |
| The next reading | the difference of two records over a whole window of the present cadence: the daily L1 cost, the L2 fee revenue and the net, never the averages of the first weeks | written in `tokenomics.md` 3.4 and finchain `docs/chain-revenue.md` 7 |
| The direction | the core of Finchain AI PoUW is incentivising verifiable AI compute, intelligence production, intelligence verification and other useful work, not feeding every node from the chain's fees; costs, contribution rules and economic duties first, every issuance and parameter decision kept back | the frame of ECO-3 and ECO-4 |

The advisor also recommended that the owner adopt four items still pending, none of which changes
a mainnet contract, a chain key or a Tokenomics parameter: the principles G1 to G6 and the four
classes of value, as design principles and not an approval of FCT issuance (43.1); ECO-1's
framework of roles and contributions, its incentive parameters left to ECO-4 (43.2); PQ-3's
technical closure on the test network with P132 (42.1); and option A for the mainnet 8454, no
scheme enabled until the ML-DSA comparison and a security review (42.1). They stay pending until
the owner adopts them in his words. The owner adopted all four on 2026-12-11 (A95).

### 43.7 ECO-3 and ECO-4

ECO-3 is `infrastructure-services.md` with `specs/infra/1/` and `client/lib/infra/acceptance.js`:
the four infrastructure services as purchasable work - RPC, state verification at fixed blocks, a
standby with drills, an audit - each with its commitment, the purchaser's reference, its acceptance
rule and its unit; an order and its evidence as records under published schemas; the acceptance
that counts only the order's probers' observations, applies eligibility before units, counts one
operator and one failure domain once, and splits a fixed budget by accepted units under a cap per
operator, keeping the rest. `test/infra.test.js` (L107 to L111) simulates each service and each
cheat. No order is placed and nothing is paid.

ECO-4 is revision 1 of `tokenomics.md`: what PoUW rewards and the six principles (0.1, 0.2), the
twelve roles (3.1), the chain's own revenue as measured (3.4), the classes of value against the
work types and the three ledgers with their rules (4, 4.1), three income lines (5.1), every class
eligible under its profile (6.1), bonds for duty-bearing roles only (6.3), five more stress
scenarios (10), the change table (14) and the parameters left open (15).

| Id | Proposal | Where |
| --- | --- | --- |
| P149 | The infrastructure service profile, version 1: four services with commitment, reference, acceptance and unit; orders and evidence under published schemas | `infrastructure-services.md` 1, 2; `specs/infra/1/` |
| P150 | The acceptance of an order: the probers' observations only, eligibility before units, one operator and one failure domain counted once, a fixed budget split under a cap per operator with the remainder kept | `infrastructure-services.md` 3; `client/lib/infra/acceptance.js` |
| P151 | A standby is paid for verified readiness and drills, never for a takeover by its own act; a sequencer standby waits for M5's authorization and switch-over | `infrastructure-services.md` 1 |
| P152 | The chain's fee revenue is no source of an operating or incentive budget at this stage; entered as measured, beside its cost | `tokenomics.md` 3.4 |
| P153 | The three ledgers and the five rules between them | `tokenomics.md` 4.1 |
| P154 | Every class of value is eligible for the incentive under its profile, none merely by existing | `tokenomics.md` 6.1 |
| P155 | Version 0.2's stress tests include the five scenarios added in revision 1 and report profit, cash, funding gap, subsidy dependence and budget sustainability | `tokenomics.md` 10 |

### 43.8 What was checked before delivery

| Check | Result |
| --- | --- |
| The tests | 243 pass |
| ECO-3 | five scenarios off chain: each service's acceptance, a provider measuring itself, a node merely online, one operator's five addresses, a shared failure domain, a related party, an unadmitted provider, a rogue takeover, an echoed wrong claim, twenty more providers under the same budget |
| The rehearsal | 98 of 98 from a clean copy, each source file's SHA-256 that of the delivered file (`evidence/local-run-20261210T064311Z.json`) |
| The documents | no reference to an undefined id; no line over the width; no Chinese; no attribution |

## 44. The review of release 0.4.6; ECO-3 version 2, the Tokenomics revision 2 (release 0.4.7)

### 44.1 The advisor's review of 2026-12-11

The owner relayed it on 2026-12-11. The advisor opened the package of release 0.4.6 himself and
read ECO-3's specification, schemas, acceptance code and tests against ECO-4 and 43.6 to 43.8. He
built counterexamples under the published schemas and ran version 1's acceptance on them in
isolation, off chain, nothing paid. His ruling: ECO-4's direction passes; ECO-3's four services
pass as design, but the acceptance of P150 does not yet meet the standard of a real economic
settlement. Release 0.4.6 may stand as an off-chain experimental prototype, clearly marked, and is
never to be described as the anti-cheat acceptance a real payment needs. None of it touches the
closed P1, PQ-2 or ECO-2 or the frozen ledger; all of it is to be fixed before the first real
infrastructure order. Recorded as A66 has it.

| Item | The advisor's finding | Status |
| --- | --- | --- |
| 1, the probers | version 1 counted an observation by its observer's name: evidence naming "prober-sg" with no signature of the purchaser had all of its 100 probes accepted. A probe result must come from a record the purchaser controls, or be signed by an authorized prober and bound to the order's hash, the provider and the time observed | corrected in version 2 (44.2, P156) |
| 2, copied answers | an auditor could copy the order's reference figures and be accepted without recomputing: the reference is to be committed before and revealed after, the work fixed first, with a challenge that cannot be predicted where needed | corrected (P157) |
| 3, metering and identity | with a budget of 1,000, one operator spread from one failure domain to two moved its share from 500 to 666.67: how many units an order counts per operator or per independent instance is to be stated, the failure domain verified, never a string trusted | corrected (P159) |
| 4, the standby's authorization | "arbitrary-unverified-string" passed for an authorization: its source, scope, validity and action are to be verified; the actual takeover of Finchain's sequencer stays under M5's own control | corrected (P160) |
| The samples | one checkable RPC answer of a hundred gave "correct 1/1", an accuracy of 100 percent: a minimum of valid samples, their coverage and the handling of failed samples are to be stated | corrected (P158) |
| P149 | passed in principle: the right direction for a versioned off-chain specification | advisor's pass in principle recorded; the new rules await the owner's adoption |
| P150 | to be accepted after correction: the arithmetic and the cap are sound, the evidence's source, its independence and its resistance to impersonation not yet proven | corrected in version 2; the advisor's acceptance of the correction pending |
| P151 | passed in principle: a correct standby service has value; a real takeover still needs M5's authorization, and the check of the authorization had to be strengthened | advisor's pass in principle recorded; owner adoption pending; strengthened by P160 |
| P152 | passed: ECO-2 quoted correctly, keeping that the revenue is not zero and that a cumulative cost is not the present daily cost | advisor's pass recorded; owner adoption pending |
| P153 | passed in principle, with one correction: public procurement is not "never revenue" in general - for an independent provider a performed procurement payment is service revenue, for the treasury an expense, for the network as a whole no independent external demand; the three views reported apart | corrected (44.3, P161); owner adoption pending |
| P154 | passed in principle: the core of AI PoUW, and not yet an approval of FCT issuance | advisor's pass in principle recorded; owner adoption pending |
| P155 | passed as a design requirement: what exists are scenarios and example tables; the full simulation of cash flow, funding gap and budget sustainability is version 0.2's work | written in `tokenomics.md` 10; owner adoption pending |
| ECO-4's route | a table of the three stages and five segments against each class of contribution, the procurement responsibility and the cost source - 1A people buying, 1B agents procuring, 1C own GPUs, then Expansion and Maturity | written (44.3, P162) |
| The direction | AI compute supply, intelligence production and intelligence verification and evaluation stay PoUW's body; infrastructure procurement is one source of value among them; what needs strengthening is how to prove that a piece of work was done by an independent party, not whether useful work is rewarded | the frame of 44.2 and 44.3 |

He also stated what stands: no real infrastructure order exists, no new FCT entitlement is issued,
and 8454's chain needs no change; the correction comes before the first paid order, with the frozen
contracts, the chains' management keys and the mainnet configuration unchanged.

### 44.2 ECO-3, profile version 2

`infrastructure-services.md` describes version 2; `specs/infra/2/` holds its order, evidence and
reveal schemas; `client/lib/infra/records.js` the hashes, commitments and EIP-712 signatures that
bind them; `client/lib/infra/acceptance.js` reads version 2 only. Version 1's schemas stay in
`specs/infra/1/` as the record of what was reviewed; no order was ever placed under them.

| Finding | Version 1 | Version 2 |
| --- | --- | --- |
| 1 | an observation counted when its observer's name was one of the order's probers | an observation counts only in an attestation the order's prober signed over the order's hash, the provider and the observations - each with its time and, for a probe, the height asked; every prober of the order must attest, once, or the probers' record of that provider is incomplete and nothing is accepted |
| 2 | the order published the reference figures and roots | the order publishes commitments; a provider signs a commitment to its answer, the purchaser's key receives it with the moment, before commitBy and before the reveal; the purchaser reveals after commitBy; the answer counts when it opens the provider's own commitment and agrees with the reveal; claims planted wrong catch a verifier that echoes the claims |
| The samples | correctness was the share of the sampled answers, however few | an acceptance needs the order's number of checkable samples and their share of the answered probes; a failed probe counts against availability, an answer the reference cannot check against nothing, a wrong answer against correctness |
| 3 | the evidence declared its operator, admission and failure domain, and units were counted per declared operator and failure domain | the order's admissions name each address's operator, instance and failure domain, and whether and how the purchaser verified the domain; the evidence declares only its address; units are counted on operators, or on the instances whose domain the purchaser verified up to the order's number per operator |
| 4 | a takeover was authorized by any non-empty string | a takeover is authorized only by a signature of an authorizer the order names, for this provider, the order's target and the action "takeover", the takeover's moment inside its validity; the switch-over of Finchain's sequencer stays with M5 |

`test/infra.test.js` keeps the five scenarios of version 1 (L107 to L111), now under version 2,
and adds the advisor's counterexamples to the fixed matrix as rows L112 to L116, each built as he
built it.

| Id | Proposal | Where |
| --- | --- | --- |
| P156 | An observation counts only in an attestation the order's prober signed for this order and this provider, and only when every prober of the order attested | `infrastructure-services.md` 2, 3; `client/lib/infra/acceptance.js`; L112 |
| P157 | The order publishes commitments to its reference answers; an answer counts when committed, signed by the provider, received by the purchaser's key before commitBy and the reveal, opened after the reveal and agreeing with it; claims planted wrong | `infrastructure-services.md` 2, 3; L108, L113 |
| P158 | An RPC acceptance needs the order's number and share of checkable samples; failed, uncheckable and wrong samples each counted their own way | `infrastructure-services.md` 3; L114 |
| P159 | Operator, instance and failure domain from the order's admissions; units on operators or verified instances, never on addresses; a limit of instances per operator | `infrastructure-services.md` 2, 3; L110, L115 |
| P160 | A takeover is authorized only by an authorizer's signature for this provider, target and action, inside its validity; the switch-over itself stays with M5 | `infrastructure-services.md` 1, 3; L109, L116 |

### 44.3 The Tokenomics, revision 2

`tokenomics.md` revision 2: public procurement reported in three views - the provider's service
revenue, the treasury's expense, no external demand for the network as a whole - with the project
subsidy narrowed to the start-up incentive and the project's own funding (4, 4.2); the route of
three stages and five segments against the contributions that carry each segment, who procures,
where the costs come from, the income lines at work and what the records must show (4.3); section
10 states that it holds scenarios one at a time and that the full numerical simulation is version
0.2's; G1 to G6 marked adopted (0.2, A95); the change table and the open parameters updated (14,
15).

| Id | Proposal | Where |
| --- | --- | --- |
| P161 | A public procurement payment is the provider's service revenue, the treasury's expense and no external demand in the network's consolidated view, each reported on its own; it amends the reading of P153 | `tokenomics.md` 4, 4.2 |
| P162 | The route of three stages and five segments against the contributions, the procurement, the costs and the income lines | `tokenomics.md` 4.3 |

### 44.4 What the owner's adoption changes, and what stays pending

A95 closes PQ-3 (`pq3.md`) and settles option A for the mainnet; G1 to G6 with the four classes of
value, and ECO-1's framework, are adopted as design. Still pending in the owner's words, as A66 has
it: items 2b to 2e of 42.1 - the direct path kept, the ML-DSA comparison's terms, the bar for
8454 and FOGA's succession test; the first, second and fifth rows of 43.1; the advisor's ruling on
ECO-2 and its parameters (43.6); and the rules of P149 and P151 to P155, which the advisor passed in
principle (44.1). The ML-DSA comparison and FOGA's succession test are scheduled by A94 (D) all the
same.

### 44.5 What was checked before delivery

| Check | Result |
| --- | --- |
| The tests | 248 pass |
| ECO-3, version 2 | ten scenarios off chain, L107 to L116: the five of version 1 under version 2 and the advisor's four counterexamples and his statistical gap, each refused, the honest record beside each accepted |
| The rehearsal | 98 of 98 from a clean copy, each of the 156 source files' SHA-256 that of the delivered file (`evidence/local-run-20261210T172117Z.json`) |
| The documents | no reference to an undefined id; no line over the width; no Chinese; no attribution |

## 45. The review of release 0.4.7; ECO-3 counting and latency, R3 with two workers (0.4.8)

### 45.1 The advisor's review of 2026-12-11

The owner relayed it the same day, in two parts: a first reading without the package, and a
second with the package of release 0.4.7 and its list of SHA-256, which the advisor checked
himself, reading the acceptance code and running its counting in isolation on orders and evidence
that pass the published schemas. Recorded as A66 has it.

| Item | The advisor's finding | Status |
| --- | --- | --- |
| The package | the archive's SHA-256 as listed; 17 of 17 files, 12 replaced and 5 new, each with its listed SHA-256; the three schemas of `specs/infra/2/`; nothing deleted; no path outside the repository | uploaded by the owner as `main` a307c76 and walked byte for byte (45.4) |
| ECO-3's five findings of 44.1 | fixed in substance, in code and in tests, not only in the documents | recorded |
| Counting | counted on instances, one operator's two instances in one failure domain took 666.666666 of 1,000 instead of 500: the rule of one provider per failure domain held only between operators | corrected (45.2, P163) |
| Latency | with 100 probes answered and one of them timed at 5 ms, the p95 was that one sample and the service was accepted | corrected (P164) |
| P150 | its final technical closure deferred until both are corrected; P149, P151 and ECO-4 not affected | corrected in release 0.4.8; the advisor's technical acceptance pending |
| The moment of a receipt | the purchaser's signature shows that it vouches for a moment, not that it signed at that moment: against a purchaser and a provider dating a commitment together, an anchor of time or an independent witness is needed before a real payment; for an off-chain experiment the limit is kept and stated | stated in `infrastructure-services.md` 6; not closed |
| ECO-4, revision 2 | passed its design review: the three views of public procurement and the route of three stages and five segments are in the text, the full simulation is left to version 0.2; no FCT parameter approved | design review passed |
| A95 | the owner's words and their date recorded, covering G1 to G6, ECO-1, PQ-3's closure and option A | complete; nothing more asked of the owner |
| R3's epochs | with R2b's genesis at 2026-11-29 11:30 (UTC+8) and epochs of two hours, Saturday 21:30 to Sunday 01:30 (UTC+8) is epochs 161 and 162, not 162 and 163 as the executor had said; the numbers are to be read again from the deployed policy before anything is sent, and an admission needed from epoch 161 made within epoch 160 at the latest | the executor's count was one too many: it numbered the epochs from 1, and the policy numbers them from 0 at the genesis, as 25.3 and the example of epoch 125 in `r3-operation.md` 2 have it; the binding waits for the policy's own reading (45.3) |
| R3's workers | two computers and two keys do not make two independent operators: workers the company controls are booked under common control; a run with two workers is a technical exercise, not evidence of R3's external independence; R3 does not need its workers to run Finchain nodes, so the state of Node-D and Node-E is no condition of it | taken into the round files and the operation package (45.3) |
| R3's line | it does not wait for ECO-3's correction and goes on by the PoUW path accepted before | recorded |

### 45.2 ECO-3: the counting and the latency, corrected

`client/lib/infra/acceptance.js` in release 0.4.8; the schemas of profile version 2 are unchanged.
Correcting the advisor's counting case showed a second way the rule of one provider per failure
domain could move a share: a contested domain went to the operator whose provider there had most
units, then to the lowest operator, so an operator already counted in a domain of its own could
place an address, or an instance under a limit of one, in another operator's only domain and take
it. In both forms release 0.4.7 gave the whole budget to the one operator. The rule now counts a
largest set.

| Finding | Release 0.4.7 | Release 0.4.8 |
| --- | --- | --- |
| One provider per failure domain | held between operators only; one operator's instances in one domain each counted on the instance basis; a contested domain to most units, then the lowest operator, whatever other domain the winner had | an operator's instances in one domain count as one; every counted entity holds a domain of its own; the counted set is a largest set of entities each holding a different domain among its providers', no operator past its number, taken in a stated order - verified first, more units, the lower operator, the lower key; a domain no entity holds counts for the counted entity it adds most to |
| Latency | the p95 of the answered probes that carried a latency, however few | every answered probe is to be timed; an untimed one counts as slower than the bound, so the p95 holds only with 95 percent of the answered probes timed within it |
| One provider, one evidence | two evidences of one provider were both judged, their work merged | refused |

The fixed test matrix gains L117 - the advisor's counting case, the same instances when the
purchaser asks for no independent domains, the two forms of a place taken in another's domain, two
operators with one domain between them, one evidence twice - and L118, the advisor's latency case
with 96 and 94 of 100 probes timed. Every row of L107 to L116 holds as before.

| Id | Proposal | Where |
| --- | --- | --- |
| P163 | With one provider per failure domain, an operator's instances in one domain count as one, and the counted set is a largest set of entities each holding a domain of its own, no operator past its number, taken in a stated order; a domain no entity holds counts for the entity it adds most to | `infrastructure-services.md` 3; L110, L115, L117 |
| P164 | An answered probe without a latency counts as slower than the bound; the p95 holds only with 95 percent of the answered probes timed within it | `infrastructure-services.md` 3; L118 |

### 45.3 Round R3 with two workers

The owner set R3 for the weekend with a second worker (A96). The second worker has a round file of
his own, `deployments/finchain-sepolia-r3-w2.round.json`, beside the first worker's: the same
deployment, parameter version, steward, demander and epochs, his own address and his own tender.
Both workers are declared under operator 2, the demander under operator 1: the two workers are
employees under the project's common control, and the chain books them as one operator, so its
caps and relations treat them as one. The round shows two workers running the same flow side by
side, and no independence from the project. Neither worker's Finchain node is a condition of the
round. The steward's script runs once for each round file, each with its own out directory; the
second run admits, declares and funds the second worker and has nothing to send for the demander
(L119). `r3-operation.md` 4.1 says where each step differs; `r3-onboarding.md` names both workers.

The window the owner set, Saturday 2026-12-12 from 21:30 to Sunday 01:30 (UTC+8), 13:30 to 17:30
UTC, is epochs 161 and 162 when the policy's genesis is 1795923000 and its epochs are 7200 seconds,
numbered from 0 at the genesis. Before the binding, `pouw status` on E05 reads the genesis time,
the epoch duration and the current epoch from the policy itself; the round files are bound with
both workers' addresses and the epochs only after that reading. The steward's step is then due in
any epoch before 161, and at the latest in epoch 160 (Saturday 19:30 to 21:30, UTC+8) with ten
minutes of it left; the two tenders are minted and their ids bound before epoch 161 begins.

### 45.4 What was checked before delivery

| Check | Result |
| --- | --- |
| Release 0.4.7 on `main` | a307c76, one commit of the owner's, no attribution; its 598 files byte for byte those of the release |
| Release 0.4.7 from a clean copy of `main` | 248 tests pass, the advisor's counterexamples L112 to L116 among them; the rehearsal 98 of 98 (`evidence/local-run-20261210T193902Z.json`) |
| The tests of release 0.4.8 | 251 pass |
| The rehearsal of release 0.4.8 | 98 of 98 from a clean copy, each of the 156 source files' SHA-256 that of the delivered file (`evidence/local-run-20261210T193500Z.json`) |
| The documents | no reference to an undefined id; no line over the width; no Chinese; no attribution |

## 46. The strategic alignment of 2026-12-11; M6 as the first priority (release 0.4.9)

### 46.1 The program, and the order of the work

On 2026-12-11 the owner brought his strategic discussion with his advisor and adopted it as the
program (A97). The advisor's reading of where PoUW stands, which the owner endorsed in full: the
principles G1 to G6 reduce to useful work earning, not being online; capital, hardware, compute,
intelligence and verification being different contributions, each verified and metered apart
before one economy; no production method mandated; service revenue and a budgeted FCT incentive
side by side; no change to sequencing or finality - and, at the core, PoUW as Proof of Useful
Work and never Proof of Token Consumption. The complete Finchain AI Node is the reference form and
the most worth replicating, never a three-piece requirement. The route of three stages and five
segments is a maturity of economic relations: a later segment retires no earlier one, and no
on-chain test moves the economy to the next. The network is in Stage 1A: the chain runs, the
ledger, GMU, epochs, sealing and audit work, and a real-model task was verified and settled on
8454 (P1) - under one operator, as a self-test. Proven: that AI delivery can be verified, booked
and settled on Finchain. Not proven: that independent nodes keep earning external revenue and buy
their next round with it. The real PoUW economy needs no token first: an independent customer, a
qualified delivery, a reliable verification and a real payment close the loop. FCT has two
moments kept apart - computing rewards, done; issuing FCT of value, not done, and gated by M6, a
record of real external demand and payment, Tokenomics v0.2, the audit of the value-bearing
contracts and a legal assessment; no date is reliable, the gates decide.

The order, with the owner's correction that R3 is not important:

| Order | Milestone | Established when it holds |
| --- | --- | --- |
| first | M6, the PoUW base unit: Node + FOGA + Agent(Model) + PoUW, in five steps M6-0 to M6-4 (`m6-ai-node.md`) | the four parts form one work unit that completes a checkable real PoUW work, recovers and is replicated |
| then | the first independent customer's real payment | a customer with no common control buys a specific AI service, the result and its economics reconciled |
| then | 1B, the agent's autonomous procurement loop | the agent turns income and capital into its next round within its budget |
| then | Tokenomics v0.2 and the audit of value-bearing contracts | the basis for discussing an FCT pilot |
| then | a capped FCT pilot and the 20-node expansion | issuance and the long-term model tested on multi-operator data |

Tokenomics v0.2 research and the development of an independent customer run beside M6. Round R3
is an auxiliary line: Claire's and Victor's role is replicating nodes, the install kit's
reproducibility, cross-machine running and recovery; its round files and tools (45.3) stay as
they are and are bound when the addresses come, and M6 never waits for them. The 0.4.8 package
stands; nothing completed is withdrawn.

### 46.2 M6 defined

`m6-ai-node.md` 1: Finchain AI PoUW Cell = Node + FOGA + Agent(Model) + PoUW work interface, the
reference form and not an entry condition; four programs on one computer are not M6 - the work
loop is. Three levels judged apart: the base production unit (M6), the economic loop (the first
customer), the autonomous economic unit (1B); then FCT and the multi-node economy.

### 46.3 The hosts

The owner chose both qualified verifier nodes, E05 (Node-B) and Mac Mini II (Node-C), each to
become a complete unit (A97; `m6-ai-node.md` 2). On E05 the cell is `cell-b`, the agreed
exception to the E06-only host rule, now carrying a real model and the PoUW flow; the mainnet
challenger and the public RPC on E05 are not touched. On Node-C a new cell is born through the
local node. One demander serves both.

### 46.4 What the package proposes

| Id | Proposal | Where |
| --- | --- | --- |
| P165 | The unit's definition, its four parts and their boundaries | `m6-ai-node.md` 1 |
| P166 | Two integration units, E05 and Node-C, each complete, each through its own node, apart in keys and failure domains; one demander | `m6-ai-node.md` 2 |
| P167 | The adapter as FOGA's optional `pouw` module by FOGA's own extension seams, built against the frozen `specs/cell-adapter/1/` this repository publishes; the authorization path by the owner's allow-list pairs, the `pouw` configuration block, the steward's admission and the account's direct entry | `m6-ai-node.md` 4 |
| P168 | The task-URI payload carrying the task document, the fixture and its membership proof; the envelope served by the cell and fetched by hash | `m6-ai-node.md` 4.4 |
| P169 | The skill `pouw-extract/1`, bound to one profile version by its package hash, C1 checked before the commit | `m6-ai-node.md` 4.3 |
| P170 | The five steps, each with its acceptance and record; the drills of M6-3 telling automatic restart, program recovery and self-repair apart | `m6-ai-node.md` 5 |
| P171 | The first task on 85422: the i2 deployment, one demander, two units under common control, a wrong-reference fixture, the data URI; what is shown and withheld | `m6-ai-node.md` 6 |
| P172 | M6 Reference AI PoUW Node v1 as the replication package; Node-D or Node-E its first clean machine | `m6-ai-node.md` 5.5 |

Questions for the owner: Q34, which FOGA release `cell-b` moves to before M6-1, and whether the
Node-C cell is born now; Q35, whether both units stay under operator 1 or the Node-C unit is
declared under an operator of its own for the records (the control is the owner's either way).
Both ruled on 2026-12-14 as suggested (A98, 12.6).

### 46.5 What was checked before delivery

| Check | Result |
| --- | --- |
| Release 0.4.8 on `main` | d4cf70d, one commit of the owner's, no attribution; its 601 files byte for byte those of the release |
| The chain's clock, read by the owner on E05 on 2026-12-11 | genesis 2026-11-29T03:30:00Z, epochs of 7200 s, epoch 140 current and ending 2026-12-10T21:30:00Z: round R3's weekend window is epochs 161 and 162, as 45.3 computed |
| The tests | 251 pass |
| The rehearsal | 98 of 98 from a clean copy, each of the 156 source files' SHA-256 that of the delivered file (`evidence/local-run-20261210T200902Z.json`) |
| The documents | no reference to an undefined id; no line over the width; no Chinese; no attribution |

## 47. M6-1, the finchain-pouw side: the cell adapter specification (release 0.5.0)

### 47.1 What is built

Release 0.5.0 is the first part of M6-1 as `m6-ai-node.md` 5.2 orders it: what this repository
publishes for FOGA's `pouw` module to be built against, before that module is written. It
changes no contract of a deployment and no frozen interface; the one new contract is a test
stand-in under `contracts/v2/testing` and is never deployed.

| Part | What |
| --- | --- |
| `specs/cell-adapter/1/README.md` | the specification, nine sections: what the adapter is and is not (the account the worker of record, the direct entry only); the deployment's reads and their check against the chain; the readiness of a cell account, read by read; the task payload and its five checks; the worker's flow, step by step, with the exactly-once rule and the deadlines; the envelope the cell serves; the records; the vectors; what version 1 leaves out. Frozen from this release: a change is version 2 |
| `specs/cell-adapter/1/abi/` | six fragments copied from the client's own ABIs (the tender contract, the verifier, the module, the policy, the ledger) and the revision-3 views of a FOGA cell account; L120 checks each entry against the client's ABI |
| `specs/cell-adapter/1/task-uri.schema.json` | the payload's schema, every keyword enforced by the client's validator |
| `specs/cell-adapter/1/vectors.json` | written by `scripts/cell-adapter-vectors.js` from the development fixtures (pinned by SHA-256) and fixed stand-in inputs: the set's leaves and root, the fixture's content key and proof, the task document and its hash, the payload with its canonical text, hash and data URI, the canonical answer, the commitment, the reveal input, the stand-in envelope with its hash, the two selectors; `--check` fails when the committed file differs |
| `client/lib/inference/task-uri.js` | build, canonical form, data URI (strict base64, 8192-byte cap), HTTPS fetch (no redirect, 1 MiB), parse, and `verify` against the task hash, the root and the specification |
| `client/lib/inference/cell-check.js`, `pouw cell-check --account` | the readiness check at one block, record `finchain-pouw.cell-check/1`, exit 2 on a finding |
| `demand --publish`, `inference task`, `confirm --envelope-url` | the demander's payload in the URI or served; the worker's read of it (`finchain-pouw.inference-task/1`); the demander's confirmation from a served envelope, the hash checked against the reveal for a file and a URL alike |
| `contracts/v2/testing/MockFogaCellAccount.sol` | the stand-in account: revision, owner, operator, guardian, validity, daily cap, the operator allow-list, `execute` for the owner or an allowed operator |
| `test/cell-adapter.test.js` | rows L120 to L123 (`ledger-v2.md` 14) |

What the vectors settle for FOGA's side: the commitment names the account, not the operator key
(L122 shows the same encoding under the operator's address is another commitment); the reveal
goes through the account's `execute` with the pair allowed; the envelope's hash is in the reveal
and the envelope is fetched by it; the payload is decoded from the URI and checked against the
chain before anything is sent.

### 47.2 What this release proposes

| Id | Proposal | Where |
| --- | --- | --- |
| P173 | The cell adapter specification version 1, frozen from release 0.5.0: the deployment's reads, the readiness of an account, the task payload, the worker's flow with every encoding, the served envelope, the records, the vectors; a change is version 2 in a new folder; what version 1 leaves out | `specs/cell-adapter/1/README.md`; 47.1 |
| P174 | The task payload's two carriers - a data URI under 8192 bytes, else served over HTTPS - a label carrying nothing, every part checked against the chain and never against the carrier | `specs/cell-adapter/1/README.md` 4; `m6-ai-node.md` 4.4; L121 |
| P175 | `pouw cell-check` as M6-0's first act on each unit: one block, read-only, exit 2 on any finding; the two allow-list pairs by their selectors; a balance floor of 0.001 ETH | `specs/cell-adapter/1/README.md` 3; `m6-ai-node.md` 5.1; L122 |
| P176 | The envelope served at the cell's documents endpoint and taken by the demander by its hash alone: `confirm` refuses a file or a URL whose hash is not the one revealed | `specs/cell-adapter/1/README.md` 6; L123 |

Q34 and Q35 were ruled by the owner on 2026-12-14 as this repository suggested (A98, 12.6):
`cell-b` moves to FOGA 3.2.0 at M6-0 (`m6-ai-node.md` 3 notes that 3.2.0 has no `pouw` module
and keeps the account at revision 3), the Node-C cell is born now, and both units stay under
operator 1. M6-0's reads are listed as commands in `m6-ai-node.md` 5.1; they wait on the owner,
and the FOGA side of M6-1 is the next delivery, in the `foga` repository.

### 47.3 What was checked before delivery

| Check | Result |
| --- | --- |
| Release 0.4.9 on `main` | 2f7c29f, one commit of the owner's, no attribution; its 603 files byte for byte those of the release |
| FOGA `main` | 53f9324, release 3.2.0 of 2026-12-13; read, nothing of it copied |
| The version | 0.5.0, the owner's instruction of 2026-12-14: the 0.4 line ends at 0.4.9 |
| The tests | 255 pass |
| The vectors | `scripts/cell-adapter-vectors.js --check`: as generated |
| The rehearsal | 98 of 98 from a clean copy, each of the 160 source files' SHA-256 that of the delivered file (`evidence/local-run-20261213T193828Z.json`) |
| The documents | no reference to an undefined id; no line over the width; no Chinese; no attribution |

## 48. M6-0 begun: the first read on E05, the one-key rule, the steward's tool (release 0.5.1)

### 48.1 What is built

| Part | What |
| --- | --- |
| `client/lib/inference/cell-check.js` | the one-key rule (A99; `specs/cell-adapter/1` 3): an account whose owner and operator are the same key acts as its owner, so the two allow-list pairs, the operator's validity and the daily cap are recorded (`oneKey` true) and are not findings; the policy's reads are findings for any account. Before this release the check called `cell-b` NOT READY for a pair its one key does not need |
| `scripts/cell-admit.js` | the steward's part of M6-0 for a cell account: `plan` (read-only: the account's admission, operator and guard binding in force now and scheduled for the next epoch, the steps send would make) and `send` (admit, declare under `--operator`, bind the manifest's `FogaCellGuard` or `--guard`, each only where the policy does not have it so for the next epoch; only with `--yes`; journaled; a transaction taken is never sent again; the record `finchain-pouw.cell-admit/1`). The steward admits a contract account only, funds nothing and acts for nobody. Row L124 |
| `evidence/m6/m6-0-cell-b-cell-check.json` | the owner's read of 2026-12-14 (48.2), pasted back and kept as he made it; its two hashes recompute |
| `docs/m6-ai-node.md` | the status of M6-0 (5.1): E05's worker part read; the commands of Node-C's admission; FOGA 3.2.1 as the current release |

### 48.2 The first M6-0 read: `cell-b` on E05

Made by the owner on 2026-12-14 (UTC+8) with release 0.5.0, read-only, against E05's own
Sepolia node (`cell-check`, finalized block 1387621, epoch 175):

| Read | Found | Standing |
| --- | --- | --- |
| Policy | admitted; operator 1; `FogaCellGuard` 0x8986...a730 bound, version 1; profile `g1.inference` version 2 with module 0x5C11...4Db0 | as round R2b left it; as the i2 manifest says |
| Account | code present; revision 3; owner, operator and guardian one key, 0x7dCE...cd81; operator valid without limit; daily cap 0.002 ETH; balance 0.0055 ETH | a one-key cell (A99); gas for many commitments and reveals |
| Allow-list | `submitFulfillment` on the tender contract allowed (FOGA's `labour` group); `reveal` on the verifier not allowed | expected: the `pouw` module of M6-1 opens its pairs; for a one-key cell neither pair is consulted |
| Verdict of 0.5.0 | NOT READY, one finding (the `reveal` pair) | under 0.5.1's one-key rule: READY |

The E05 node's RPC is bound to the host's private network address (`B_BIND_IP`, port 8545), not
the loopback: `m6-ai-node.md` 5.1 now says how the address is found on the host.

### 48.3 What was checked before delivery

| Check | Result |
| --- | --- |
| Release 0.5.0 on `main` | 1d5ac3f, two commits of the owner's (the upload and the deletion of a record of the withdrawn 0.4.10 package), no attribution; its 618 files byte for byte those of the release |
| The tests | 256 pass |
| The vectors | `scripts/cell-adapter-vectors.js --check`: as generated |
| The rehearsal | 98 of 98 from a clean copy, each of the 161 source files' SHA-256 that of the delivered file (`evidence/local-run-20261213T200149Z.json`) |
| The documents | no reference to an undefined id; no line over the width; no Chinese; no attribution |
