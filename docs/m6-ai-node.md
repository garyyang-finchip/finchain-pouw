# M6: the PoUW base unit - integration design and implementation package

Status: **design of release 0.4.9; the first part of M6-1 built in release 0.5.0 (section 5.2:
the frozen `specs/cell-adapter/1/` with its vectors, `pouw cell-check`, the task payload in the
tender's URI, `confirm --envelope-url`); Q34 and Q35 ruled on 2026-12-14 (`decisions.md` A98:
`cell-b` to the current FOGA release at M6-0, the Node-C cell born now, both units under operator
1); M6-0 begun the same day - `cell-b`'s worker part read on E05 (`decisions.md` 48.2), its one
key kept (A99), the steward's tool for Node-C's admission in release 0.5.1 (5.1); the FOGA reads
on E05 and the birth of the Node-C cell are the owner's next acts.** M6 is Finchain's first
priority since 2026-12-11 (`decisions.md` A97, 46): the first complete, replicable Finchain AI
PoUW base unit - Node + FOGA + Agent(Model) + PoUW work interface -
that finds a task, decides whether to take it, does the work with its own intelligence, is verified,
is paid, records its costs and goes on working after a failure. This package is the five things the
advisor asked for first (46.1): the capability and gap matrix of what exists (section 3), the
interfaces and authorization paths of the four parts (section 4), the plan of M6-0 to M6-4 with
its acceptance checklists and tests (section 5), the two integration hosts and their isolation
(section 2), and the execution and evidence plan of the first end-to-end task on Finchain Sepolia
85422 (section 6). Nothing here is built yet; what exists is reused as it is, and nothing accepted
is rebuilt. No contract is changed, no chain node or FOGA node is stopped or reconfigured by this
package, no FCT is issued. Release 0.5.0 builds what section 5.2 lists under this repository
and changes nothing else of this package's plan.

## 1. What M6 is, and what it is not

**Finchain AI PoUW Cell = Node + FOGA + Agent(Model) + PoUW work interface** (P165):

| Part | Does | Never |
| --- | --- | --- |
| Node | verifies Finchain's blocks, state and receipts independently (`QUALIFIED` under the node kit of the `finchain` repository: the finalized block's hash and state root equal to the public chain's, caught up after a restart); gives the unit trusted chain access on its own loopback | earn anything by being online or synced; decide anything |
| FOGA | the autonomous cell: its account, identity, authorizations, budget, memory, decision records and keyed operations; it discovers, decides, executes, submits and reconciles | hold a chain's management key, or act outside its operator's allow-list and its policy's budget |
| Agent(Model) | real inference from any compatible model service or local model, named by an opaque label, its key on the node alone | be named in any public record; decide a reward |
| PoUW interface | task discovery, acceptance of the task's terms, execution, submission, verification, payment, the contribution record and the accounting | change the ledger's frozen interfaces, or make the four parts one program |

The unit is the standard full reference form of a Finchain AI Node (FPM01-N, `decisions.md` 11),
not an entry condition: a light agent over RPC, a GPU supplier and an independent verifier still
take part by protocol. Four programs installed on one computer is not M6: M6 is accepted when the
four form a work loop that the chain and the unit's own records show, with FOGA controlling the
flow and not a person's script making the decisions.

Three levels are accepted apart and M6 is the first alone (46.2): the base production unit (M6:
Node + FOGA + Model complete one checkable real PoUW work); the economic loop ((3): an independent
customer buys, revenue and cost reconcile); the autonomous economic unit ((4): the agent procures
its next round within its budget, 1B). Then the FCT incentive and the multi-node economy.

## 2. The two integration hosts

The owner chose both of his qualified verifier nodes on 2026-12-11: **E05 (Node-B) and Mac Mini
II (Node-C) together, each a complete unit** (A97, P166). Two units from the start give the
cross-machine evidence M6-4 needs - Linux x86-64 on a cloud host and macOS arm64 on a desk - and
Claire's Node-D and Victor's Node-E then replicate from a package two machines have already run.

| | Unit E05 | Unit Node-C |
| --- | --- | --- |
| Node | Node-B, host B of both chains: the Sepolia and the mainnet stacks under compose, the public RPC behind Caddy, the mainnet challenger | Node-C, both chains under the node kit (`join.sh`), `QUALIFIED` |
| Chain access of the cell | the host's own Sepolia node on the loopback (the port the compose file exposes; read at M6-0), never the public endpoint | `http://127.0.0.1:8545`, the kit's Sepolia port |
| FOGA | `cell-b`, the owner's second cell on Finchain Sepolia (born on FOGA 1.0.9 as the systemd unit `foga-cell-b`, ERC-8004 agent 7, the agreed exception to the E06-only rule); its FOGA version, account revision and store read at M6-0, upgraded to the current release where the release notes allow | a new cell born on Node-C by `foga join` against the `finchain` repository's address book, through the local node |
| Model | the owner's provider configuration on E05 (round I2, phase 1), entered into the cell with `foga model set`, the key in the cell's 0600 key file | the owner's key for Node-C, entered the same way; the same or another model |
| PoUW worker of record | `cell-b`'s account, admitted on the R2b policy under operator 1 since round R2b (`cell-account-integration`); its guard binding read at M6-0 | the new cell's account, admitted and declared by the steward under operator 1 |
| Demander | `inf-demander` on E05 under operator 3, the key of rounds I1, I2 and phase 1 | the same demander: one demander, two workers |
| Isolation | the cell is its own systemd unit, directory, keys and store beside the node stacks; it uses no key of the node, of the chain or of the mainnet; the mainnet challenger and the public RPC are not touched; the cell's runner is bounded by its own daily call and act caps, and the host's memory headroom is read at M6-0 before the runner is enabled | the cell and the node in their own directories; the Binance quant work on the same machine kept apart by directory, user and ports (the owner's rule of 2026-12-07) |
| What it adds | the first unit on the reference prototype host of FPM01-N | the first unit on a machine the node kit built, the path every replicating node takes |

Neither unit's Finchain node is a condition for the other; a unit that is not ready waits and the
other goes on.

## 3. What exists, and what is new: the capability and gap matrix

Read against release 0.4.8 of this repository, FOGA 3.0.2 (`garyyang-finchip/foga`, `main` of
2026-12-08; the npm packages `@finchtech.ai/foga` and `@finchip.ai/foga` are the same program) and
the `finchain` repository's node kit v1.1. "Exists" means built, tested and run; "new" means M6
builds it. Read again on 2026-12-14 against FOGA 3.2.0 (`main` 53f9324; releases 3.1.0, 3.1.1 and
3.2.0 of 2026-12-12 and 13: nine upstream locks, ERC-8548 revision 2 and ERC-8458 income
statements, FOGA-Cell-v5, 21 covenants, 96 capabilities): nothing in 3.2 is a `pouw` module, and
every row of 3.2 below stands; the cell account's revision is still 3, and the release `cell-b`
moves to at M6-0 is the current one (Q34, ruled 2026-12-14, A98) - 3.2.1 as of 2026-12-14
(`main` 90ae2d3, a conditional covenant never missing from the manifest).

### 3.1 Node

| Capability | State | Where |
| --- | --- | --- |
| A verifier node of both chains on E05 and on Node-C, agreeing with the chain at a finalized block | exists | `finchain`: host B's stacks; the node kit's `join.sh <chain> status`, verdict `QUALIFIED` |
| Local RPC on the loopback for programs on the host | exists | the kit's ports (Sepolia 8545, mainnet 18545); host B's compose ports |
| A node restarted and `QUALIFIED` again | exists | the kit's acceptance |
| A statement of the node's cost | exists as a declaration | `role-payment-matrix.md` M6 row; `economics.costs` of the cell's report |

Nothing new. The node is a condition read at M6-0 and M6-3, not a thing M6 builds.

### 3.2 FOGA

| Capability | State | Where |
| --- | --- | --- |
| A cell account (owner, operator, guardian; revision 3), ERC-8004 identity, birth, migration | exists | `docs/cell-account.md`, `foga cell init`, `foga join` |
| The catalog as the authorization boundary: call permission, business gates (safety, skill, policy, verifier, budget), wallet permission; a decision record for every act attempt | exists | `src/tools/catalog.ts`, `src/node/policy.ts` |
| Budget: daily value, per-operation value, daily fees, concurrent commitments; the on-chain daily cap of the account | exists | `cell.config.json` `policy.budget` |
| Keyed, exactly-once operations; idempotent jobs; a job interrupted is continued and nothing is sent twice | exists | the kernel's store; the Loop D recovery drill |
| Watchers: heartbeat, discovery of open ERC-8414 tenders, settlement of what the cell committed to, withdrawal of credit | exists | `src/node/watchers.ts` |
| The runner: a model proposing acts the catalog judges; daily call cap, acts per tick; a model failure consumes nothing | exists | `src/node/runner.ts`, `foga node run --model endpoint` |
| The model: any endpoint speaking `chat-completions` or `messages`, the key in a 0600 file, the model named by an opaque label everywhere | exists | `foga model set`, `docs/inference.md` |
| ERC-8506 metering of the cell's own model calls: series, requests, receipts; priced at the owner's declared price, shown as usage and cost, never as a name | exists | `foga inference ...`, `docs/inference.md` |
| Economics report: ERC-8414 revenue, gas, inference cost, declared costs; coverage; known net cash flow; the replenishment path bounded by income | exists | `docs/economics.md` (the base of (4), 1B) |
| Books under ERC-8548, completeness under ERC-8523, self-assessment | exists | `docs/ledger.md`, `docs/completeness.md` |
| Entrances: CLI, MCP over stdio and HTTP, HTTP API, A2A; API keys by level | exists | `docs/mcp.md` |
| Skills as ERC-8338 packages run in an isolated worker: `foga-probe`, `finch-extract-verify` | exists | `docs/join.md` |
| Preflight of a cell: world, account, budget, keys, standing, skills, documents, public, model, completeness, books | exists | `foga node preflight` |
| Taking a tender whose acceptance authority is `InferenceVerifierV1` and whose task document is this repository's | **new**: the skill gate reads a `foga.task/1` document and refuses any other; the verifier gate knows the hashlock and the addresses the policy lists | the PoUW extension module (section 4) |
| Committing an answer before it is seen, revealing it after the deadline, keeping the salt and the envelope | **new** | the same |
| A skill that produces the profile's answer with the cell's own model and checks its form before anything is sent | **new** | `pouw-extract/1` (section 4.3) |
| Serving the delivery's envelope for the demander to fetch | **new** as a document class; the documents server exists | `/documents/pouw/...` |

### 3.3 Agent(Model)

| Capability | State | Where |
| --- | --- | --- |
| A real model answering the profile's structured extraction, the answer canonical and bound by hash | exists on the manual route | `scripts/model-answer.js`, rounds I2 and phase 1 |
| The same under FOGA's own runner, metered by the cell, named by label | **new** (the skill of 4.3 over `foga model`'s endpoint) | the PoUW extension module |
| Usage and cost recorded; provider, model and endpoint withheld from public evidence | exists on both sides | `inference-operation.md` 12; `docs/inference.md` |

### 3.4 PoUW

| Capability | State | Where |
| --- | --- | --- |
| Ledger v2 on Finchain Sepolia (`finchain-sepolia-r2b`, extended by the `g1.inference` profile as `finchain-sepolia-i1` and `-i2`): admissions, operators, receipts, GMU, epochs, sealing, audit | exists, run | `ledger-v2.md`, `evidence/r2b`, `evidence/i1`, `evidence/i2` |
| A contract account as a participant: direct entry through its own `execute`, or a delegate under its permit with the cell guard | exists, run in R2b | `ledger-v2.md` 2 to 5; `FogaCellGuard` on the deployment |
| The `g1.inference` profile: the acceptance set committed by a root, the task document, commit and reveal, `InferenceVerifierV1` as the acceptance authority, `InferenceModuleV1` recording the receipt, the audit re-deciding each path | exists, run on 85422 and on 8454 (phase 1) | `production-increment-1.md`, `client/lib/inference/` |
| The demander's side: demand, decide, confirm, recover; the round as one process | exists | `pouw inference ...`, `scripts/inference-round.js` |
| The worker's side: commit, reveal, the envelope with the supply block | exists as a command a person runs with files | `pouw inference commit`, `reveal` |
| The task document reachable by a worker on another machine | **new**: today the task document and the published set are files on the demander's host | section 4.4 |
| The envelope reaching the demander from a worker on another machine | **new**: today a file handed over | section 4.4 |
| A read-only check that a cell account is ready to be a worker: admitted, declared, its guard bound, its operator allow-list holding the pairs the flow needs | **new** | `pouw cell-check` |
| The failing-result test: a wrong delivery refused on the record | exists | `decide` refuses on the record; L-rows of the inference tests |
| Economic work records: the service record, the contribution record, cost attribution, related-party lines | exists | `specs/economics/1/`, `role-payment-matrix.md` |
| The frozen machine-readable interface the cell's adapter is built against | **new** | `specs/cell-adapter/1/` (section 4.2) |

### 3.5 The whole

| Capability | State |
| --- | --- |
| A real-model task from discovery to the on-chain receipt and the audit, with a person running the commands in order on one host | exists (rounds I2 and phase 1) |
| The same with the cell deciding and acting, the demander elsewhere, two units on two machines | **new**: M6-1 and M6-2 |
| The unit restarted in the middle and finishing without a second send or a second payment | exists for FOGA's own tender flow (the Loop D drill) and for the client's steward and tender steps; **new** for the PoUW flow inside the cell (M6-3) |
| A second clean machine installing the package and completing a new task | **new**: M6-4 |

## 4. Interfaces and authorization paths

### 4.1 The product boundary, kept

Three programs, three repositories, as ruled on 2026-11-23 (`decisions.md` A6, A8, A10 and A12;
`finchain` never a FOGA dependency, FOGA never needing Finchain, `finchain-pouw` chain-neutral, FOGA
getting only an optional PoUW adapter): `finchain` provides the chain and the node; `finchain-pouw`
provides the work interface, the records and the audit, and knows nothing of FOGA but the guard
interface it already has; FOGA provides the cell and acts through the catalog.

The adapter is therefore **an optional extension module of FOGA** by FOGA's own documented seams
(`docs/extending.md`: a kernel module, a catalog module, a doctor rule, a configuration block; no
new contract), active only on a cell whose configuration has a `pouw` block and absent on every
other cell, so that `make foga-isolation` of `finchain` and FOGA's own cross-chain tests pass
unchanged (P167). It ships on FOGA's own release cycle and is reviewed on FOGA's terms; M6 does
not couple a Finchain milestone to a FOGA release, as the M3 restart ruled: M6-1 is accepted
against whichever FOGA release carries the module, and `finchain-pouw` changes nothing for it but
the specification it publishes and the demander-side tools of 4.4.

What `finchain-pouw` publishes for it is the frozen, versioned **cell-adapter specification**
`specs/cell-adapter/1/`: the ABI fragments the module calls (ERC-8414 `submitFulfillment`;
`InferenceVerifierV1` `reveal`, its read functions and its events; `InferenceModuleV1` and the
ledger's reads for the receipt), the task document and the task-URI payload (4.4), the encoding of
the commitment (`production-increment-1.md` 5: `keccak256(abi.encode(COMMIT_DOMAIN, chainId,
taskContract, tokenId, contentKey, worker, keccak256(canonical answer), salt))`), the canonical
form of an answer, the envelope schema and the published-set membership proof, each with test
vectors. The module is built against the specification and never imports this repository.

### 4.2 The flow, and who signs what

The seven steps the advisor named, as acts of the cell through its catalog, each a keyed operation
with a decision record, the first refusal ending the attempt:

| Step | Capability (new, in FOGA's `pouw` module) | Reads or sends | Signs | Gates |
| --- | --- | --- | --- | --- |
| discover | `pouw_tender_list` (read): tenders on the deployment's ERC-8414 contract whose acceptance authority is the deployment's `InferenceVerifierV1`, open, within the lookback | reads the contract and the verifier | nobody | - |
| evaluate | `pouw_precheck` (act, ephemeral): the task document fetched from the tender's task URI and checked against the task hash the tender binds (4.4); the profile and its version those the module supports; the fixture's membership proof against the set root the task document names; the deadlines against the policy's minima; the bounty against the reward floor; the acceptance authority the one the `pouw` block names; the account admitted and under its operator for the current epoch (a read of the policy); the budget | reads | nobody | `safety`, `pouw-profile`, `policy`, `verifier`, `admission`, `budget` |
| accept | the runner's or the watcher's decision to go on; no transaction | - | - | - |
| execute | `pouw_answer` (act without a transaction): the skill `pouw-extract/1` over the cell's configured model with the profile's instruction and schema; the answer canonicalized; C1 (form) checked locally; the usage metered as one ERC-8506 request | the model's endpoint | nobody | `skill`, `model-budget` |
| submit | `pouw_commit` (act, commitment): the commitment of the answer, the salt kept in the cell's store, sent as `submitFulfillment(tokenId, c, "finchain-pouw:commitment")` through the account; the envelope built and kept | sends through the account's `execute` | the operator key; the account is the fulfiller | the taking gates again at the moment of sending |
| settle, part 1 | `pouw_reveal` (act): after the commit deadline, `reveal(...)` through the account with the salt, the canonical answer, the membership proof and the envelope's hash; the envelope published under `/documents/pouw/<chainId>/<tokenId>-<submissionId>.json` | sends through the account | the operator key | the window; the same submission once |
| settle, part 2 | the demander's `decide` and `confirm` (this repository, unchanged); the cell's watcher reads the outcome, the payment and the ledger's receipt | reads | nobody | - |
| reconcile | `pouw_status` (read): per tender the state - open, eligible, refused, committed, revealed, settled, refused on the record, unrevealed, paid, receipt - and the cost of the model request; the economics report takes the bounty as ERC-8414 revenue and the request as inference cost, as it does today | reads | nobody | - |

The authorization path, part by part (P167):

| Who authorizes | What | How |
| --- | --- | --- |
| The cell's owner | the operator may call `submitFulfillment` on the deployment's ERC-8414 contract and `reveal` on its `InferenceVerifierV1` through the account | the (target, selector) pairs added to the account's operator allow-list (`setOperatorAllowedBatch`), as FOGA's own `labour` scope group adds the 8414 pairs; the `pouw` scope group of the module |
| The cell's owner | the module may run: the deployment manifest, the verifier, the profile version, the acceptance authority | the `pouw` block of `cell.config.json`: `{manifest: <path or URL of a finchain-pouw deployment manifest>, manifestSha256, profile: "g1.inference", profileVersion, lookbackBlocks}` |
| The cell's policy | reward floor, deadline minima, counterparty level, daily and per-operation value, concurrent commitments, the model's daily calls | `policy` and `runtime.model` as they exist |
| The PoUW steward | the account is a participant: admitted and declared under its operator from an epoch | `setAdmission`, `declareOperator` (`scripts/r3-steward.js` or the deployment's steward tools); for `cell-b` done in round R2b, read again at M6-0 |
| The ledger | a direct entry by the account is the account's own gate; a delegated entry would need a permit and the guard | `ledger-v2.md` 2 to 5; M6 uses the direct entry only |
| The demander | the task's terms: the bounty, the windows, the set root, the task URI | `pouw inference demand`, unchanged but for `--task-uri` now carrying the payload of 4.4 |
| Nobody | a chain management key, a node's key, the model's key beyond the cell's own file | by construction: the node environment refuses an owner's, guardian's or deployer's key; the model's key is in no record |

Identities to fix and make reviewable at M6-0, per unit: the node (its name, host, kit version,
verdict); the cell (FOGA version, account address and revision, ERC-8004 agent id, owner,
operator and guardian addresses, the store's path); the PoUW worker (the account itself, its
admission, its operator, its guard binding version); the operator of record on the ledger; the
authorization (the allow-list pairs, the `pouw` block, the policy); the model (the label, the
declared price, the key file's path and mode, the daily call cap). The record is
`finchain-pouw.m6-unit/1` (section 6), one per unit, with no key and no model name.

### 4.3 The skill `pouw-extract/1`

An ERC-8338 package like `finch-extract-verify`, minted by the cell's operator and offered: its
input is the task document's instruction and schema hashes, the fixture's document and the
request id; it calls the cell's configured model once through FOGA's model adapter with the
profile's instruction (the text the specification publishes, carried in the package and checked
against the hash the task document names) and returns one JSON object in canonical form, the
usage report of the call and a run receipt. It runs in the skill worker; it reads no key. Form is
checked before the commit (C1: one object following the schema); grounding and the reference (C2,
C3) are the chain's and the demander's, as the profile defines them. A package hash binds the
skill to one profile version: a new version of the profile is a new package.

### 4.4 The task document and the envelope across machines

Today the task document and the published set are files on the demander's host, and the envelope
is a file the worker hands over. For a worker that is a cell on another machine (P168):

- The tender's `taskURI` carries a payload `finchain-pouw.task-uri/1`: the task document (whose
  canonical hash is the tender's task hash), the fixture's input document and its membership
  proof against the set root, and the published set's URL with its SHA-256 for a worker that
  wants the whole set. Under a size cap the payload is a `data:application/json;base64,` URI and
  needs no server; above it the URI is HTTPS and the payload names its hash, so that what is
  fetched is checked against what the tender binds. The first task uses the data URI.
- The envelope's hash is in the reveal already; the envelope itself is served by the cell's
  documents server at `/documents/pouw/<chainId>/<tokenId>-<submissionId>.json`, and the
  demander's `confirm` takes `--envelope-url` beside `--envelope`, checking the hash. A cell with
  no public URL hands the file over, as today.
- `pouw inference demand --task-uri` builds the payload; `pouw inference read` shows it.

Built in release 0.5.0, with two differences from the lines above: the payload is built by
`demand --publish data` (or `--publish <https base URL>`, the file written with `--publish-out`),
`--task-uri` staying what it was, a URI given as it is; and the payload is read and checked by a
step of its own, `pouw inference task <tokenId>`, whose record is `finchain-pouw.inference-task/1`
(exit 2 when it is not a task a worker may act on). The cap is 8192 bytes of URI (`--data-cap`).
What a cell must compute and send is frozen in `specs/cell-adapter/1/README.md` sections 4 to 6,
with the vectors; the schema is `specs/cell-adapter/1/task-uri.schema.json`. `confirm` now refuses
an envelope - file or URL - whose hash is not the one the verifier holds for the reveal.

## 5. M6-0 to M6-4: the plan, the acceptance checklists, the tests

Each step is delivered and accepted on its own; a step's record is one JSON file under
`evidence/m6/` with its index. The order within a step is the chain's clock and nothing else.

### 5.1 M6-0: lock the architecture and the account relations

| What | On E05 | On Node-C |
| --- | --- | --- |
| The node | `bash` reads of host B's Sepolia stack: the finalized head against the public chain | `join.sh sepolia status`  ->  `QUALIFIED` |
| The cell | `foga cell status`, `foga node preflight` on `cell-b`: version, account, revision, agent id, binding, skills, model (none yet), the store | `foga join` through the local node, then the same reads |
| The worker | `pouw cell-check --manifest deployments/finchain-sepolia-i2.json --account <address>` (new, read-only): admitted, operator, guard binding, the allow-list pairs the flow needs, the account's balance | the steward admits and declares the new account; then the same check |
| The model | `foga model set ... --test` on each cell with the owner's key for that host; `foga model price`; `foga inference issue` and `authorize` for the label | the same |
| The budget | the policy's caps written for the first task: value and fees for two tenders a day, one concurrent commitment, the model's daily calls | the same |
| The record | `finchain-pouw.m6-unit/1` per unit: the identities of 4.2, each read from the chain or the host, no key, no model name | the same |

Acceptance: both records complete; every relation of 4.2 reviewable from them; no key copied; the
mainnet challenger and the public RPC on E05 untouched (their process list and the RPC's answer
before and after). Ruled by the owner on 2026-12-14 (A98): `cell-b` is upgraded to the current
FOGA release at this step, the Node-C cell is born now and takes the module by configuration
later, and both units are declared under operator 1; and (A99) `cell-b` keeps its one key for
M6.

The reads of M6-0, as commands, each read-only and each from the repository's own directory on
the host (release 0.5.1 or later checked out; no key file named, none read). On E05 the node's
RPC is bound to the host's private network address (`node-b/.env` `B_BIND_IP`, port 8545 - a
tailnet address on E05), not the loopback, so the address is read from the host first. For
`cell-b`'s account - its Cell Account `0x2Dd0c30383EcD6414e0b9DD6F10bf27BFe8715BB`, the one of
round R2b (`r2b-operation.md` 3), admitted and bound to the cell guard since that round, owner
wallet `0x7dCE041276791F2371EA2e77F99119f22D32cd81`:

    cd <the finchain-pouw checkout> && git pull --ff-only && npm ci --omit=dev
    RPC="http://$(ss -ltn | awk '{print $4}' | grep -E ':8545$' | head -1)"; echo "$RPC"
    node client/pouw.js status --manifest deployments/finchain-sepolia-i2.json --rpc "$RPC"
    node client/pouw.js cell-check --manifest deployments/finchain-sepolia-i2.json --rpc "$RPC" \
      --account 0x2Dd0c30383EcD6414e0b9DD6F10bf27BFe8715BB --out out/m6-0-cell-b.json
    foga cell status && foga node preflight

**Done on 2026-12-14** (the owner, release 0.5.0; `decisions.md` 48.2, A99): the check read
`cell-b` at the finalized block 1387621, epoch 175 - admitted, operator 1, the guard bound,
the profile in force, revision 3, one key as owner, operator and guardian, 0.0055 ETH; the
`submitFulfillment` pair allowed, the `reveal` pair not (the `pouw` module's to open, and not
consulted for a one-key account). The record is `evidence/m6/m6-0-cell-b-cell-check.json`. The
owner keeps the one key for M6 (A99). The FOGA reads of `cell-b` and its move to the current
release (3.2.1) are the owner's next acts on E05.

On Node-C, the cell is born through the local node (FOGA's own command; the address book is the
`finchain` repository's, chain 85422), the steward admits it from E05, and the check is run:

    # Node-C: the node qualified, the owner wallet holding gas on chain 85422
    npx -y @finchtech.ai/foga join \
      --world https://raw.githubusercontent.com/garyyang-finchip/finchain/main/chain/world/finchain-sepolia.json \
      --rpc http://127.0.0.1:8545
    foga cell status                       # prints the new Cell Account's address

    # E05: the steward of round R2b admits the account from the next epoch; plan first (read-only)
    K=~/pouw-keys/finchain-sepolia-r2b; M=deployments/finchain-sepolia-i2.json; O=out/m6-0-admit
    A=<Node-C account address>
    ARGS="--manifest $M --rpc $RPC --account $A --operator 1 --keys $K --out $O"
    node scripts/cell-admit.js plan $ARGS
    node scripts/cell-admit.js send $ARGS --yes

    # Node-C, from the next epoch on
    cd <the finchain-pouw checkout> && git pull --ff-only && npm ci --omit=dev
    node client/pouw.js cell-check --manifest deployments/finchain-sepolia-i2.json \
      --rpc http://127.0.0.1:8545 --account <Node-C account address> --out out/m6-0-cell-c.json
    foga cell status && foga node preflight

`cell-check` exits 0 with READY, 2 with findings (each naming the read and what was expected: an
admission the steward has not made, a profile not in force, a pair a separated operator has not
been given); either way its record is the unit's worker part of `finchain-pouw.m6-unit/1`,
pasted back by `cat`. The two allow-list pairs it reads are in `specs/cell-adapter/1/vectors.json`
under `selectors`; for a one-key cell they are recorded and not required (A99), and for a cell
with a separated operator the `pouw` module of M6-1 opens them as its scope group, as FOGA's
other modules open theirs. `cell-admit` (release 0.5.1, L124) admits, declares and binds the
guard only where the policy does not have it so, sends only with `--yes`, and never sends a
transaction twice; it funds nothing - the cell's owner funds the account at its birth.

### 5.2 M6-1: the FOGA-PoUW work adapter

Built in two places, in this order:

1. `finchain-pouw`: `specs/cell-adapter/1/` with its vectors; `pouw cell-check`; `--task-uri`
   payloads and `--envelope-url`; the tests that a commit made by any address under the
   specification's encoding opens on the verifier (the vectors are the module's tests too).
   **Delivered in release 0.5.0**: the specification (`README.md`, nine sections, frozen), six
   ABI fragments, `task-uri.schema.json`, `vectors.json` with its generator
   (`scripts/cell-adapter-vectors.js --check`), `client/lib/inference/task-uri.js`,
   `client/lib/inference/cell-check.js`, `demand --publish`, `inference task`,
   `confirm --envelope-url`, the stand-in `contracts/v2/testing/MockFogaCellAccount.sol` (the
   revision-3 views, the operator allow-list and `execute`; no FOGA build product), and rows
   L120 to L123 of `ledger-v2.md` 14 (`test/cell-adapter.test.js`), where the operator key of a
   stand-in account commits and reveals through the account under the specification's encoding
   and the account is paid.
2. FOGA: the `pouw` module - `src/core/pouw.ts` (ABI fragments and reads from the
   specification), `src/tools/pouw.ts` (the six capabilities of 4.2), the skill package
   `pouw-extract/1`, the `pouw` configuration block and scope group, a doctor rule, the module's
   tests on anvil with a stand-in model: a tender taken end to end; the same tender asked twice
   answered once; a commit refused after the deadline, a reveal refused before it; a model
   failure, an exhausted call budget and a timeout each a refused or failed decision and nothing
   sent; the cell killed between commit and reveal and revealing once after the restart.

Acceptance: FOGA controls one work flow on a development network - every operation under an
allowed decision of the runner or the watcher, no act by a person's script - and the refusals
above each with its gate and nothing broadcast. FOGA's existing acceptance suite unchanged;
`make foga-isolation` of `finchain` passing on the release.

### 5.3 M6-2: the first end-to-end real-model task on 85422

Section 6. Acceptance: one task from discovery to the on-chain receipt and the sealed epoch's
audit, every record recomputable; the failing-result test refused on the record; both units.

### 5.4 M6-3: continuous operation, self-maintenance and recovery

The ERC-8523 rows, each a drill with its record (`finchain-pouw.m6-drill/1`):

| Drill | Expected | Shown by |
| --- | --- | --- |
| The cell restarted (`systemctl restart`, or SIGKILL and start) with no task open | identity, operator, balance, store and the model's label unchanged; the heartbeat resumes | `foga cell status` before and after; the AID anchor |
| The node restarted | `QUALIFIED` again; the cell's reads through the loopback resume after the node is back, and a read that failed meanwhile is a failed call, not a verdict | the kit's status; the cell's journal |
| The cell killed between commit and reveal | the reveal sent once after the restart from the salt in the store; nothing re-committed | the operation store; the chain's events |
| The cell killed between `pouw_answer` and `pouw_commit` | the answer kept with the job, the commit made once, or the job failed and left alone - never two commits | the same |
| The model endpoint refusing or timing out for an hour | `runner-model-error` entries; the call budget not exhausted beyond the day's cap; no task taken on a missing answer | the journal; the ERC-8506 requests |
| A skill package altered on disk | refused before execution by its package hash; restored from the package the program carries (`skill_update`) | the preflight's `skills` row |
| The node's binary or the cell's program damaged | detected by the kit's or npm's integrity check and reinstalled from the published version; recorded as human-initiated recovery where a person ran it | the record says which |

What is told apart in the record: a service manager's automatic restart (the unit comes back,
nothing else), the program's own recovery of an interrupted job (keyed operations), and
self-repair in ERC-8523's sense (a damaged component detected and restored without a person).
Acceptance: the same cell restores its commitments and continues, never a new identity claiming
old tasks; the boundary of human intervention named per drill.

### 5.5 M6-4: the replicable base unit

The package: the `finchain` node kit as it is; `foga join` with the module's release and the
`pouw` block; the steward's admission; the owner's model key entered on the machine; a checklist
of the reads of 5.1 and the first task of section 6. On a second clean machine - Node-D or Node-E
first - the same public software is installed, an independent identity and work key made, the
operator's own model connected, one new task completed, the receipt and the economic records
obtained and checked by the operator. The product is **M6 Reference AI PoUW Node v1**: the
installer, the capability matrix (section 3 as it stands then), the acceptance report, the
fault-recovery record and the recomputable economic records. ERC-8523's multi-generation
self-replication is a separate acceptance, not claimed by an install.

### 5.6 The tests, by repository

| Repository | Tests |
| --- | --- |
| `finchain-pouw` | the cell-adapter vectors (commitment, canonical answer, task-URI payload, envelope); `pouw cell-check` on the rehearsal's cell stand-in; `demand --task-uri` and `confirm --envelope-url` in the rehearsal; a recount of an M6 epoch |
| FOGA | the module's anvil tests (5.2); the recovery drills of 5.4 on a development network |
| `finchain` | the node's `QUALIFIED` after a restart (exists) |

## 6. The first end-to-end task on 85422: execution and evidence plan

| What | Value |
| --- | --- |
| Deployment | `deployments/finchain-sepolia-i2.json`: ledger v2 of round R2b with the `g1.inference` profile, version 2 in force; the ERC-8414 contract `0xfA4ED44c3A06f9087D98BEfb99f69ff43b381908`; `InferenceVerifierV1` `0x3471398200911efe407CdDb458f0D128dCdD0114` |
| Demander | `inf-demander` on E05, operator 3; a fresh acceptance set of six fixtures under a new profile version registered one epoch ahead (as round I2 did), five for the two units and one whose reference is wrong on purpose |
| Workers | the two cells, each under operator 1 - the owner's; the record names the units and their common control: a controlled self-test, labelled `controlled-self-test`, `cell-account-integration`, `m6` |
| Bounty | 0.002 ETH per tender, the native asset; commit window 900 s, reveal window 1800 s after it, as round I2 |
| Task distribution | the data URI of 4.4 |

The run, in order, each step a command on the host named, the executor sending nothing:

1. On E05 the demander registers the version and funds nothing new (the units hold their own
   gas); `pouw inference demand` mints and funds one tender per fixture in the first epoch, each
   with its task URI.
2. Each unit's runner discovers the tenders, prechecks them, answers with its model, commits; the
   watcher reveals after the commit deadline and publishes the envelope. Nobody types a command on
   the units during the epoch.
3. After the reveal deadline the demander decides each delivery with its set and confirms the
   settled ones with the envelopes fetched by URL; the deliveries of the wrong-reference fixture
   are refused on the record, and so is any answer that differs from its reference.
4. The epochs are sealed; `pouw audit --require-sealed` on E05 and the hosted runner recompute
   them; `pouw inference read` shows each delivery's path.
5. Each unit's `pouw_status`, economics report and inference report are exported; the M6 records
   are written: `finchain-pouw.m6-task/1` (the tenders, the deliveries, the receipts, the audits,
   the units' decision records and operation ids, the model usage and cost per unit as usage and
   cost, the gas) and the units' `m6-unit` records of 5.1.

What the evidence shows: that each unit, by its own decisions, took a task, produced an answer
with a real model, bound it before the reference was seen, revealed it, was paid to its account,
and has a receipt the audit re-decides; that a wrong delivery is refused; that the records
reconcile revenue, model cost and gas per unit. What it withholds: the provider, the model's
name and the endpoint of either unit (labels and hashes only); every key. What it does not show:
demand or payment from outside, independence from the project, or that the model consumed the
compute it reported; a qualified delivery proves conformity with the task's acceptance rules and
nothing more.

## 7. What waits, and what is decided elsewhere

- The second production increment - the agent procuring its model service within a delegated
  budget (`roadmap.md` 9) - is (4), 1B, on top of the M6 unit; FOGA's replenishment path and budget
  books are its base. Not in M6.
- The first independent customer ((3)) uses the M6 unit as it is, with a task of the customer's own
  under a later version of the profile; not in M6.
- The G0 audit job by the cell under a permit, and the delegated entry through the guard: exist
  since R2b; M6 uses the direct entry and leaves them as they are.
- R3 goes on beside M6 as an auxiliary line (`decisions.md` 46); its workers' nodes are the
  machines of M6-4.
- The mainnet 8454 gets the unit after M6-2 and M6-3 hold on 85422, by the owner's rule that PoUW
  goes to the mainnet when the Sepolia tests are done (A90); not in this package.

## 8. Proposals

| Id | Section |
| --- | --- |
| P165 | 1: the definition of the unit, its four parts and their boundaries; the reference form, not an entry condition; a work loop shown, not an install |
| P166 | 2: two integration units, E05 and Node-C, each complete, each through its own node, apart in keys, directories and failure domains; one demander |
| P167 | 4.1, 4.2: the adapter as FOGA's optional `pouw` module by its own seams, against the frozen `specs/cell-adapter/1/` this repository publishes; the authorization path by allow-list pairs, the `pouw` block, the steward's admission and the direct entry |
| P168 | 4.4: the task-URI payload carrying the task document, the fixture and its proof; the envelope served by the cell and fetched by hash |
| P169 | 4.3: the skill `pouw-extract/1` bound to one profile version by its package hash, with C1 checked before the commit |
| P170 | 5: the five steps, each with its acceptance and its record; M6-3's drills telling automatic restart, program recovery and self-repair apart |
| P171 | 6: the first task - the i2 deployment, one demander, two units under common control, a wrong-reference fixture, the data URI, what is shown and withheld |
| P172 | 5.5: M6 Reference AI PoUW Node v1 as the replication package, Node-D or Node-E its first clean machine |
| P173 | 5.2, `specs/cell-adapter/1`: the cell adapter specification version 1 frozen from release 0.5.0 - the deployment's reads, the readiness of an account, the task payload, the worker's flow, the served envelope, the records, the vectors; what version 1 leaves out |
| P174 | 4.4, `specs/cell-adapter/1` 4: the task payload's two carriers, the 8192-byte cap of the data URI, a label carrying nothing, every part checked against the chain and never against the carrier |
| P175 | 5.1, `specs/cell-adapter/1` 3: `pouw cell-check` as M6-0's first act on each unit - one block, read-only, exit 2 on any finding; the two allow-list pairs by their selectors; the balance floor |
| P176 | 4.4, `specs/cell-adapter/1` 6: the envelope served at the cell's documents endpoint and taken by the demander by its hash alone, `confirm` refusing a file or a URL whose hash is not the one revealed |

Q34 (which FOGA release `cell-b` moves to before M6-1, and whether the Node-C cell is born now)
and Q35 (whether the two units stay under operator 1) were ruled by the owner on 2026-12-14 as
suggested (`decisions.md` A98, 12.6): 3.2.0 at M6-0, the Node-C cell now, both under operator 1.
