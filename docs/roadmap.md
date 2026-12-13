# Implementation Roadmap

Design revision v0.1.14, after the reviews of v0.1.4 to v0.1.7, the owner's adoption of the
recommendations on Q17 to Q29, the run of round R2a with its review, the owner's rulings of
2026-11-25 on Q13 to Q16, the review of the local implementation of ledger v2 with the rulings
on it (`decisions.md` A55-A86), and the owner's strategic alignment of 2026-12-11 that makes M6
the first priority (section 10; `decisions.md` A97).
Engineering milestones are the owner's four: P1 PoUW Kernel, P2 Genesis Network, P3 SIG + IPC, P4
FCT Economy. This document details P1 and the entry into P2. Rounds are the steps inside P1: R0
design, R1 the kernel on a local network, R2 Finchain Sepolia, R3 a third party. Round R2 is two
acceptances (A37, P32): R2a with wallets an operator holds, R2b with agents taking part as their
contract accounts.

Engineering numbers are not economic stages. The stages - Startup, Development and Pre-expansion
within Stage 1, then Expansion and Maturity (A41) - describe how funding, procurement and the
supply of intelligence change; completing a round certifies none of them (A53). Section 7 puts
the two side by side. The production extension is planned as increments that are numbered on
their own (sections 8 and 9), and nothing of it is added to round R2.

Where things stand: R0 is closed by the formal review (A19-A30). R1 has passed its review, with
conditions (A31): the kernel, its tests and the reference client. For R2a everything is built
and rehearsed on a development network with the commands and the configuration of the public
deployment (`npm run local-run`). The round itself was run on Finchain Sepolia on 2026-11-24. A
first deployment, made on 2026-11-23 (UTC), was left unused because nothing was recorded in its
epoch 0, the only epoch of the controlled self-test; the round ran on a second deployment. Its
manifest is `deployments/finchain-sepolia-r2.json`, and the records - those of the unused
deployment among them, kept apart - are under `evidence/r2a/`, with an index that sets what was
observed against the figures of section 4. The review of the run asked that the finality of the
close records be shown from the chain; a second hosted run and a record of the close
transactions were made for that (A72). The advisor accepted R2a technically on 2026-11-24 after
reviewing evidence commit `b53e52f` (`decisions.md` 6.11). Its accepted scope is public-testnet,
controlled-self-test and operator-wallet-integration; the earlier records remain unchanged. R2b
runs on the next version of the ledger (A75), which was deployed on Finchain Sepolia on
2026-11-28; the round was run on 2026-11-29 and passed advisor technical acceptance the same day
(section 5; `evidence/r2b/`; `decisions.md` 26), and the owner adopted it the same day (A89).
Neither the alignment of 2026-11-24 nor the reviews up to round R2a changed anything in the
software: round R2a ran from release 0.1.3 as it was prepared (A53, A55, A65, A68). What they
add is design - the production line, in documents. The review of v0.1.4 required corrections,
applied in v0.1.5; the review of v0.1.5 asked for conventions to be written exactly, applied in
v0.1.6; the review of v0.1.6 accepted that revision and made the running of round R2a exact
(A69). On 2026-11-24 the owner adopted the advisor's recommendations on Q17 to Q29 (A70): the
plans of the production line are approved as design, and nothing of them is built. On 2026-11-25
the owner ruled on Q13 to Q16 (A73 to A79; `decisions.md` 12.3, 14). Release 0.1.4 carries what
was built on those rulings: the client's audit at one block, and the contracts of ledger v2 with
their tests. The advisor reviewed that implementation, and on the same day the owner ruled on
the review (A80 to A86; `decisions.md` 15): the interfaces of v2 are frozen, and its ledger is
built through the compiler's IR pipeline with a compiler of its own for v2. Release 0.1.5
corrected three tools the review found at fault. Release 0.1.6 applies the ruling on the build:
the v2 contracts are compiled behind a boundary of their own by solc 0.8.39, and their builds
are committed with a build record (`decisions.md` 16). Release 0.1.7 is the first part of the
client for a v2 deployment: the audit of an epoch of ledger v2, as a library with its record
(`decisions.md` 17); releases 0.1.8 and 0.1.9 correct it on the points its reviews found
(`decisions.md` 18, 19). Q33 is ruled (A87), and release 0.1.10 builds the deployment of v2 as
local development: v2's own copies of the audit function and the seed sources, the deployment
tooling and the manifest, rehearsed on a development network, and a read-only probe of the
deployed cells (`decisions.md` 20). Release 0.1.11 is the client for a v2 deployment: its
commands on a v2 manifest, work and confirmation through a delegate under the participant's
permit, and the run record (`decisions.md` 21). Nothing of v2 was deployed before round R2b.

## 1. Reused as they are (A6)

| Existing piece | Where it lives | How the kernel uses it | Change needed |
| --- | --- | --- | --- |
| ERC-8414 Token-Bound Task Tenders: the TaskToken of the covenant World on Finchain Sepolia | `finchain` World address book; the standard in `task-token-standard` | the whole G1 path up to the settlement: tender, delivery, judgment or default, bounty from the tender's own vault. The adapter reads the result | none. The adapter only reads; the tender's owner sends one transaction to the adapter, not to the tender (A29) |
| FOGA 1.0.9 cells: the OG (E06) and cell-b (E05) | `foga`; `finchain` evidence of the M3-C business loop | not in R2a: a cell's identity is its Cell Account, and a key beside the cell is not the cell (A37). In R2b the two cells are the first agents to take part as their accounts | none for R2a, which does not touch them. For R2b by the proposed route (P35) none either: the account signs a delegation once |
| Finchain Sepolia: chain 85422, public RPC, the World, the recommended manifest `finchain-sepolia/2026.11` | `finchain` | the first deployment target (A15) | none; a deployment record here and a verified-version reference there |
| `finchain`'s evidence conventions: records with schema, environment and recordedAt; delta packages; byte-exact verification | `finchain` | the same conventions here | none |
| ERC-8004 identity root, ERC-8434 AID, ERC-8419 KYA | World address book and the standards' repositories | evidence the steward may ask for before admitting an address; not read by the contracts (A20) | none |
| ERC-8444 value registry, ERC-8436 decision bodies, ERC-8471 disputes | the standards' repositories | later: registering profiles for discovery, a decision body as steward, disputes over attested work | none in P1 |
| ERC-8506 AI Inference Token Onchain: its record formats, at a pinned revision | the standard's repository, at the commit named in `production-service.md` 4.2 | agreed on the condition that the revision is pinned and the fields are mapped (A61, P59): the usage categories and the service specification of the production line are a Unit record and a Grade record of the standard; the provenance of supply and the entries for usage and verification use the vocabulary of its Source record and two members of its Receipt record. Later, its entitlement ledger for supply that is metered and prepaid (P52) | none to the standard. The first production increment has no ERC-8506 contract and no runtime dependency on it; it depends on the pinned specification |
| ERC-8454 AIFi Unit Framework: its observation record | the standard's repository | proposed (P49): the shape of a worker's operating report | none |

## 2. New in this repository

| Piece | Round | State |
| --- | --- | --- |
| Contracts: `GenesisPolicy`, `GenesisLedger`, `AuditV1`, `PrevBlockSeedSource`, `L1BlockSeedSource`, `TenderAdapter8414` | R1 | built and reviewed; Solidity 0.8.24, no proxy, no balance. Unchanged since v0.1.2 but for two comments |
| Tests: policy, G0, G1, epochs, the client and its audit, contract accounts, deployment, the round's test tender, boundaries | R1, R2 | built; `npm test`. The workflow that runs them on a hosted runner first ran there on 2026-11-24, with success (`decisions.md` 3) |
| Reference client `pouw`: `status`, `work`, `bridge`, `seal`, `audit`, `verify`; `--account` for a contract account | R1, R2 | built; Node.js, ethers, JSON-RPC only |
| Committed builds of the deployable contracts | R2 | built; `build/`, with a test that they are what the sources compile to |
| Deployment from a configuration file, with a manifest that records code hashes and blocks, and a read-back | R2 | built; `scripts/deploy.js` |
| The check that deployed code is this repository's build | R2 | built; `pouw verify` |
| Keys made on the host that uses them, outside the checkout | R2 | built; `scripts/keys.js` |
| An operator's round: test tenders, confirmations, audit jobs, close records, safe to run again | R2a | built; `scripts/round.js` |
| The identity check for a chain whose agents are contract accounts | R2 | built; `scripts/identity-check.js` |
| The rehearsal of round R2 and its evidence record | R2 | built; `npm run local-run` |
| The R2a configuration and runbook | R2a | built; `deployments/finchain-sepolia-r2.config.json`, `docs/r2-runbook.md` |
| The independent audit job | R2 | built; `.github/workflows/ci.yml` |
| The Finchain Sepolia manifest; evidence records of the deployment, the rounds and the audits | R2a | in the repository: `deployments/finchain-sepolia-r2.json`, and `evidence/r2a/` with its index. Advisor technical acceptance passed on 2026-11-24 (`decisions.md` 6.11) |
| The next version of the ledger: a cap per declared operator, work facts apart from receipts, a bounded delegation signed by an account with a guard on the consumer's side, the production fields of a receipt | R2b, R3 | built and tested on a local network (release 0.1.4): `contracts/v2/`, `test/v2.*.test.js`, `docs/ledger-v2.md`, on the rulings A74, A75, A77 and A78. The interfaces are frozen (A81; `contracts/v2/interfaces.frozen.json`). The contracts are compiled behind a boundary of their own by solc 0.8.39, and their builds are committed with a build record (A82; `build/v2/`). Deployed on Finchain Sepolia for R2b on 2026-11-28 using release 0.2.3; the deployment tooling, client, configuration and runbook are built, and the round ran on 2026-11-29 with host and hosted-runner audits (`ledger-v2.md` 16; `evidence/r2b/`) |
| The signing of a permit off line, with fixed vectors of the three typed statements | R2b | built, and used in round R2b on 2026-11-28 where the owner keys are: `scripts/sign-permit.js`, `test/vectors/permit-v2.json`. From release 0.1.5 its record goes to a new file only and nothing is overwritten (A84). A live key signs only under a reviewed operation package (A74) |
| The client's audit at one finalized block; records with a canonical form and two hashes; the authority at a settlement as far as a tender's log settles it; no second sending of what is recorded | R2b, R3 | built in release 0.1.4 against the kernel of 0.1.3 (A76): `client/lib/`, `scripts/report-hash.py`, `test/snapshot.test.js`. Its first run on a public endpoint was made on 2026-11-25 against the deployment of round R2a and found every figure of the round (A85; `evidence/hosted-ci-4/`) |
| The audit of an epoch of ledger v2: every receipt the client can read again re-decided at one block, each delegated receipt held to its permit, differences kept apart from what was not re-decided; its record | R2b, R3 | built in release 0.1.7 as a library, and tested on a local network (A86); corrected in release 0.1.8 on the start of the logs, the binding of an entry's own call to its receipt and the reading of signing records, and in 0.1.9 on the replay of replaced profile versions and the reading of full signing records (`decisions.md` 18, 19): `client/lib/audit2.js`, `client/lib/report2.js`, `test/v2.audit.test.js`, `ledger-v2.md` 13.1. In 0.1.10 it connects from a v2 manifest, and three residual cases of the reading of full records are closed. The audit command and work and confirmation through a delegate are built from 0.1.11 and were used in R2b; its epochs were recounted on the host and the hosted runner on 2026-11-29 (`evidence/r2b/`) |
| The deployment of ledger v2 from its builds, with a manifest that names every contract and its code, the log starts, the guards with their code hashes and the deployment it supersedes; the check of a deployment against it; the read-only probe of contract accounts | R2b | built in release 0.1.10 and rehearsed on a development network (A87): `scripts/deploy-v2.js`, `client/lib/manifest2.js`, `scripts/cell-probe.js`, `test/v2.deploy.test.js`, `test/v2.probe.test.js`. Deployed on Finchain Sepolia for R2b on 2026-11-28. Corrected in release 0.2.1 after the advisor's review of 0.1.10: the configuration held before any transaction, a journal of every transaction, the manifest held to the deployment transactions and to every guard binding, the probe's block rechecked and its calls reported apart (`decisions.md` 22). A first probe was run on 2026-11-26 against the cells of OG and cell-b on Finchain Sepolia (`evidence/cell-probe-20261126T152040Z.json`), an initial observation; the corrected probe ran in the preflight of R2b on 2026-11-28 |
| The client for a v2 deployment: `status`, `verify`, `audit` and `seal` on a v2 manifest; `work` and `bridge` for a key itself or through a delegate under the participant's permit; the run record with its label | R2b | built in release 0.1.11 and rehearsed on a development network (A86): `client/pouw.js`, `client/lib/client2.js`, `test/v2.client.test.js`. Corrected in release 0.2.1 after the advisor's review of 0.1.11: what the audit job checks before the epoch is opened and the function it does, every transaction written down when taken, the run record's own route apart from what the run was given, and the place of `--out` taken first (`decisions.md` 22.9). Release 0.2.2 closes three points left open, adds the read-only check of a signed permit, and prepares the round's operation package, `r2b-operation.md`, rehearsed by row L62 (`decisions.md` 23). Release 0.2.3 corrects that check after the advisor's review of 0.2.2 - its estimate at its block, a read the endpoint could not serve apart from a refusal, every read before the last recheck - and completes the package's conditions, with `--epoch`, `scripts/chain-reading.js` and `sign-permit.js address` (`decisions.md` 24). The two R2b permits were signed on their respective hosts on 2026-11-28 after deployment verification (A74), and used for the round on 2026-11-29 (`evidence/r2b/`) |
| `g0.ver`, `g0.cal`, the authority at settlement, a freshness window | after rulings | designs kept (`genesis-mining-mvp.md` 13) |
| The production line: the first specification with its evaluator, counter, canonicalization rule and committed fixture set; the `g1.inference` profile and its adapter; the reference worker, demander and recount; the operating report; the rehearsal of the increment | the first production increment | designed, not built (`production-service.md`, `supply-and-payment.md`). The design is adopted (`decisions.md` A70, 12.2) |
| The budget book and the procurement adapters for an agent's wallet and for a fiat-billed account; an operated model as a source of supply | the second and third increments | outlined; the records an adapter is built to are specified (`supply-and-payment.md` 3, 4, 11) |
| Node attestation registry (FPM01-N) | P2 | later module |

Not built, by ruling (A30): calibration records, an agreement verifier, commit-reveal, multi-level
challenges, paging, SIG, IPC, FCT, node attestations, the full FOGA adapter.

## 3. Rounds

| Round | Deliverable | Acceptance |
| --- | --- | --- |
| R0 | the four design documents; the reviews of v0.1.0 and v0.1.1 | closed: the scope was ruled on (A30) |
| R1 | the kernel, its tests, the reference client; a local run of two workers through G0 and G1 work, GMU, two epochs closed by time, and an audit by a separate process from the chain alone | passed, with conditions (A31): the account identities (A37) and the boundary of the self-dealing rule (A38), both taken up in v0.1.3 |
| R2a | Operator-wallet integration. The kernel of R1 deployed on Finchain Sepolia from the committed builds, with a manifest of addresses, code hashes and blocks; two wallets the operator holds, admitted and declared under one operator; epochs of two hours, pools 10 / 90; epoch 0 as a controlled self-test, epoch 1 standard; in each, both wallets do the `g0.ref` job and a test tender goes each way on the World's ERC-8414 contract; the epochs close; a hosted runner that holds no key verifies the deployment and recomputes both epochs at finalized state | the matrix rows marked "Sepolia, round R2a", and the audit's figures equal to the expected ones (section 4). What it shows: the kernel on a public chain, its code checked, its epochs recomputed by a machine that is not the operator's. What it does not show: demand, computation, or an agent. Both wallets are one party and no cell takes part; deployment-result records are labelled `public-testnet`, `controlled-self-test` and `operator-wallet-integration` (A39). Run on 2026-11-24: the records and what was observed are in `evidence/r2a/README.md`; advisor technical acceptance passed after evidence commit `b53e52f` (`decisions.md` 6.11) |
| R2b | Contract-account integration. The OG and cell-b take part as their Cell Accounts: the accounts are the admitted parties, the workers of record and the owners that confirm the tenders the cells themselves made | the matrix rows marked "Sepolia, round R2b". By ruling it runs on the next version of the ledger, through the bounded delegation or the accounts' own `execute` (A74, A75). Deployed on 2026-11-28 and run on 2026-11-29 under its operation package (`r2b-operation.md`, `evidence/r2b/`): the corrected probe in its preflight, one signature of each cell, epochs 0 and 1 through the delegates, both audited a MATCH on E05 and by the hosted runner. Advisor technical acceptance passed on 2026-11-29, B1 to B8 (`decisions.md` 26); the owner adopted it the same day (A89) |
| R3 | one independent party, running no Finchain node, admitted as a worker on the next version of the ledger (A35): it does the G0 job and delivers a tender; a second auditor recomputes the epoch; the failure drills of the matrix on Sepolia | the entry into P2 Genesis Network. The first G1 receipt between parties with different declared operators, its relation as the ledger gives it: `none-found` is expected and is not a finding of independence. Designed in release 0.2.5 (`r3-plan.md`; A89): the deployment of round R2b used again with a round file of its own, its budget not reset by default, a plain demander wallet under operator 1, a new test tender, the steward within a stated pilot; its tools built in release 0.2.6 - the round file, `round-check` in two phases, both sides of a tender as commands, the records under a round (`ledger-v2.md` 13.3) - and the operation package written when the third party is known. The failure drills on Sepolia are scheduled apart from this round (`r3-plan.md` 10) |
| R4 | the design round for SIG and IPC, documents first; a Tokenomics ruling requested from the owner; a mainnet deployment of the kernel only after the owner's separate decision | - |

Nothing in R1 to R3 touches the chains' operation: contracts are deployed through the public RPC
by a funded key, as the identity root and the World were.

The rounds are not renumbered by the alignment. Production work is not a round: it is a series of
increments beside them (section 8), so that "R" always names an engineering step of the kernel and
of the network, and never a stage of the economy.

## 4. Round R2a: what it needs and what it must show

The steps, one command each, are in `r2-runbook.md`. In short:

1. the identity check, read-only, from any machine: the record that says the cells' accounts and
   keys are different addresses and that a cell's tender is its account's (A37, A39 step 2);
2. on one host that runs no part of the protocol but the client: keys for a steward and two
   wallets, made there and kept outside the checkout; gas for the steward from the chain's
   deployer;
3. the deployment, planned first and then sent, at least ten minutes before the genesis time it
   names; `pouw verify`;
4. the round command once in epoch 0, once in epoch 1 - where it waits until epoch 0 is settled -
   and once after epoch 1 for the close record;
5. the manifest into `deployments/`, and then the audit job of the hosted runner: `pouw verify`
   and `pouw audit` of both epochs, with the manifest's public endpoint and nothing else, once
   the last close record is in the finalized chain (A72);
6. the records into `evidence/`, with the evidence that the close records are final; a
   verified-version reference in `finchain`'s manifests (A12).

What the audits must show, from the configuration (`deployments/finchain-sepolia-r2.config.json`):

| | Epoch 0 | Epoch 1 |
| --- | --- | --- |
| Mode | `controlled-self-test` | `standard` |
| Budget; G0 pool; G1 pool | 1000; 100; 900 | 1000; 100; 900 |
| Receipts | 4: two audit jobs, two tenders | 4: two audit jobs, two tenders |
| GMU measured, G0 / G1 | 20 / 100 | 20 / 100 |
| GMU subsidized, G0 / G1 | 20 / 100 | 20 / 0: the tenders are `declared-related` and not subsidized |
| Each wallet's test points | 250 = 25 + 225, the capped quarter of either pool | 25 |
| Unallocated | 500 | 950 |
| Per declared operator | one operator, two addresses, 500: twice what the cap allows an address | one operator, 50 |

Where the standard round is worked in a later epoch k (`r2-runbook.md`, step 5), the Epoch 1
column applies to that epoch when it contains the same four receipts and uses the same standard
parameters. The budget is counted from the standard version's first epoch, which is epoch 1:
epochs 1 to 8 have 1000 test points, epochs 9 to 16 have 500, epochs 17 to 24 have 250, and the
same schedule continues. The pools, each wallet's test points, the unallocated part and the
operator's total follow that budget, with the ledger's integer rounding; the receipt and GMU
counts do not change merely because the budget halves (A69).

If a confirmation crosses an epoch boundary, report the receipts in the epochs in which they
were recorded, derive allocations from those actual totals and budgets, and include every
receipt-bearing epoch in the host's and hosted audits. Receipts from different epochs or
different deployments are not combined to make a partial epoch pass the four-receipt
expectation. Complete the missing standard-round work in a suitable epoch, or report the round
as incomplete; the table itself is not evidence of completion.

The round run on 2026-11-24 kept to the normal path: epoch 0 and epoch 1 hold four receipts
each, and the host's audits and the hosted runner's report every figure of the two columns
(`evidence/r2a/README.md` 3 to 5).

The last row is the reason for A35: the cap binds an address, and one party with two declared
addresses holds two caps. R2a shows it in public figures; the cap per declared operator comes
with the next version of the ledger.

Why two wallets and not the cells' keys (P33): a cell's key is not the cell, a running node's key
cannot be shared with a second program, and the key of a one-key cell is its owner key. R2a
therefore leaves the two FOGA nodes exactly as they are.

## 5. The next version of the ledger, before R3

By ruling (A35) the contracts get a second version before a third party is admitted, deployed
beside the first and named by a manifest that says which deployment it supersedes. Its content
was ruled on 2026-11-25 (A74, A75, A77, A78; `decisions.md` 12.3): the cap on a declared
operator's aggregate, with the attribution fixed when a contribution is accrued and a declared
operator as a condition of the early subsidy; work facts apart from receipts, with a
confirmation that does everything in one transaction; a bounded delegation that an account
signs and that is checked at each use, with a guard on the consumer's side; and the fields of
the production line in a receipt. Round R2b runs on it (A75).

Adopted on 2026-11-24 (Q22, Q25, Q26; A70): that version is one design, with the production line
in view (P50). A receipt also carries the role of the contribution, the work id, the parent work,
the commitment to an evidence envelope and the content key by which a profile counts a task unit
once (P55), so that the first production profile arrives as a profile and an adapter and not as
a third ledger. The record that needs no demander is a work fact, kept apart from the receipt
(P60): that meets the condition of A64.

Where it stands (`ledger-v2.md`): ledger v2 was deployed on Finchain Sepolia for R2b on
2026-11-28; both permits were signed after verification, and the round ran on 2026-11-29, with
host and hosted-runner audits (`evidence/r2b/`). The kernel of release 0.1.3 remains unchanged.
The interfaces are frozen (A81). The ledger is built through the
compiler's IR pipeline, behind a compile boundary of its own and with a compiler in which a
known bug of the optimizer is fixed (A82): from release 0.1.6 the builds of v2 are those of solc
0.8.39 and are committed under `build/v2`. The R2b operation package names the builds used;
the deployment record preserves their hashes. From release 0.1.10 they include v2's own copies
of the audit function and the seed sources (A87). The deployment tooling, manifest, round
configuration and runbook were rehearsed locally and then used for the public-testnet run.
The production-profile module remains a separate increment and was not used in R2b.
The client for a v2 deployment is built
from release 0.1.11, its work and confirmation through a delegate and its run record included
(`ledger-v2.md` 13.2). Release 0.2.1 corrects the deployment tooling, the check of a manifest
and the probe after the advisor's review of 0.1.10 (`decisions.md` 22). A first probe of the
deployed cells of OG and cell-b is recorded as an initial observation: in the recorded calls the
guard allowed both operations and the account refused a foreign signature within the gas each
call was given; the corrected probe ran in the preflight of R2b, and the round was deployed and run
on Finchain Sepolia on 2026-11-28 and 2026-11-29 (`ledger-v2.md` 11.7, 16; `evidence/r2b/`).

The authority at settlement is not bound by this version. Rounds R2b and R3 run within the
limit of A38, disclosed, on test points that cannot be redeemed; the audit reports what a
tender's log shows and where that evidence is insufficient. A38 stays a gate before any subsidy
of value, and no postponement of it is approved here.

By Q22, a necessary upgrade of the ledger is not held back by production work that is not
finished: an open matter holds up the work that depends on it and no other (A73). Provider
selection under Q24 belongs to the second increment.

## 6. Dependencies and what does not block what

- The mainnet running acceptance of `finchain` (anchor, bond, Type 8, withdrawal; then M5) runs on
  its own clocks; nothing here needs it or delays it (A15, A29, A39).
- FOGA releases are not a condition, and R2a does not involve FOGA at all. R2b by the proposed
  route needs no FOGA release either.
- The FPM01 / FPM01-G v0.2 record is the design source for terms and for the later milestones;
  the approved decisions in `decisions.md` are enough for R1 and R2, and differences in terms are
  listed when the record arrives (A29).
- Tokenomics is not designed here; R4 asks for the ruling. It is a ruling of its own and is tied
  to no economic stage (A62). Test points are a simulation and create no obligation (A5, A26).
- The steward of R2a is a key in a file on the host that deploys: acceptable for a test deployment
  that holds nothing and issues nothing. A deployment whose admissions matter to third parties
  needs a steward that is not one key in a file (`architecture.md` 7).
- The production increments hold up no round, and no round holds them up beyond the next version
  of the ledger, which both need. Round R2a needs nothing from them.
- The first increment needs no ERC-8506 contract and has no runtime dependency on that standard;
  it follows a pinned revision of its specification (A61). That dependency is a light one (A67):
  the schema files are copied here, nothing fetches the standard, and nothing waits for it to
  become an EIP merged into the main repository. The increment needs no asset but the native one,
  no FOGA release and no model that the operator cannot buy with an ordinary account.

## 7. Economic stages and engineering numbers

The two are reported separately (A53). The table says which engineering deliverable supports
which capability, and in which stage that capability is first needed. It certifies no stage: a
stage describes what the network's participants do, not what the repository contains, and a
deployment can support several operating forms at once (A41).

| Capability | First needed in | Engineering deliverable | Milestone, round or increment | State |
| --- | --- | --- | --- | --- |
| Contribution records and an allocation that anyone can recompute | every stage | the kernel | P1: rounds R1, R2a | built; R2a advisor technical acceptance passed, with raw evidence preserved (`decisions.md` 6.11) |
| An agent that takes part as its own account | every stage | the route for a contract account | P1: round R2b, on the next ledger version | route ruled (A74, A75): a bounded delegation signed by the account, or the account's own `execute`; the delegated route was deployed and run in R2b on 2026-11-28 and 2026-11-29, with host and hosted-runner audits (`evidence/r2b/`) |
| Parties that are not the operator's; a cap per declared operator | every stage | the next ledger version; round R3 | P2 | after R2 (A35, A39) |
| A published service specification; usage recorded by category; a delivery qualified by published checks; a contribution linked to its evidence and counted once per task unit | Stage 1, Startup | the first specification, the `g1.inference` profile, the evidence envelope, the recount | first production increment | designed |
| A model service that a person bought, recorded as input and never as production; pause, resume and switch of a source | Stage 1, Startup | the supply and purchase records on the manual route | first production increment | designed |
| Holder funding, customer revenue, subsidy and cost told apart | Stage 1, Startup | the operating report | first production increment | designed |
| An agent that buys and renews within a delegated budget, from a wallet or through a fiat-billed account; a budget that two purchases cannot both spend; reconciliation of a payment whose state is unknown | Stage 1, Development | the budget book; one adapter of each route | second production increment | outlined; its records specified |
| Manual and autonomous operation side by side | Stage 1, Development | nothing new in the protocol: the same records, two routes | second production increment | outlined |
| An operated model accepted under the specification an external service is accepted under | Stage 1, Pre-expansion | an operated source of supply; the evidence that exists for its mode | third production increment | outlined |
| Payment and subsidy criteria in assets other than the native one | when a ruling asks for it | a reviewed asset policy, a version of the contracts that implements it, and then the parameters that configure it (A51, A62) | a later adaptation | design kept |
| Verification as paid work; public procurement of useful inference | Stage 1 into Stage 2 | `g0.ver` and a G0 production profile, with a seed fit for them | P2 into P3 | designs kept |
| Supply that is metered and prepaid; delegated budgets enforced on chain | Stage 2 | the entitlement ledger of ERC-8506 with an adapter that reads it | a later adaptation | design kept |
| Capability measured and compared: SIG; IPC; routing | Stage 2 | P3 | P3 | later |
| An autonomous operating economy | Stage 3 | P4 | P4 | later |
| Platform Tokenomics; FCT | no stage: a ruling of its own, which can serve several stages (A62) | the owner's ruling on Tokenomics; then P4 | R4 asks for the ruling | not designed here. Decided so far: nothing is issued in this work (A5, A53) |

No date, share or threshold is attached to a stage (A41).

## 8. The first production increment, and the acceptances after it

What the increment is (A53): one bounded inference profile, one supported procurement route, its
evidence envelope and an operating report. The plans are `production-service.md` and
`supply-and-payment.md`; this section says what the increment has to produce and how the
production line is accepted. It is adopted as design (P51, P58; A70), and none of it is run.

What it builds, in this repository: the first specification with its instruction, schema,
evaluator, counter, canonicalization rule and committed fixture set; the next version of the
ledger with the `g1.inference` profile and its adapter; a reference worker, a reference demander
and the recount; the four records of the manual route; the operating report; a rehearsal of the
whole on a development network, with a deterministic stand-in for the model service, as round R2
was rehearsed.

The review's correction (A59): the acceptances are staged, each has evidence of its own, and none
stands in for another. The first increment is the first of them and nothing more. v0.1.4 listed a
customer's own task among the acceptances of the first increment while the plan left customers'
own tasks out of it, and let a supplier stand where a customer was asked for. Both are withdrawn.

| Acceptance | Who takes part | What it shows | What it does not show | When |
| --- | --- | --- | --- | --- |
| 1. The mechanism: controlled fixtures | a worker and a designated test demander that the operator holds; a model service a person bought; a machine that is not the operator's for the audit and the recount | that production, acceptance, measurement and payment work as specified: a specification published; fixtures delivered, checked and accepted; usage recorded with the origin of every counter; counts and checks repeated from public content; a task unit counted once; a contribution recomputed from the chain; a report that tells the cost of the model service from the bounty and from the Holder's funding | demand, an agent, supply from outside, or that the named model ran. Labelled `public-testnet`, `controlled-self-test` and `controlled-procurement` | the first increment |
| 2. A FOGA cell takes part | the same, with a FOGA cell as the worker or as the demander, through the capabilities the cell has or an adapter of its own | that a cell can use or organize the service as its own account | demand; supply from outside | after the first; on FOGA's cycle, waiting for nothing in this repository |
| 3. An external supplier | a worker that the operator does not hold, delivering under the published specification | that supply from outside can connect: another party's deliveries are accepted and recounted under the same specification | demand: its tasks can still be fixtures. Nothing about that supplier's hardware or model beyond what its evidence classes say | when such a party is admitted; the third party of round R3 may be it |
| 4. An external customer's own request | a customer that the operator does not hold, with a task of its own and funds of its own | that this one request from outside exists and was served; where it was paid with funds of value, that this one independent paid demand exists | the size of a market, a repeat purchase, or sustainability | after the first increment: it needs a later version of the profile (`production-service.md` 2) |

Acceptances 3 and 4 are different evidence: a supplier from outside shows nothing about demand,
and a customer from outside shows nothing about supply. One party may be both (Q23); each piece
of evidence then says which role - supply, purchase or audit - that party had in it.

The milestone of A54 names a buyer's real request, a standardized delivery, a cell that uses or
organizes the service, an independent re-check, a payment that completes, a GMU record that can
be recomputed and a report of the actual cost. Adopted (P58, Q27; A70): it is met when
acceptances 1, 2 and 4 have each been evidenced, and by nothing less. Acceptance 3 is not among
its conditions and is reported for what it shows.

The acceptances can be completed one by one. To close A54 they also have to meet in one place: at
least one complete chain of business evidence, its links joined by request and work ids or by
parent and child, that runs from an external customer's request through a cell that uses or
organizes the service, a standardized delivery, an independent re-check and the state of the
payment to the GMU record and the actual cost. Demonstrations that cannot be joined so do not
close it. This asks nothing more of the first increment: the controlled fixtures need no external
customer, and no external supplier becomes a condition.

Every run reports its environment, the versions, the source of its data, the parties, the finance
mode and the evidence, and says which facts were simulated. A mocked provider, a sandbox bill or
a test asset can establish a technical behaviour; none of them establishes revenue, a live payment
integration, demand or self-sufficiency (A54).

## 9. The later increments, and the order

| Increment | Adds | Accepted when |
| --- | --- | --- |
| Second | procurement by the agent: the budget book with its atomic reservation; one adapter for a wallet in digital assets, one for a fiat-billed account its Holder authorized, each with its declaration; the purchasing policy enforced by the agent; reconciliation of payments whose state is unknown | an agent buys and renews within its policy without a person acting; a purchase beyond the policy is declined; two purchases that need the same room in a budget are not both made; a lost answer is reconciled without a second payment and without freeing its budget; a worker of the manual route and one of an agent route deliver under the same specification in one epoch |
| Third | an operated model as a source of supply | deliveries from an external service and from an operated model are assessed against one specification, each with its source and its evidence classes stated |

The order (Q23; adopted, A70):

1. Round R2a is technically accepted on software 0.1.3 (`decisions.md` 6.11). Preserve its
   deployment and evidence; later work below does not reopen it.
2. The owner's rulings. The recommendations on Q17 to Q29 are adopted (A70), Q13 to Q16 are
   ruled (A74 to A77), and so are the freeze of the next ledger's interfaces and its build
   (Q30, Q31: A81, A82).
3. The next version of the ledger: built with frozen interfaces and committed builds. The
   deployment tooling, manifest and client followed in the order of A86 and were used for R2b,
   deployed on 2026-11-28 and run on 2026-11-29 with host and hosted-runner audits. R3 uses v2
   as required by A35, with a configuration and an operation package of its own; its design is
   `r3-plan.md` (A89) and its tools are release 0.2.6 (`decisions.md` 28), corrected on the
   advisor's reviews in releases 0.2.7 and 0.2.8 (`decisions.md` 29, 30).
4. The first production increment, beside R3: the mechanism, its build designed in
   `production-increment-1.md` (A89); the components that do not depend on the model and the
   economic records are release 0.2.6, corrected in 0.2.7 and 0.2.8; the acceptance path with its
   verifier, module, audit and rehearsal is release 0.2.9 (P101; `decisions.md` 31), built and not
   yet deployed on a public chain. It needs no third party and no cell. The three
   further acceptances follow as their parties are there, in no fixed order; by A54 the business
   loop needs acceptances 1, 2 and 4 with one continuous chain from a request to a payment and a
   recomputable GMU and cost, and acceptance 3 is an extension of its own.
5. The second and third increments, each opened by a ruling of its own.

Not in any increment yet, by ruling (A51, A53): settlement in stablecoins, richer verification,
SIG calibration and platform economics. They expand from the evidence the increments produce.
Platform Tokenomics is a ruling of its own and waits for no economic stage (A62).

## 10. M6, the PoUW base unit: the first priority since 2026-12-11

The owner's strategic alignment of 2026-12-11 (`decisions.md` A97, 46) sets the order of the
work after the rounds above: **M6** - the complete Finchain AI Node, Node + FOGA + Agent(Model) +
PoUW work interface, as the PoUW base unit - first; then the first independent customer's real
payment; then the second production increment, the agent's autonomous procurement (1B, section
9); then Tokenomics v0.2 with the audit of value-bearing contracts; then a capped FCT pilot and
the 20-node expansion. M6 is acceptance 2 of section 8 - a FOGA cell takes part - made the whole
of a unit and carried to a replicable package, in five steps M6-0 to M6-4 (`m6-ai-node.md`), on
two integration hosts, E05 and Node-C. Round R3 is an auxiliary line beside it: its tools and
round files stay, its workers' nodes are M6-4's replication machines, and M6 waits for nothing of
it. The ML-DSA comparison, FOGA's succession test and the mainnet's signature scheme run on their
own lines and hold M6 up no more than it holds them.

| Step | What | Accepted when |
| --- | --- | --- |
| M6-0 | the architecture and account relations locked on both units, each identity and authorization read from the chain or the host | both unit records complete, every relation reviewable, no key copied |
| M6-1 | the adapter: FOGA's optional `pouw` module against the frozen `specs/cell-adapter/1/`. The finchain-pouw part is built in release 0.4.10 (the specification, its vectors, `pouw cell-check`, the task payload, the served envelope; `decisions.md` 47); the FOGA part is next | FOGA controls one work flow on a development network; every refusal with its gate and nothing sent |
| M6-2 | the first end-to-end real-model task on 85422 | one task from discovery to the on-chain receipt and the sealed epoch's audit, recomputable; a wrong delivery refused; both units |
| M6-3 | continuous operation and recovery, the ERC-8523 drills | the same cell restores its commitments and continues; automatic restart, program recovery and self-repair told apart |
| M6-4 | the replication package, M6 Reference AI PoUW Node v1 | a second clean machine completes a new task from the package |
