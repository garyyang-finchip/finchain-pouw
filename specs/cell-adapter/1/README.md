# The cell adapter, version 1: a FOGA cell as a worker of the g1.inference profile

This specification says what a program on another machine - FOGA's `pouw` module, or any
other worker - must read, compute and send to take a tender of the g1.inference profile on a
deployment of ledger v2, byte for byte, so that it can be built and tested against this folder
alone (M6-1, docs/m6-ai-node.md 5.2). It is frozen from release 0.5.0: a change of any rule
here is version 2 in a new folder, and the vectors of version 1 stay as they are.

The product boundary holds (docs/decisions.md A6, A8, A10, A12): this repository never imports
FOGA; FOGA gets an optional adapter against this folder and nothing of this repository's build
products. What the two sides share is what is written here, the ABI fragments under `abi/`, the
schema `task-uri.schema.json` and the vectors in `vectors.json`.

Files of this folder:

| File | What it is |
| --- | --- |
| `README.md` | this specification |
| `abi/TaskToken8414.json` | the functions and events of the ERC-8414 tender contract the adapter uses |
| `abi/InferenceVerifierV1.json` | the verifier: `configOf`, `reveal`, `revealOf`, `outcomeOf`, the events |
| `abi/InferenceModuleV1.json` | the module, read only: the demander's `confirm` is not the worker's |
| `abi/GenesisPolicyV2.json` | the policy's reads: admission, operator, guard, epochs, the profile in force |
| `abi/GenesisLedgerV2.json` | the ledger's reads: receipts, content-key owner, epoch summary |
| `abi/FogaCellAccount.views.json` | the views of a FOGA cell account (revision 3) the readiness check reads |
| `task-uri.schema.json` | the task payload a tender's URI carries (section 4) |
| `vectors.json` | every value of sections 3 to 7 computed for the development fixtures and fixed stand-in inputs (section 8) |

Notation is that of `specs/g1.inference/1/commitments.md`: `keccak256` is the EVM's; `abi.encode`
is Solidity's with 32-byte words; hex is lower-case with `0x`. "The client" is `client/pouw.js`
of this repository, whose code is the reference implementation of every rule here.

## 1. What the adapter is, and what it is not

The adapter is the worker's side of the profile's acceptance path
(`specs/g1.inference/1/commitments.md`; `docs/production-service.md`): it finds tenders, reads
the task they carry, has an answer produced, commits to the answer, reveals it, and serves the
envelope. It does not decide (`decide` is anyone's, after the reveal deadline, with the demander's
set), does not confirm (`confirm` is the demander's), does not count units (the ledger's) and does
not evaluate against the reference (the verifier's, on the reveal).

The worker of record is the cell's account: the ERC-4337-style contract account FOGA runs
(`FogaCellAccount`, revision 3), which is the `fulfiller` of the commitment and the `msg.sender`
the verifier sees. The account sends through its `execute(target, value, data)`, called by its
operator key under the account's allow-list (section 3). No key of the account is read, copied
or known by anything in this repository; the adapter's records name addresses and nothing else.

The adapter uses the direct entry of the ledger only: the account itself calls the contracts.
No permit and no delegate are involved in version 1 (`docs/ledger-v2.md` 2 to 5 describe the
delegated entry; it is not part of this specification).

## 2. The deployment the adapter reads

The adapter is configured with one deployment manifest of schema `finchain-pouw.deployment/2`
(for example `deployments/finchain-sepolia-i2.json`), named by path or URL and pinned by its
SHA-256. From it the adapter takes, and takes nothing else:

| Field | Use |
| --- | --- |
| `chainId` | the chain; every encoding below binds it |
| `contracts.GenesisPolicyV2`, `contracts.GenesisLedgerV2` | the policy and the ledger |
| `contracts.TenderAdapter8414V2` (or the deployment's task token, where the manifest names one) | the ERC-8414 contract the tenders are minted on |
| `contracts.InferenceVerifierV1` | the acceptance authority a tender of the profile must name |
| `contracts.InferenceModuleV1` | the module the policy's profile must name |
| `contracts.FogaCellGuard` | the guard the account is expected to be bound to |
| `profiles["g1.inference"].version`, `.unitSetRoot`, `.fixtureSet` | the profile version in force, its set root, where the published set is |

Everything the manifest states is checked against the chain before it is used: the profile in
force for the current epoch (`GenesisPolicyV2.activeProfile(keccak256("g1.inference"), epoch)`)
must name the manifest's module and the manifest's version; a tender's `unitSetRoot`
(`InferenceVerifierV1.configOf`) must be the profile's. A manifest that disagrees with the chain
stops the adapter with nothing sent.

## 3. The readiness of a cell account

Before any transaction, and again whenever the adapter starts, the account is read at one block.
The reads, in order, with the value each must have; the client's `pouw cell-check --account`
makes them and records `finchain-pouw.cell-check/1`:

| Read | Must be |
| --- | --- |
| `eth_getCode(account)` | not empty |
| `GenesisPolicyV2.isAdmitted(account)` | true |
| `GenesisPolicyV2.operatorOf(account)` | not 0: the operator of record the ledger pays |
| `GenesisPolicyV2.guardOf(account)` | `(FogaCellGuard of the manifest, version >= 1)` |
| `GenesisPolicyV2.currentEpoch()` then `activeProfile(key, epoch)` | a profile with `module` = the manifest's `InferenceModuleV1` |
| `account.ACCOUNT_VERSION()` | 3 |
| `account.owner()`, `account.operator()`, `account.guardian()` | the operator not the zero address; all three recorded |
| `account.operatorValidUntil()` | 0 (no limit) or later than the block's time |
| `account.operatorDailyValueCap()` | recorded; no transaction of the flow carries value |
| `account.operatorAllowed(tenderContract, 0x` + selector of `submitFulfillment(uint256,bytes32,string)` + `)` | true |
| `account.operatorAllowed(verifier, 0x` + selector of `reveal((address,uint256,uint256,bytes32,bytes32,bytes32[],uint256,bytes,bytes32,bytes32))` + `)` | true |
| `eth_getBalance(account)` | at least the gas of a commitment and a reveal (the client's default: 0.001 ETH) |

The two selectors are in `vectors.json` under `selectors`. The pairs are added to the account's
allow-list by its owner (`setOperatorAllowedBatch`), never by the adapter: an adapter that finds
a pair missing stops and says so.

A one-key account - `owner()` and `operator()` the same key, as `foga join` makes a cell - acts
as its owner (FOGA's cell account, revision 3): the allow-list, `operatorValidUntil` and the
daily cap are not consulted for it. For such an account the check records the pairs, the
validity and the cap and counts none of them as a finding (`oneKey` true in the record), and the
adapter sends through the account as the owner. The policy's reads are findings for any account.
The pairs are listed so that the day the keys are separated the owner knows what to open.

## 4. The task payload

A tender of the profile binds its task by `taskOf(tokenId).taskHash`, the `keccak256` of the
canonical task document (`finchain-pouw.task-document/1`, `client/lib/inference/chain.js`
`taskDocument`; canonical form per `specs/g1.inference/1/canonicalization.md`, RFC 8785). The
document is small, but a worker elsewhere also needs the fixture's input text and its membership
proof, which the chain does not hold. The tender's `taskURI` carries them as a payload
`finchain-pouw.task-uri/1` (`task-uri.schema.json`):

| Member | Content |
| --- | --- |
| `taskDocument` | the task document the tender binds |
| `fixture.id`, `fixture.document` | the fixture's id in the set and its input text, exactly as published |
| `fixture.contentKey` | `keccak256` of the canonical task description of the document under the specification (`canonicalization.md` 3) |
| `fixture.referenceCommitment` | the set's commitment to the fixture's reference (`commitments.md` 1) |
| `fixture.proof.siblings`, `fixture.proof.positions` | the membership proof of the leaf (`keccak256` of the content key followed by the reference commitment) to the set root (`commitments.md` 2), `positions` as a decimal string |
| `publishedSet.name`, `.root`, `.sha256`, `.url` | the published set (its committed form), for a worker that wants all of it; `sha256` and `url` may be null |

Two carriers:

- **data**: `data:application/json;base64,` followed by the base64 of the payload's canonical
  text (RFC 8785). The client stores it when it is at most 8192 bytes (`--data-cap`); a payload
  that large or larger is served. A data URI whose base64 is not canonical (re-encoding changes
  it) is refused.
- **https**: an HTTPS URL; the demander serves the canonical text there. The client names
  `<base>/<tokenId>.json` and writes the text with `--publish-out`. Redirects are refused; a
  document over 1 MiB is refused.

Any other URI (a label such as `finchain-pouw:g1.inference/1/acc-1`) carries nothing: the task
document then travels by hand, as before release 0.5.0, and an adapter that cannot read it does
not take the tender.

The adapter verifies a payload against the chain, never against its carrier, and acts only on a
payload with no finding (`client/lib/inference/task-uri.js` `verify`):

1. `keccak256(canonical(taskDocument))` equals the tender's `taskHash`.
2. `taskDocument.profile` is `g1.inference` and `taskDocument.profileVersion` the version in force.
3. `taskDocument.specification.instruction` and `.schema` are the hashes of the instruction and
   schema the adapter carries (`specs/g1.inference/1/instruction.md`, `output.schema.json`).
4. The content key recomputed from `fixture.document` under the specification equals
   `taskDocument.contentKey` and `fixture.contentKey`.
5. The proof opens the leaf to the verifier's `configOf(tenderContract, tokenId).unitSetRoot`,
   which equals `taskDocument.fixture.root` and `publishedSet.root`.

Section 5 of the vectors holds a payload, its canonical text, its hash and its data URI.

## 5. The worker's flow

Every step is one of the client's `pouw inference` steps; the adapter reproduces the reads and
the encodings and sends through the account. Times are the chain's block times.

| Step | Reads | Computes | Sends |
| --- | --- | --- | --- |
| discover | tenders are found by `Transfer` from the zero address on the tender contract within the lookback; a tender is open for the worker when `acceptanceAuthorityOf(tokenId)` is the verifier, `isTenderCancelled` is false, `tenderTermsOf.asset` is the zero address, `submitBy` is 0 or later than now, `maxCompletions` is 0 or `completionsOf + pendingOf < maxCompletions`, `escrowBalanceOf >= (pendingOf + 1) * rewardPerCompletion` (the contract's own rule, credits owed aside), and `configOf(...).commitDeadline` is later than now | - | - |
| read the task | `taskURI(tokenId)`, `taskOf(tokenId)`, `configOf(tenderContract, tokenId)`, `tenderTermsOf(tokenId)` | the checks of section 4 | - |
| answer | - | the model's answer as one JSON object; `canonicalResult` (RFC 8785, ECMAScript number text); C1 locally: one object valid against the schema, canonical bytes within `outputLimitBytes` | - |
| commit | `submissionCountOf(tokenId)` for the id the commitment will get | `answerHash = keccak256(canonical bytes)`; a 32-byte salt kept; `c = keccak256(abi.encode(COMMIT_DOMAIN, chainId, tenderContract, tokenId, contentKey, account, answerHash, salt))`, `COMMIT_DOMAIN = keccak256("finchain-pouw.inference.commit/1")`; the envelope of the delivery (section 6) built now with the next submission id, kept | `account.execute(tenderContract, 0, submitFulfillment(tokenId, c, "finchain-pouw:commitment"))` before `commitDeadline` |
| reveal | `revealOf(tenderContract, tokenId, submissionId).revealedAt` = 0 | the reveal input | `account.execute(verifier, 0, reveal({tenderContract, tokenId, submissionId, contentKey, referenceCommitment, siblings, positions, answer bytes, salt, envelopeHash}))` after `commitDeadline`, before `revealDeadline` |
| serve | - | - | the envelope at the cell's documents endpoint (section 6) |
| watch | `outcomeOf`, `submissionOf`, `creditOf(tokenId, account)`, the ledger's `receiptOfContribution` | the state per tender | `withdrawCredit(tokenId, account)` through the account when a credit is there (the account's `labour` pairs of FOGA cover it) |

The worker is the account (`fulfiller` = `account`): the commitment names the account, not the
operator key, and a commitment made under another address does not open for the account. One
answer per tender: a second commitment of the account on the same tender is another submission
with another envelope, and the profile counts a content key once per version (`commitments.md`
7) - an adapter commits once per tender.

Exactly once: the salt and the envelope are written before the commitment is sent, keyed by
`(chainId, tenderContract, tokenId)`; a restart between commit and reveal finds them and reveals
once; a reveal found on chain (`revealedAt` not 0) is not sent again. A commitment whose salt is
lost cannot be revealed and is refused as unrevealed after the reveal deadline: the adapter
treats a missing salt as a stop, never as a reason to commit again.

Deadlines: the verifier refuses a commitment at or after `commitDeadline` and a reveal at or
after `revealDeadline` or before `commitDeadline`; `decide` by anyone comes after
`revealDeadline`; the tender's `judgmentWindow` is the demander's bound on `confirm`. The adapter
sends a reveal with a margin of at least one block before `revealDeadline`.

## 6. The envelope the cell serves

The envelope is `finchain-pouw.envelope/2` (`client/lib/inference/envelope.js` `build`): the
delivery's domain, work, specification, supply, usage, delivery, verification, funding, payment,
availability and statements, with `envelopeHash = keccak256(canonical text without envelopeHash)`.
The reveal carries the hash; the envelope itself is served by the cell at

    /documents/pouw/<chainId>/<tokenId>-<submissionId>.json

as its canonical JSON text, over HTTPS where the cell has a public URL, else handed over as a
file. The demander's `pouw inference confirm --envelope-url <URL>` fetches it, re-derives every
hash it states (`checkEnvelope`), and refuses it unless `envelopeHash` is the one revealed on
chain for that tender and submission and the envelope names that tender and submission.

What the envelope names of the worker: the account as `work.worker`, the operator of record as
`work.operators.worker`, the model as `specification.model` (a label), the supply as the cell
declares it (`supply.form` one of the forms, with its facts), the usage counted by a named
counter (`specs/g1.inference/1/measurement.json`), the payment's `recipient` as the account. The
cell's operator key, the model's key and the endpoint's key appear nowhere in it.

## 7. Records and refusals

The adapter's records are its own (FOGA's decision records); the two of this repository it must
be able to read are `finchain-pouw.cell-check/1` (section 3) and `finchain-pouw.inference-task/1`
(`pouw inference task <tokenId>`: the payload and its findings at one block). Both are read-only
records: no key, nothing sent.

A refusal is the contract's own revert, decoded by the verifier's and the tender contract's
errors in the fragments; a read the endpoint could not serve is never recorded as a refusal.

## 8. The vectors

`vectors.json` (schema `finchain-pouw.cell-adapter-vectors/1`) is written by
`node scripts/cell-adapter-vectors.js` from the development fixtures
(`specs/g1.inference/1/fixtures-dev.json`, pinned by SHA-256 in `inputs.fixtureSet`) and the
fixed stand-in inputs under `inputs`: chain 31337, addresses that are nobody's, two fixed salts.
An adapter that reproduces every value below from the inputs implements sections 3 to 6:

| Member | What to reproduce |
| --- | --- |
| `set.leaves[].leaf`, `set.root` | every leaf and the root of the development set |
| `fixture.contentKey`, `fixture.proof` | the content key of `dev-001` and its membership proof |
| `taskDocument.canonical`, `.taskHash`, `.requestId` | the canonical task document, its hash, the request id for the demander and salt given |
| `taskUri.canonical`, `.hash`, `.dataUri` | the payload's canonical text, hash and data URI |
| `answer.canonical`, `.hash` | the canonical form of the reference answer and its hash |
| `commitment.value` | the commitment for the worker, tender, content key, answer hash and salt given |
| `reveal` | the reveal input, member by member, `answer` as hex bytes |
| `envelope.document`, `.hash` | the stand-in envelope with the times given, and its hash |
| `selectors` | the two selectors of section 3 and the account revision required |

`node scripts/cell-adapter-vectors.js --check` fails when the committed file is not what the
script writes; `test/cell-adapter.test.js` runs it, and opens the vectors' commitment and proof
on the verifier deployed on a development network.

## 9. What version 1 leaves out

- A delegated entry (permit and guard) for the account: the direct entry suffices for M6.
- Tenders of more than one fixture, or of a profile version other than the one in force.
- A worker that is not a contract account: an externally owned worker uses the client's own
  `inference commit` and `reveal` steps and needs no adapter.
- Payment in an asset other than the native one (`tenderTermsOf.asset` must be the zero address).
