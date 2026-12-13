# Ledger v2: bounded delegation, operator aggregation, work facts and receipts

Status: **revision 0.2.8. Implemented and tested on a local network; the interfaces are frozen
(section 11.8); the v2 contracts are compiled behind a boundary of their own, and their builds
are committed with a build record (section 1), with v2's own copies of `AuditV1` and of the seed
sources (A87); the deployment of v2 from its builds, with its manifest, is built (section 1);
the client takes a v2 manifest - its audit of an epoch (13.1), and work and confirmation sent
for a key itself or through a delegate under the participant's permit, with a record of each run
(13.2) - and all of it is rehearsed on a development network; the deployment tooling, the check
of a manifest and the probe are corrected on the points the advisor's review of 0.1.10 found,
and the client on the points its review of 0.1.11 found, with the three points left open closed
in 0.2.2 and the read-only check of a permit corrected in 0.2.3; the corrected probe ran in the
preflight of round R2b (11.7), and under its operation package v2 was deployed on Finchain
Sepolia on 2026-11-28 with release 0.2.3 and the round run on 2026-11-29 (`r2b-operation.md`,
`evidence/r2b/`); the round passed advisor technical acceptance on 2026-11-29 (`decisions.md`
26), and the owner adopted it the same day (A89). Release 0.2.4 changes the endpoint reading and
the operation package only; release 0.2.6 adds the tools of round R3 - the round file, the check
of a round, both sides of a tender - and the off-chain components of the first production
increment and the economic records, and changes nothing on chain.**

The contracts are in `contracts/v2/`, beside the kernel of release 0.1.3, which is not changed.
The tests are `test/v2.*.test.js`; section 14 gives the result of every row of the test matrix.
The client's part of this document - an audit that reads one block, records with a canonical
form, the authority at a settlement - is built in release 0.1.4 against the kernel of 0.1.3
(section 13); release 0.1.5 corrects three of its tools. Release 0.1.7 adds the audit of an
epoch of ledger v2 itself; releases 0.1.8 and 0.1.9 correct it on the points its reviews found
(section 13.1). Release 0.1.10 adds the deployment of v2 - v2's own copies of the audit function
and the seed sources, the deployment tooling, the manifest and the check of a deployment against
it - and the probe of contract accounts (sections 1, 11.7 and 16). Release 0.1.11 adds the
client for a v2 deployment: its commands on a v2 manifest, work and confirmation through a
delegate, and the run record with its label (13.2). Release 0.2.1 corrects the reading of full
signing records, the checks of a deployment's configuration, its journal, the check of a
manifest and the probe, on the points the advisor's review of 0.1.10 found, and the client's
checks before sending, its run record and its output, on the points of the review of 0.1.11
(`decisions.md` 22). Release 0.2.2 closes three points left open there - a journal that cannot
be written, the tenders' log start held to the contract's history, the route of a direct entry
told by its evidence - and adds the read-only check of a signed permit (`decisions.md` 23).
Release 0.2.3 corrects that check on the points the review of 0.2.2 found - the block of its gas
estimate, a read the endpoint could not serve, the order of its last read - and adds the client's
`--epoch` and two read-only tools the operation package of round R2b uses (`decisions.md` 24).
Release 0.2.4 reads the data fee from the oracle's upper bound alone and writes into the operation
package what the run of round R2b and the advisor's two reviews of 2026-11-28 established
(`decisions.md` 25). Release 0.2.6 adds the round file and `--round`, `round-check` and the
`tender` commands (13.3), and, outside the ledger's own client, the components of the first
production increment that do not depend on the model and the economic records (`decisions.md`
28). What is not built is listed in section 16.

Where this comes from, in order: revision 1 was this repository's draft for the rulings on Q13,
Q14 and Q16; revision 2 applied the advisor's walk-through of it and the six choices the owner
made; revision 3 is the implementation, with the five corrections the owner adopted on
2026-11-25 (section 15). The rulings are A73 to A79 of `decisions.md`, which also says who
drafted and who adopted each (`decisions.md` 14.1). Revision 4 records the rulings the owner
made on the same day on the advisor's review of the implementation (A80 to A86; `decisions.md`
15): the interfaces are frozen (Q30), the ledger is built through the compiler's IR pipeline
with a compiler of its own for v2 (Q31), and this repository's choices in the implementation,
P61 to P66, are adopted within the boundaries stated there. With it come the corrections of
three tools and of the wording on statements and on facts. Revision 5, with release 0.1.6,
applies A82: the compile boundary of v2, its compiler, its builds and the record of how they
were made (`decisions.md` 16). Revision 6, with release 0.1.7, is the first part of the client
for a v2 deployment that A86 names: the audit of an epoch, with its record (`decisions.md` 17).
It changes no contract, no interface and no build. Revision 7, with release 0.1.8, corrects
that audit on the three points its review found - the start of the logs, the binding of an
entry's own call to its receipt, and the reading of signing records - and changes nothing else
(`decisions.md` 18). Revision 8, with release 0.1.9, corrects two more: the replay of a profile
version that the policy replaced while it was still ahead, and the reading of a full signing
record as it is (`decisions.md` 19). It also records the owner's rulings on Q32 and Q33 (A87).
Revision 9, with release 0.1.10, applies A87 to the deployment: v2's own copies of `AuditV1` and
of the two seed sources, the deployment tooling and the manifest of v2, and the read-only probe
of contract accounts that 11.7 asks for before round R2b. It also closes three residual cases of
the reading of full signing records, each reproduced on the tree of 0.1.9 before the correction
(`decisions.md` 20). It changes no contract of the ledger and no compiled interface. Design
revision v0.1.18 adds to it the probe's run against the deployed cells (11.7; `decisions.md`
20.7) and changes nothing else. Revision 10, with release 0.1.11, is the client for a v2
deployment that A86 names: the commands on a v2 manifest, work and confirmation through a
delegate under the participant's permit, and the run record with the label
`delegated-by-owner-permit` (13.2; `decisions.md` 21). It changes no contract, no interface and
no build. Revision 0.2.1, with release 0.2.1 - the numbers of revision and release are one from
here on (`decisions.md` A88) - corrects five groups of faults that the advisor's review of
release 0.1.10 found and three that the review of release 0.1.11 found, each reproduced on
release 0.1.11 first, and narrows what is said of the probe's first record (sections 1, 11.7,
13.1, 13.2; `decisions.md` 22). Revision 0.2.2 closes three points the review of 2026-11-28 found
still open, adds the read-only check of a signed permit, and comes with the operation package of
round R2b (sections 1, 13.2; `decisions.md` 23). Revision 0.2.3 corrects the read-only check
of a permit on three points of the review of 0.2.2 and completes the conditions of that package
(13.2; `decisions.md` 24).

What v2 is: the minimum coherent next version of the Genesis ledger. It adds four things and
changes nothing else of the kernel: (1) a participant can authorize a separate key, within
stated bounds, to submit its G0 work and confirm its settled tenders; (2) the allocation caps the
aggregate of a declared operator; (3) work facts are recorded apart from receipts; (4) a receipt
carries the fields the production line needs. Test points stay what they are: the value of a
view, with no balance, claim, transfer or right to any future asset.

## 1. What stays, and how v2 is deployed

- Epochs are intervals of a clock fixed at deployment; a receipt is final when recorded and
  counts in the epoch it is recorded in; an epoch is frozen by time; the allocation is a pure
  function of stored figures; `seal` writes a close record and changes no figure.
- A receipt, its verdict, its eligibility and its relation class are set once, in the transaction
  that records the receipt. No rule of v2 changes a recorded status or a frozen epoch.
- The contracts hold no funds and are not upgradeable. v2 is a new deployment beside the ledger
  of round R2a, with a domain of its own (section 11.5). Its manifest names the deployment it
  supersedes in a new field, `supersedes`. The R2a ledger, its manifest and its evidence are not
  migrated, rewritten or reinterpreted.
- Nothing of FOGA or of a chain is named in the kernel. What is specific to an account type or
  to ERC-8414 lives in a module that a profile or the policy points at.
- The G0 function of 0.1.3, `AuditV1`, is kept as it is: it reads `configHash` and
  `auditSubject`, which v2 keeps with the same signatures. A v2 deployment takes v2's own copy
  of it, and of the seed sources, compiled inside the v2 boundary with the function identifier,
  the algorithm and the encodings unchanged; the new `AuditV1` is bound to the new ledger (A87).
  A test holds each copy to the kernel's text apart from the compiler pragma, the imports, the
  type of the ledger and a note that says it is a copy, and holds the answers of the two to be
  the same. The copies keep the kernel's names; the kernel's tests name their contracts by path.

**The build.** With the kernel's compiler settings the v2 ledger comes to 24,542 bytes of code,
34 under the limit a chain puts on a contract (EIP-170: 24,576). Through the compiler's IR
pipeline, with the same optimizer runs, it comes to 21,674 bytes; a test holds it at least
1,024 bytes under the limit. The other contracts are compiled here as the kernel is.

The owner ruled for the IR pipeline (A82, on Q31), on a condition. What was compiled with
solc 0.8.24 up to release 0.1.5 stays evidence of the local tests of those releases; it is not
the build a deployment is made from. solc 0.8.24 lies inside the range of a known bug of the
compiler's Yul optimizer - versions 0.8.19 to 0.8.37, fixed in 0.8.38 - which with the IR
pipeline can concern any code, with or without inline assembly. No miscompilation was observed,
and tests that pass do not rule one out. So the v2 contracts have a compile boundary of their
own and a compiler in which that bug is fixed. The kernel keeps its compiler, its settings and
its six committed builds, and the compiler is not replaced for the whole repository.

**The compile boundary, from release 0.1.6.** The boundary is the directory `contracts/v2`.

- Every file under `contracts/v2` states `pragma solidity 0.8.39;` and imports files under
  `contracts/v2` only. Every file of the kernel states `0.8.24` as before. A file of one side
  that imported a file of the other would not compile, and a test holds both rules and reads
  from the compiler's own records that no compilation held files of both sides.
- The v2 contracts call three interfaces of the kernel: the seed source, the G0 function and
  the tender. v2 has its own copies of them in `contracts/v2/external/`, with the same names
  and the same declarations. What the two sides share is the ABI of those interfaces; a test
  holds each copy to the ABI and to the text of the kernel's declaration. The names are kept
  because a compiled interface records them, and the compiled interfaces are frozen.
- The four test fixtures that import v2 - the ERC-1271 accounts, the switchable guard, the mock
  cell and the test module - moved to `contracts/v2/testing/`. Nothing there is ever deployed.
- The ERC-8414 reference contracts under `contracts/vendor` state `^0.8.24`. They are pinned to
  the kernel's compiler by name, as they were compiled before.

**The compiler.** solc 0.8.39, as the package `solc@0.8.39` that `package-lock.json` pins by its
integrity hash; `npm ci` installs it and no compiler is downloaded at build time. Its own full
version is `0.8.39+commit.ce47f2c8.Emscripten.clang`. The settings are the kernel's: optimizer
enabled with 200 runs, EVM version `cancun`. The ledger alone goes through the IR pipeline; the
policy, the adapter and the cell guard go through the legacy pipeline, as P66 had it. Through
the legacy pipeline of 0.8.39 the ledger comes to 24,705 bytes, 129 over the limit: with this
compiler the IR pipeline is not a matter of room but the only way the ledger can be deployed.
Through the IR pipeline it comes to 21,855 bytes, 2,721 under the limit.

Why 0.8.39 and not 0.8.38: read on 2026-11-25, the compiler's own list of known bugs has none
for 0.8.39, which was released on 2026-11-19, and one for 0.8.38, in two entries - a storage
corruption on a copy between overlapping recursive structs, fixed in 0.8.39. An empty entry
says that no bug was known on the day of the reading, and nothing more: a bug found later is
added to the list for every version it concerns. The reading - its date, where the list was
read, the hashes of the two files, and what they held for 0.8.39, 0.8.38 and 0.8.24 - is
`build/v2/known-bugs-check.json`. A test fails when the v2 compiler changes and that record is
not made again. Hardhat 2.29.2 prints a notice that solc 0.8.39 is "not fully supported yet";
the notice names features of Hardhat itself, such as its stack traces, and not what the
compiler produces.

**The builds.** `build/v2/` holds one file for each contract a v2 deployment is made of - the
policy, the ledger, the adapter, the cell guard, and v2's own copies of `AuditV1` and of the two
seed sources, which declare the kernel's interfaces - in the form of the kernel's builds, with
two things added: the pipeline, and every source file the contract is made of with the hash the
compiler itself wrote into the contract's metadata. `build/v2/build-record.json` says how they
were made: the compiler's package, the integrity hash of the lock file, the compiler's full
version, the hash of the compiler's own file, the settings of each contract, and the size and
the hashes of what came out. `npm ci && npm run export-abi` on another machine writes the same
bytes, and `test/v2.build.test.js` fails when a committed build or the record is not what the
sources compile to. The five compiled interfaces came out byte for byte as they were frozen, and
so did the four builds of release 0.1.9 when the three copies were added. The compiler's list of
known bugs was read again on 2026-11-26: both files had the hashes of the reading of 2026-11-25,
and the copies are compiled by the same compiler, so that reading stands for them.

A build changes whenever a v2 source changes, a comment included, because the compiler puts a
hash of the sources into the code. So these builds are the candidates for a deployment and no
more than that until a deployment's operation package names one of them by commit and by the
hashes of its record. Sizes and gas: section 11.7.

**The deployment.** `scripts/deploy-v2.js` deploys v2 from the builds of `build/v2` and a
configuration of schema `finchain-pouw.deploy-config/2`, in one sequence for every chain: the
policy with its first parameters, the seed source, the ledger, `AuditV1` bound to it, the
adapter, and the cell guard when a party names it; then the profiles, the later parameter
versions, the admissions, the operators and the guard bindings, all before the genesis; then the
funds. Before any transaction it holds every parameter version and profile to the types, widths
and rules the policy takes and to what the built-in modules can do - `g0.ref` of pool g0 with
one job, `g1.tender` of pool g1 with none, both unclassified and counting no task unit - and
refuses a boolean that is not true or false and a field it does not know. Without `--yes` it
checks the plan and prints it, with what the cell guard would answer now for each account bound
to it, and sends nothing. With `--yes` it first creates a journal beside the manifest, which
holds every transaction the moment the endpoint has taken it - what it is for, its hash, sender
and nonce - and its outcome after it, confirmed, failed or unknown, and in the end the manifest
and the record; a transaction whose outcome is unknown is named, to be looked up by its hash
before anything is sent again. Each event of the journal is also shown on the standard error
first; a journal that cannot be written stops the run, and the transactions taken are listed
there. After the sequence it reads the deployment back as an auditor will: the code against the
builds, the wiring, the guards and the policy replayed from its log. The manifest, of schema
`finchain-pouw.deployment/2`, names every contract with its build and code hash; the block of
the policy as `deployBlock` and `policyDeployBlock`, the ledger's as `ledgerDeployBlock`, and
the ERC-8414 contract's as `tenderDeployBlock`, which the configuration must state; each
contract account's guard with its binding version, its first epoch and the guard's code hash as
the policy recorded it; and, in `supersedes`, the deployment it supersedes by name, chain,
ledger and the SHA-256 of that deployment's manifest file, which is a commitment and is not
checked against that file. The superseded deployment is named and nothing of it is read beyond
its code or changed. The manifest and the record are created and never replace a file (P68).
`client/lib/manifest2.js` checks a deployment against its manifest at one block: each contract
against the transaction that created it, in the block the manifest names, in the chain; each log
start at or before its contract's block - an earlier one costs time and leaves nothing out - and
never after it or after the block of the check; the two blocks of the tender contract against
each other, and the start of the tenders' log against the contract's own history - no code at
the block before it, or its creation transaction at or after it, else not verified; and the
guards against every binding the policy made, so that a binding left out of the manifest is a
finding. The audit of 13.1 connects from the same manifest (rows L48 to L50, L55, L59, L60).

## 2. Participant, sender and origin

To the kernel of 0.1.3 a party is the sender of a call. v2 keeps that entry and adds a second
one, and it records three identities separately.

| Identity | What it is | Where it is recorded |
| --- | --- | --- |
| Participant | the address of record: the worker of a receipt, or the demander that confirms a tender | the receipt (`worker`, `counterparty`) |
| Sender | the caller of the entry function: of the ledger for G0, of the adapter for G1 | the receipt (`sender`) |
| Origin | the top-level sender of the transaction (`tx.origin`) | the receipt's event (`origin`); the audit compares it with the transaction's `from` |

The origin is a record and nothing else. It is not stated to be whoever finally bore the fee,
and it takes no part in any authorization.

| Entry | Who sends | When it applies |
| --- | --- | --- |
| Direct | the participant itself: a key, or a contract account through its own execution function | always; it is the entry of 0.1.3 and remains a legitimate one. For a FOGA cell the call passes the account's own gate, by construction of the account |
| Delegated | a key named in a permit that the participant signed | only with a valid permit and, for a contract account, only when the account's guard allows it (sections 4 and 5) |

What these records show: who was authorized and who sent. What they do not show: which program
decided to do the work, or who executed a model. A receipt recorded through a permit says that
the account accepted the permit's signature when it was used; it is no evidence that the
agent's own software initiated the work. The run that initiated a submission is described off
chain, in the run record of the client, and is labelled for what it was.

## 3. The permit, and the two statements that end one

All three are EIP-712 statements in one domain, `{name: "PoUW Genesis Ledger", version: "2",
chainId, verifyingContract: <the v2 ledger>}`, each with a type of its own: a signature made
for one cannot be used as another, on another chain or against another ledger. The account adds
no binding of its own - the published FOGA account validates a bare digest, and one owner key
can own accounts on several chains - so everything that bounds a statement is inside it. The
exact types and the encoding are in section 11.4.

`Permit`:

| Field | Type | Meaning |
| --- | --- | --- |
| `account` | address | the participant that authorizes |
| `delegate` | address | the only key that may use the permit |
| `scope` | uint32 | bit 0 `SUBMIT_G0`, bit 1 `CONFIRM_TENDER`; any other bit set makes the permit invalid in this version |
| `notBeforeEpoch` | uint64 | first epoch in which it can be used |
| `notAfterEpoch` | uint64 | last epoch in which it can be used |
| `nonce` | uint64 | the authorization version; usable only while it is not below the account's minimum (section 6) |
| `guard` | address | the guard the consumer must consult; zero only for an account without code |
| `guardBindingVersion` | uint64 | the version of the account's guard binding the permit was signed for; zero for an account without code (section 5) |

`Revoke{address account, bytes32 permitDigest}` and `RaiseNonce{address account, uint64
minNonce}` are the two statements by which an account ends permits without sending a
transaction (section 6). Neither carries an expiry or a nonce of its own. Once signed, a
statement can be submitted by anyone who holds it, at any time: whoever signs one treats it as
out of his hands. The ledger changes when a transaction that carries the statement succeeds
and not before - until then the permit is not revoked and the minimum is not raised. Both
statements only take authority away.

What a permit cannot do, whatever its fields say: make the account call anything, move or
approve an asset, spend the account's balance, authorize a further delegate, or act for another
account. The ledger offers a delegate two functions and no other: `submitG0For` and, through the
tender adapter, `confirmFor`. A delegate pays its own gas.

## 4. Verification at each use

A permit is not registered. The delegate presents the permit and its signature with every call,
and all of the following are checked in that call, in this order; the first that fails reverts
with its own error (section 11.3).

1. The caller of the entry function is `permit.delegate`. For G0 the ledger reads its own
   `msg.sender`. For G1 the adapter reads its own `msg.sender` and reports it to the ledger; a
   caller cannot state a sender, and `tx.origin` is never read for this.
2. No unknown bit is set in `permit.scope`, and the operation's bit is set.
3. The current epoch is within `[notBeforeEpoch, notAfterEpoch]`.
4. `permit.nonce >= minNonce[account]`, and `revoked[account][digest]` is not set.
5. The signature. For an account without code: the ECDSA signer of the digest is the account,
   the signature has 65 bytes, and its `s` is in the lower half of the curve order, so that a
   signature has one accepted form. For an account with code: `isValidSignature(digest,
   signature)` returns `0x1626ba7e`, by a static call that is given 200,000 gas and of whose
   answer one word is read; a revert, a short return, any other value and an exhausted call are
   a refusal.
6. The guard, with the binding version (section 5).

For G1 the adapter checks first that `permit.account` is the tender's owner as it stands.

An address is an account with code when it has code at the time of use. That includes an
externally owned account that has set a code delegation: it is then asked through ERC-1271 and
needs a bound guard, like any contract account.

**What checking at each use establishes, and what it does not.** It establishes that the
account accepts the signature now. Whether a change of the account's owner or operator ends a
permit is decided by the account's own signature rule, not by this ledger, and no general
promise is made. On the published FOGA account a transfer of ownership changes the owner and
nothing else: a former owner that stays in the operator slot, with operator signing enabled, is
still accepted while the account's safety binding is satisfied, and its old permit still
verifies; with operator signing off - the configuration read on chain for both cells of round
R2b - it does not. The ledger's own means of ending a permit are revocation and the minimum
nonce, and they end permits, not keys (section 6).

## 5. Guards

A successful signature check is not a successful safety check. On the published FOGA account a
signature by the owner is valid at all times - also while the account's safety binding is
suspended, and also for a one-key cell, whose key is the owner. A delegated entry would
therefore go around the account's own gate unless the consumer asks.

The kernel has one interface and no knowledge of any account type:

```solidity
interface IParticipantGuard {
    /// Whether `account` may, now, have `operation` recorded in its name by a delegate.
    function allows(address account, uint32 operation) external view returns (bool);
}
```

- **Binding.** The steward binds a guard to an account in the policy, from the next epoch. Every
  binding of an account, to any guard, takes the account's next version number: the number
  never falls and is never reused - not when the same guard is bound again, and not when a
  binding is replaced before its epoch has begun, in which case the replaced number is simply
  gone. A binding scheduled for a later epoch does not replace the one in force before that
  epoch begins. A delegated call for an account with code is refused unless a guard is bound,
  `permit.guard` and `permit.guardBindingVersion` equal the binding in force, and `allows`
  returns true. Comparing the address alone would not be enough: after a rebinding from A to B
  and back to A, a permit signed for the first A would work again. With the version it does
  not, so a change of guard always needs a new permit.
- **A guard is consulted** by a static call that is given 500,000 gas and of whose answer one
  word is read; a revert, a malformed return and an exhausted call are a refusal. A guard is a
  contract without a proxy; the policy records its code hash in the event of the binding and
  the manifest records it as well.
- **Accounts without code** need no guard; their permits carry the zero address and version
  zero, and a permit of such an account that names a guard is refused. A key that signs for
  itself has no gate of its own to go around.
- **Default deny.** No guard bound means no delegated entry for a contract account. The direct
  entry stays open to it.
- **What the ledger does not gate.** Revocation, the raising of the minimum nonce and a
  delegate's renouncing never consult a guard, and a pause of the policy does not stop them
  either. That is a statement about the ledger and not about any account. When an account's
  own gate refuses a call to the ledger, the ledger asking no guard does not make the account
  send it: a direct revocation through the account's execution function cannot be relied on
  while the account is suspended. Nor is it certain to fail - the published FOGA account lets
  calls through under a suspension when its owner has marked them as de-risking and the
  suspension is of the kind that allows it. Which calls pass is the account's rule. The paths
  that do not depend on the account sending anything are the signed ones - a `Revoke` or
  `RaiseNonce` statement relayed by anyone - and the delegate's own renouncing. A signed path
  is open only as far as the account accepts the signature in that state: the published FOGA
  account accepts its owner's at all times, and its operator's only with operator signing
  enabled and while its safety binding is satisfied; a generic ERC-1271 account promises
  neither.

The guard for FOGA cells is an optional module, `FogaCellGuard` (`contracts/v2/guards/`),
outside the kernel. It reads the account's own public views and returns true only when all of
the following hold, for both operations: the account is of revision 3; it has presented as
many bindings as its requirement has clauses; its safety verdict is `Satisfied`; and, where the
account names an AID registry, its anchor is `ACTIVE` there. A view or a registry call that
fails makes the guard's call fail, which is a refusal. This is the stricter rule of the
delegated PoUW entry, not a restatement of the account's gate, which asks for the anchor only on
calls its owner marked as commitment-class and lets some calls through under a suspension. The
module is built against a minimal interface of those views and tested against a mock of them;
no FOGA build product enters this repository, and FOGA is not changed.

## 6. Ending permits, and taking a key's signing right away

Two things are kept apart, because they are done by different means and the first does not
bring about the second.

| Purpose | What does it | What it leaves untouched |
| --- | --- | --- |
| To end one permit | revoke its digest: the account's call, a `Revoke` statement relayed by anyone, or the delegate's renouncing | every other permit, and the right of every accepted key to sign new ones |
| To end a generation of permits | raise the account's minimum nonce above them: the account's call, or a `RaiseNonce` statement | permits at or above the new minimum, and the right of every accepted key to sign new ones |
| To stop a key from authorizing for the account | take its signing right away **in the account**, with the account's own management functions | nothing of the ledger: the ledger has no record of keys |

Ending permits is kept per account: `revoked[account][digest]` and `minNonce[account]`. A direct
call writes only the caller's own entries; a signed statement writes the entries of the account
whose signature verified; a renouncing writes the entry of `permit.account` and is accepted only
from `permit.delegate`. Nobody can mark another account's permit. A revoked digest is a
permanent mark and there is no registration to repeat, so a revoked permit cannot be restored by
presenting it again. A minimum nonce only rises: a value at or below it changes nothing.

What a repeat does depends on the entry. The account's own call and the delegate's renouncing,
done again, change nothing and do not fail. A statement is verified against the account each
time it is submitted. Sent again while the account still accepts the signature, it is accepted
and changes nothing. Sent again after the account has stopped accepting that signature - the
key's signing right was taken away - it is refused with `BadSignature`, although the mark it
asks for is there already. That refusal is right: the ledger does not pass over the check of a
signature in order to let a repeated call succeed. A test holds each of these cases.

| Event | Effect on a permit | How |
| --- | --- | --- |
| The last epoch passes | ends | `notAfterEpoch` |
| The account revokes one permit | ended for good | `revokePermit(digest)` sent by the account, or `revokePermitBySig` by anyone with the account's `Revoke` statement |
| The delegate gives the permit up | ended for good | `renounce(permit)` sent by the delegate |
| The account invalidates a generation | every permit with a lower nonce ends | `raiseMinNonce(n)` sent by the account, or `raiseMinNonceBySig` by anyone with the account's `RaiseNonce` statement |
| The guard binding of the account changes | ended for good, also if the same guard is bound again | `guardBindingVersion` |
| The account's owner or operator changes | whatever the account's signature rule says; not promised by the ledger | the check of section 4, step 5 |
| The account's safety binding is suspended, or its anchor leaves `ACTIVE` | refused while that lasts; usable again afterwards unless ended | the guard |
| The steward withdraws the account's admission | from the next epoch its work is measured and not subsidized | the policy, as in 0.1.3 |
| The steward pauses | no receipt and no fact is recorded; permits can still be ended, epochs opened and sealed | the policy |

**Raising the nonce does not retire a key.** If a former owner is still a key the account
accepts - on the published FOGA account: it stays in the operator slot with operator signing
enabled - it can sign a new permit at or above the new minimum, and that permit verifies. The
minimum nonce cleared the old generation; it did not take away the key's ability to authorize.
Test L10 shows both halves: with the signing right left in place, raising the nonce is followed
by a new, accepted permit of the old key; with the signing right taken away in the account, the
permit just used and every permit the old key signs afterwards are refused.

**Rotation of an account's keys**, when the aim is that the old key leaves PoUW authorization:

1. Read the account's own configuration: who is owner, who is in the operator slot, whether
   operator signing is enabled.
2. Take the old key's signing right away in the account, with the account's existing
   management functions - on the published FOGA account, by replacing the operator or by
   turning operator signing off. This needs no release of FOGA and no function of the ledger.
3. End the old permits: revoke them or raise the minimum nonce, by a statement of the new owner.
4. Verify on chain that the old permit is refused and that a permit newly signed by the old key
   is refused as well.
5. If delegation is to continue, sign a new permit with the new owner's key.

Where an operator means to keep the former owner as a signing operator, that is recorded as
what it is - authority kept - and the key is not at the same time said to have left.

## 7. The receipt and the status of v2

| Field | Type | Meaning |
| --- | --- | --- |
| `epoch`, `pool`, `profileId` | as in 0.1.3 | unchanged |
| `worker` | address | the participant whose work it is |
| `counterparty` | address | G1: the demander that confirmed; G0: zero |
| `sender` | address | the caller of the entry function (section 2) |
| `authorization` | bytes32 | zero on the direct entry; the permit's digest on the delegated one |
| `role` | uint8 | the contribution class of the profile version: 1 intelligence production, 2 agent fulfillment, 3 verification, 4 public service; 0 for the two profiles of 0.1.3 |
| `unit` | uint8 | under a profile version that counts task units, what the module found: 1 a whole task unit, 2 not a member of the set, 3 a part, 4 not issued by a named demander; 0 under a version that does not |
| `workId` | bytes32 | G1: `keccak256(abi.encode(chainId, source, tokenId, submissionId))`; G0: the worker's instance |
| `parent` | bytes32 | the `workId` of the work this one is a part of, or zero |
| `envelopeHash` | bytes32 | commitment to the production evidence envelope, or zero |
| `contentKey` | bytes32 | the task that a profile counts once, or zero |
| `inputHash`, `outputHash`, `contributionId`, `recordedAt` | as in 0.1.3 | unchanged in meaning; the contribution id is computed in the v2 domain |

`Receipt.ref` of 0.1.3 is gone: `workId` takes its place. For G0 the two are the same value.
For G1 the work id includes the chain id, as `production-service.md` 4.1 defines it, and the
`ref` of 0.1.3 did not.

The status keeps its six fields and gains one: `duplicateOf` (uint256), the id of the receipt
that took the counting of the content key, and zero in every other case.

`role` is a property of the profile version and is not supplied by a caller. `unit`, `parent`,
`envelopeHash` and `contentKey` are stated by the profile's module, the only caller the ledger
accepts for a G1 receipt, as it states the facts of the receipt. The encoding is fixed-size and
is versioned by the ledger's domain: a later change of these fields is a later ledger.

**How a profile version says that it counts task units.** A profile version carries, beside
what it carries in 0.1.3: `role`; `countsUnits`; and two commitments that are zero unless
`countsUnits` is set, `unitSetRoot` - to the version's task units - and `issuerSetRoot` - to the
demanders the version names. Only a G1 version can count units, and one that does must carry
both commitments. The division of work is this:

| Who | Does |
| --- | --- |
| The profile version (the policy) | commits to what the task units are and to who issues them |
| The profile's module | shows, when a contribution is recorded, that the delivery is a member of the committed set, whole, and issued by a named demander - or that it is not - and states the result as `unit` with the content key |
| The ledger | applies one order of rules to that statement, tests and takes the content key, and records |

The ledger refuses a statement that does not fit the version: a unit or a key under a version
that does not count units, no unit under one that does, a whole unit without a key. The module
of `g1.tender` (`TenderAdapter8414V2`) serves a version that does not count units. The module
that shows membership for the first production profile, `g1.inference`, is
`InferenceModuleV1`, built in release 0.2.9 beside the profile's verifier (13.4;
`production-increment-1.md` 4, 5; `specs/g1.inference/1/commitments.md`); the ledger's rules
for units are tested both with a module that states what a test tells it and with that module.

Reasons of ineligibility added to the eleven of 0.1.3:

| Code | Reason | Measured GMU | `duplicateOf` | Content key |
| --- | --- | --- | --- | --- |
| 12 | `operator-not-declared`: the worker has no declared operator | kept | zero | taken, where the profile counts once |
| 13 | `demander-operator-not-declared` | kept | zero | taken, where the profile counts once |
| 14 | `duplicate-contribution`: a later rightful delivery of a content key that is taken | zero | the receipt that took it | not taken again |
| 15 | `not-a-task-unit`: not a member of the profile's task units, a part of one, or not issued by a demander the profile version names | zero | zero | not taken |

**Order of the rules.** A status has one reason, the first that applies in a fixed order, and
the audit applies the same order. G0: rejected (1), not admitted (2), operator not declared
(12), worker cap (10). G1: not a task unit (15), duplicate contribution (14), then self-dealing
(3), before genesis (4), worker not admitted (2), demander not admitted (11), worker's operator
not declared (12), demander's operator not declared (13), relation (5), asset (6), bounty (7),
demander cap (8), pair cap (9), worker cap (10). The first two G1 reasons apply only under a
profile that counts task units.

## 8. Operator aggregation

**Attribution is fixed when a receipt is recorded.** With an address's first receipt of an
epoch the ledger reads the address's operator as the policy has it in force and stores it for
that epoch and address, with a flag that it was stored. Declarations apply from the next epoch
only, so every later receipt of the epoch would read the same operator. Subsidized GMU is also
added to the operator's total of the epoch and pool, and the operator is part of what the
epoch's rolling digest commits to. An allocation of an epoch is computed from the stored values
and never from the policy's present declaration, so a later change of declarations cannot move
a past allocation. `operatorAt(epoch, party)` returns the flag with the value: a zero without
the flag means that the address has no receipt in that epoch, not that it was undeclared then.

**Eligibility.** The early subsidy of v2 requires a declared operator: a worker whose operator
is zero has its accepted work recorded and measured, with reason 12 and no subsidized GMU. For a
G1 receipt the demander needs one as well (reason 13). No such condition is put on the judge.
This is a condition of the early subsidy. It is no rule of admission to the network and no
evidence that two operators are independent.

**Allocation.** For epoch `e` and pool `k`, with pool budget `B`, address cap `c` and operator
cap `cOp` in basis points, `g(i)` the subsidized GMU of address `i`, `g(o)` that of its operator
`o` and `G` that of the pool:

```
S(o) = min( floor(B * g(o) / G) , floor(B * cOp / 10000) )
A(i) = min( floor(S(o) * g(i) / g(o)) , floor(B * c / 10000) )
```

`A(i)` is zero when `G`, `g(o)` or `g(i)` is zero; nothing is divided by zero. Every division
rounds down. What a cap withholds and what rounding leaves are allocated to nobody. The sum over
an operator's addresses never exceeds `S(o)`. The function stays a view with a constant number
of reads; `operatorShare(epoch, pool, operator)` returns `S(o)`.

**The two caps.** Both are fields of a parameter version, each above zero and at most 10000.
Their relation matters and is not enforced. With `cOp` above `c`, an operator can be allocated
more by holding more addresses even with the same GMU: at `c` 2500 and `cOp` 5000, one address
takes at most a quarter of a pool and two addresses of one operator up to a half (test L22).
That stays within the operator cap and is not "splitting gains nothing". A controlled
deployment is advised to keep `cOp <= c`; the values, like the budget, the split and the epoch
length, are a deployment's configuration, and the values of round R2a are not defaults of v2.

**What the operator cap bounds, and what it does not.** It bounds what the declared addresses of
one operator are allocated in a pool. It does not identify addresses that are not declared
together. And it does not remove every gain from holding several addresses: the per-worker GMU
cap of a profile and the per-demander and per-pair counters still count per address, so an
operator with more addresses can accrue more subsidized GMU, and that GMU enlarges the pool's
total and lowers the shares of others even when its own allocation is capped. Operator-level GMU
caps and operator-level counters would answer that; they are a separate enhancement and are not
part of what was ruled for the operator cap.

## 9. Work facts and confirmations

| Record | Made by | Holds | Counts |
| --- | --- | --- | --- |
| Work fact | anyone, through the adapter, which reads the settlement from the tender in the same call | what was read: source, tender, submission, fulfiller, owner and judge as they stand, task and result hashes, bounty asset and amount, time of delivery; the recorder | nothing: no GMU, no contribution id, no content key, no cap, no counter |
| Receipt | the tender's owner, directly or through its delegate, by confirming | the contribution | in the epoch in which the confirmation is recorded |

- A fact's id is `keccak256(abi.encode(factDomain, source, tokenId, submissionId))` (section
  11.5). It is not a contribution id and cannot collide with one. Recording the same settlement
  again returns the fact that exists. A fact is of a settled submission only, and recording one
  does not open an epoch.
- A confirmation needs no fact and is not blocked by one. Either can come first.
- A confirmation does all of the following in one transaction, or none of it, in this order:
  the checks that the submission is `Accepted` and that the caller is the tender's owner or its
  permitted delegate; the lookup of the contribution id; under a profile that counts task
  units, the module's showing that the delivery is a task unit (section 7; the demander is the
  one that is represented, so a rightful delegate is not another demander); the test and the
  taking of the content key; the recording of the receipt with its status; the accrual to the
  address, the operator and the epoch.
- **One occupancy per ledger.** The state of a content key is shared across the whole
  deployment: a key that is taken is taken for every profile, specification, epoch, worker and
  model. The first rightful receipt with measured GMU takes it, whether or not that receipt is
  subsidized: taking the counting is measurement.
- **What cannot take a key.** A work fact, a delivery that is not a task unit, a confirmation
  by a party that is not the rightful demander or its delegate, and a part of a task: none of
  them marks a key, so none can stand in the way of the rightful confirmation.
- The same source confirmed again returns the receipt that exists and changes nothing. Another
  source with a content key that is taken is recorded with reason 14, names the receipt that
  took the key in `duplicateOf`, and adds no GMU of either kind.
- Work whose demander never confirms is in no epoch's GMU. It can have a public fact: one
  exists when somebody recorded it, and none is made automatically.

## 10. The authority as it was at settlement

Unchanged in v2, and said so wherever a G1 rule is described: the adapter reads the tender's
owner and judge when the confirmation is recorded. A party can settle while it holds the right
to judge and hand that right on before the confirmation; `worker == judge` does not catch it
(test L31). ERC-8414 keeps no state of a past authority. Rounds R2b and R3 allocate test points
that cannot be redeemed and run within this limit, disclosed.

What the audit says is bounded by what a tender's log holds. It keeps two things apart:

| Record | What it is | When |
| --- | --- | --- |
| `registered` | the address the last `AcceptanceAuthorityChanged` record before the acceptance names: a fact of the log | always, when the log has an acceptance |
| `evidence` | whether that fact can stand for the authority that was consulted | `registered-authority-visible` when the authority of that tender did not change in the acceptance's transaction; `evidence-insufficient` when it did; `no-acceptance-record` when the log has no acceptance before the receipt |

The match is exact: a change counts when it is of the same source and the same token and in
the same transaction as the acceptance. A change of another tender in that transaction, or of
this tender in another transaction, does not. Neither value establishes who carried out a
verification. The reference contract calls a verifier before it emits the acceptance, the call
is not a static call, and the right to judge can be handed on without a reentrancy guard: a
verifier can pass the authority to another address inside its own verification, and the log
then shows the successor as the last authority before the acceptance. Where the evidence is
insufficient the registered address is still reported as what the log holds, and nothing is
concluded about a party from it: the audit does not say that a worker judged its own delivery
on such evidence (test L32). This boundary is derived from the source and reproduced on a local
network with a verifier written for the test; it was not exercised in round R2a and nothing
suggests it occurred there.

Before any subsidy of value the history of authority and its evidence have to be complete. The
direction to study first is that the evidence is verified before a formal receipt exists. If
contributions are to be recorded first and rewards decided later, that needs a reward
settlement layer of its own. v2 does not put a later verification that withdraws a subsidy into
a receipt that cannot change or into an epoch that is frozen. A customer's bounty and a PoUW
subsidy stay separate and neither is a precondition of the other.

## 11. Interfaces (frozen on 2026-11-25)

Frozen by the owner's ruling on Q30 (A81); 11.8 says what the freeze holds and what it leaves
open. The compiled interfaces are in `client/abi/`: `GenesisLedgerV2.json`, `GenesisPolicyV2.json`,
`TenderAdapter8414V2.json`, `IParticipantGuard.json`, `FogaCellGuard.json`. A test fails when
they are not what the sources compile to. The sources: `contracts/v2/TypesV2.sol` (types and
codes), `interfaces/` (the three interfaces), `GenesisLedgerV2.sol`, `GenesisPolicyV2.sol`,
`TenderAdapter8414V2.sol`, `guards/FogaCellGuard.sol`.

### 11.1 Types

Field order is the order of encoding.

```solidity
struct Profile {
    bytes32 key; bytes32 id; uint8 pool; uint32 version; address module; uint64 baseGmu;
    uint64 maxGmuPerWorkerPerEpoch; uint32 jobsPerEpoch; uint64 activeFromEpoch;
    uint64 retiredFromEpoch; uint8 role; bool countsUnits; bytes32 unitSetRoot;
    bytes32 issuerSetRoot; string name;
}
struct ProfileSpec {   // what the steward states; the policy derives key, id and version
    string name; uint8 pool; address module; uint64 baseGmu; uint64 maxGmuPerWorkerPerEpoch;
    uint32 jobsPerEpoch; uint64 activeFromEpoch; uint8 role; bool countsUnits;
    bytes32 unitSetRoot; bytes32 issuerSetRoot;
}
struct Params {
    uint64 activeFromEpoch; uint128 budgetBase; uint32 halvingInterval; uint16 splitG0Bps;
    uint16 workerCapBps; uint16 operatorCapBps; uint128 minBountyWei;
    uint32 maxSubsidizedPerDemander; uint32 maxSubsidizedPerPair; bool subsidizeDeclaredRelated;
}
struct Permit {
    address account; address delegate; uint32 scope; uint64 notBeforeEpoch;
    uint64 notAfterEpoch; uint64 nonce; address guard; uint64 guardBindingVersion;
}
struct Entry { address sender; bytes32 authorization; }   // stated by a profile's module only
struct Receipt {
    uint64 epoch; uint8 pool; bytes32 profileId; address worker; address counterparty;
    address sender; bytes32 authorization; uint8 role; uint8 unit; bytes32 workId;
    bytes32 parent; bytes32 envelopeHash; bytes32 contentKey; bytes32 inputHash;
    bytes32 outputHash; bytes32 contributionId; uint64 recordedAt;
}
struct Status {
    uint8 verdict; uint8 ineligible; uint8 relation; uint64 gmuMeasured; uint64 gmuSubsidized;
    address verifier; uint256 duplicateOf;
}
struct G1Facts {       // as in 0.1.3
    address source; uint256 tokenId; uint256 submissionId; address worker; address demander;
    address judge; bytes32 inputHash; bytes32 outputHash; address asset; uint256 reward;
    uint64 deliveredAt;
}
struct G1Extra { bytes32 parent; bytes32 envelopeHash; bytes32 contentKey; uint8 unit; }
struct FactData {
    address source; uint256 tokenId; uint256 submissionId; address fulfiller; address owner;
    address judge; bytes32 taskHash; bytes32 resultHash; address asset; uint256 reward;
    uint64 deliveredAt; address recorder;
}
struct Fact { FactData data; bytes32 profileId; uint64 recordedAt; }
struct GuardBinding { address guard; uint64 version; uint64 fromEpoch; bytes32 codeHash; }
```

`EpochSummary` is that of 0.1.3. Codes: pools 0 and 1; verdicts 1 and 2; relations 0 to 2;
reasons 0 to 15 (section 7); operations `OP_SUBMIT_G0 = 1`, `OP_CONFIRM_TENDER = 2`; roles 0 to
4; units 0 to 4; the path by which a permit was ended or a nonce raised: 1 the account's call,
2 a signed statement, 3 the delegate.

### 11.2 Functions

```solidity
// ledger: epochs, as in 0.1.3
function openEpoch() external returns (uint64 epoch);
function seal(uint64 epoch) external;

// ledger: G0
function submitG0(bytes32 profileKey, uint64 epoch, uint32 jobIndex, bytes32 outputHash)
    external returns (uint256 id);
function submitG0For(Permit calldata p, bytes calldata signature, bytes32 profileKey,
    uint64 epoch, uint32 jobIndex, bytes32 outputHash) external returns (uint256 id);

// ledger: permits
function domainSeparator() external view returns (bytes32);
function permitDigest(Permit calldata p) external view returns (bytes32);
function revokeDigest(address account, bytes32 permitDigest_) external view returns (bytes32);
function raiseNonceDigest(address account, uint64 minNonce_) external view returns (bytes32);
function checkPermit(Permit calldata p, bytes calldata signature, address sender,
    uint32 operation) external view returns (bytes32 digest);
function revokePermit(bytes32 digest) external;              // writes revoked[msg.sender][digest]
function revokePermitBySig(address account, bytes32 digest, bytes calldata signature) external;
function renounce(Permit calldata p) external;               // msg.sender must be p.delegate
function raiseMinNonce(uint64 minNonce_) external;           // writes minNonce[msg.sender]
function raiseMinNonceBySig(address account, uint64 minNonce_, bytes calldata signature) external;
function minNonce(address account) external view returns (uint64);
function isRevoked(address account, bytes32 digest) external view returns (bool);

// ledger: called by a profile's module only
function recordFact(bytes32 profileKey, FactData calldata data) external returns (bytes32 factId);
function recordG1(bytes32 profileKey, G1Facts calldata f, G1Extra calldata x, Entry calldata e)
    external returns (uint256 id, uint8 ineligible);

// ledger: views added to those of 0.1.3
function factDomain() external view returns (bytes32);
function factCount() external view returns (uint256);
function factId(address source, uint256 tokenId, uint256 submissionId) external view returns (bytes32);
function factRecorded(bytes32 factId_) external view returns (bool);
function factOf(bytes32 factId_) external view returns (Fact memory);
function contentKeyOwner(bytes32 contentKey) external view returns (uint256 receiptId);
function operatorAt(uint64 epoch, address party) external view returns (bool recorded, uint32 operator);
function subsidizedOfOperator(uint64 epoch, uint8 pool, uint32 operator) external view returns (uint128);
function operatorShare(uint64 epoch, uint8 pool, uint32 operator) external view returns (uint256);

// tender adapter
function recordFact(uint256 tokenId, uint256 submissionId) external returns (bytes32 factId);
function confirm(uint256 tokenId, uint256 submissionId)
    external returns (uint256 receiptId, uint8 ineligible);          // the tender's owner
function confirmFor(Permit calldata permit, bytes calldata signature, uint256 tokenId,
    uint256 submissionId) external returns (uint256 receiptId, uint8 ineligible);

// policy: changed or added
function registerProfile(ProfileSpec calldata spec) external returns (bytes32 id);
function bindGuard(address account, address guard) external;         // steward; from the next epoch
function guardOf(address account) external view returns (address guard, uint64 bindingVersion);
function guardBindingOf(address account)
    external view returns (GuardBinding memory inForce, bool hasPending, GuardBinding memory pending);
```

The functions that change state are these and no others (a test holds the lists). Ledger:
`openEpoch`, `seal`, `submitG0`, `submitG0For`, `recordFact`, `recordG1`, `revokePermit`,
`revokePermitBySig`, `renounce`, `raiseMinNonce`, `raiseMinNonceBySig`. Policy: those of 0.1.3
and `bindGuard`. Adapter: `recordFact`, `confirm`, `confirmFor`. None is payable, none takes a
target with call data, and the only free bytes any of them takes is a signature.

A G0 instance and its contribution id keep the dimensions of 0.1.3 - function, epoch, job
index, participant - with the participant in the place of the sender. The same instance is the
same whoever sends it: submitted directly and through a delegate it is one contribution, and
the second submission reverts. A participant still has as many instances in an epoch as the
profile has job indices.

### 11.3 Events and errors

```solidity
// ledger
event EpochOpened(uint64 indexed epoch, bytes32 seed, bytes32 seedMaterial, uint32 paramsVersion);
event ReceiptRecorded(uint256 indexed id, uint64 indexed epoch, address indexed worker,
    address origin, uint32 operator, Receipt receipt);
event ReceiptStatus(uint256 indexed id, Status status);
event EpochSealed(uint64 indexed epoch, bytes32 digest, uint64 receiptCount, uint32 paramsVersion,
    uint128 budget, uint128 measuredG0, uint128 measuredG1, uint128 subsidizedG0,
    uint128 subsidizedG1);
event ContentKeyTaken(bytes32 indexed contentKey, uint256 indexed receiptId);
event FactRecorded(bytes32 indexed factId, address indexed source, uint256 indexed tokenId,
    uint256 submissionId, Fact fact);
event PermitEnded(address indexed account, bytes32 indexed digest, uint8 path, address by);
event MinNonceRaised(address indexed account, uint64 minNonce, uint8 path, address by);

error Paused();  error WrongPool();  error JobIndexOutOfRange();  error WrongEpoch(uint64 current);
error AlreadySubmitted(uint256 receiptId);  error NotModule();  error BadExtra();
error EpochNotEnded(uint64 epoch);  error UnknownReceipt(uint256 id);  error UnknownFact(bytes32 factId);
// a permit that cannot be used, in the order the checks are made
error UnknownOperation(uint32 operation);
error NotDelegate(address caller, address delegate);
error UnknownScope(uint32 scope);
error OutOfScope(uint32 scope, uint32 operation);
error PermitNotYetValid(uint64 current, uint64 notBeforeEpoch);
error PermitExpired(uint64 current, uint64 notAfterEpoch);
error NonceBelowMinimum(uint64 nonce, uint64 minimum);
error PermitRevoked(address account, bytes32 digest);
error BadSignature(address account);
error NoGuardBound(address account);
error GuardMismatch(address bound, uint64 boundVersion);
error GuardRefused(address guard);

// policy: added to those of 0.1.3
event GuardBound(address indexed account, address indexed guard, uint64 version, uint64 fromEpoch,
    bytes32 codeHash);
error BadGuard(address guard);

// tender adapter
event TenderFact(uint256 indexed tokenId, uint256 indexed submissionId, bytes32 factId,
    address recorder);
event TenderConfirmed(uint256 indexed tokenId, uint256 indexed submissionId, uint256 receiptId,
    uint8 ineligible, address sender, bytes32 authorization);
error NotSettled(uint256 tokenId, uint256 submissionId);
error NotDemander(address caller, address owner);
error NotOwnersPermit(address account, address owner);
```

`ProfileRegistered` and `ParamsRegistered` carry the v2 forms of their structs. The rolling
digest of an epoch is, per receipt, `keccak256(abi.encode(digest, id, contributionId, worker,
pool, verdict, ineligible, relation, gmuMeasured, gmuSubsidized, duplicateOf, operator))`, with
the types bytes32, uint256, bytes32, address, uint8, uint8, uint8, uint8, uint64, uint64,
uint256, uint32. The audit subject is that of 0.1.3 over this digest.

### 11.4 The three statements, exactly

```
EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)
Permit(address account,address delegate,uint32 scope,uint64 notBeforeEpoch,uint64 notAfterEpoch,uint64 nonce,address guard,uint64 guardBindingVersion)
Revoke(address account,bytes32 permitDigest)
RaiseNonce(address account,uint64 minNonce)
```

```
domainSeparator = keccak256(abi.encode(
    keccak256(<the EIP712Domain type string>), keccak256("PoUW Genesis Ledger"), keccak256("2"),
    uint256(chainId), address(ledger)))
structHash      = keccak256(abi.encode(keccak256(<the type string>), <the fields in order>))
digest          = keccak256(0x1901 || domainSeparator || structHash)
```

The domain separator is computed from the chain id at the time of use and is not stored. The
`permitDigest` of a `Revoke` statement is the digest of the permit, domain included. The
contract returns each digest (`permitDigest`, `revokeDigest`, `raiseNonceDigest`) and each type
hash (`PERMIT_TYPEHASH`, `REVOKE_TYPEHASH`, `RAISE_NONCE_TYPEHASH`, `EIP712_DOMAIN_TYPEHASH`).

**Fixed vectors**: `test/vectors/permit-v2.json` - six statements with their type hash, struct
hash, domain separator, digest and signature: a permit of an account without code, a permit of
a contract account with a guard binding, a revocation, a raising of the nonce, and the first
permit on another chain and against another ledger. A test computes each three ways - with the
typed-data encoder of the library, with the encodings written out by hand, and on the contract,
whose code it places at the address the vectors name - and has the signing script produce each
signature. The four agree. The vectors are signed with the private key whose value is the
number one, a public test key that guards nothing.

### 11.5 Domains and ids, exactly

| Value | Encoding |
| --- | --- |
| Ledger domain | `keccak256(abi.encode(string("finchain-pouw.genesis-ledger.v2"), uint256(chainId), address(ledger)))` |
| Fact domain | `keccak256(abi.encode(string("finchain-pouw.work-fact.v2"), uint256(chainId), address(ledger)))` |
| Fact id | `keccak256(abi.encode(bytes32 factDomain, address source, uint256 tokenId, uint256 submissionId))` |
| Epoch seed | `keccak256(abi.encode(bytes32 domain, uint64 epoch, bytes32 material))` |
| G0 instance, which is the receipt's work id | `keccak256(abi.encode(bytes32 seed, bytes32 functionId, uint32 jobIndex, address participant))` |
| G0 contribution id | `keccak256(abi.encode(bytes32 domain, uint8(0), bytes32 functionId, uint64 epoch, uint32 jobIndex, address participant))` |
| G1 contribution id | `keccak256(abi.encode(bytes32 domain, uint8(1), address source, uint256 tokenId, uint256 submissionId))` |
| G1 work id | `keccak256(abi.encode(uint256(chainId), address source, uint256 tokenId, uint256 submissionId))` |
| Configuration hash | `keccak256(abi.encode(bytes32 domain, address policy, address seedSource, uint64 genesisTime, uint64 epochDuration))` |
| Profile id | `keccak256(abi.encode(bytes32 key, uint32 version))`, with `key = keccak256(bytes(name))` |

`abi.encode` of a string with two static values is the dynamic encoding: three head words - the
offset 0x60, the chain id, the address - then the string's length and its bytes padded to a
word. `client/lib/ledger2.js` repeats every encoding of this table off chain, and the tests
compare them with the contract.

### 11.6 The guard binding, and a pause

`guardOf(account)` returns the binding in force for the current epoch: zero and zero when none
was ever bound, and the zero guard with a version above zero after an unbinding.
`guardBindingOf` returns the binding in force and, when one is scheduled for an epoch that has
not begun, that one beside it. `bindGuard` refuses an address without code other than zero.

A pause stops `submitG0`, `submitG0For`, `recordG1` and `recordFact`, and with them the
adapter's `confirm`, `confirmFor` and `recordFact`. It does not stop `revokePermit`,
`revokePermitBySig`, `renounce`, `raiseMinNonce`, `raiseMinNonceBySig`, `openEpoch` or `seal`.

### 11.7 Sizes and gas

Measured on the in-process network; a chain's data fee comes on top. Each gas figure is that of
one more receipt in an epoch that already has some. The rows were not measured on identical
state - which storage a call writes for the first time differs between them - so they compare to
within some tens of thousands of gas and no closer. Nor is a figure the same in every run:
repeated runs of the measurement differed by 12 gas in one or two of the rows, because the data
of a call - a job's output among it - is not the same bytes each time. The table is one run's.

| What | Figure |
| --- | --- |
| Code: ledger, policy, adapter, cell guard | 21,855; 12,360; 5,050; 2,424 bytes |
| `submitG0`, direct (0.1.3: 389,839) | 481,451 gas |
| `submitG0For`, an account without code | 517,414 gas |
| `submitG0For`, a contract account with an owner-only signature rule and a trivial guard | 534,981 gas |
| `confirm`, direct (0.1.3 `bridge`: 540,146) | 632,636 gas |
| `confirmFor`, an account without code | 584,603 gas |
| `recordFact` | 400,921 gas |
| `revokePermit`; `revokePermitBySig`; `raiseMinNonce` | 46,870; 55,794; 46,356 gas |

These are the builds of solc 0.8.39 (section 1). With solc 0.8.24, up to release 0.1.5, the
code was 21,674, 12,313, 5,028 and 2,384 bytes, and each gas figure lay within 2,500 of the one
above.

A v2 receipt costs about 90,000 gas more than one of 0.1.3, for the fields and the attribution
it adds. A fact stores its content, thirteen words of storage. The signature check and the
guard of a real FOGA cell are not in this table: in the tests the cell guard runs against
stand-ins. Before round R2b both are measured against the deployed cells by a read-only call, and
compared with the 200,000 and 500,000 gas the ledger gives them. The two bounds are the rule of
this implementation and are not said to suit every account (A83). The probe that measures them
is built, `scripts/cell-probe.js` (row L51): at one block it reads each account's views as the
cell guard reads them, and makes `eth_call`s in which the guard's committed build and a small
gas meter are placed at two unused addresses by a state override, for that call only. It
measures the guard for both delegated operations and the account's signature check for a
well-formed signature that is not the owner's.

Release 0.2.1 corrects it on three points the advisor's review found (row L51): the block is
taken once, every read is made at its number, and its hash is asked for again at the end, so
that nothing is reported when the block changed; an account whose `aid()` cannot be read is a
refusal with that reason, as the guard makes it, and not an account that names no registry; and
each call reports apart the caller's gas, whether it succeeded with the bound it was given -
which is what a bound is for - whether its answer has the form the ledger reads, and why it
failed. The caller's figure includes the call's own cost and is not compared with the bound.

A first record was made on 2026-11-26 with release 0.1.10, from the host of cell-b, read-only,
at the finalized block 645150 of Finchain Sepolia (`evidence/cell-probe-20261126T152040Z.json`):

| Account | Its views | The guard | Gas of the guard | Gas of the signature check |
| --- | --- | --- | --- | --- |
| OG, `0x9F7647013499C44B7E0432F5E9e22E4Afd447aD1` | revision 3; one binding presented for one clause; verdict satisfied; anchor active in its AID registry | allows both operations, as the views say | 157,764 (`submitG0`) and 157,784 (`confirmTender`) of 500,000 | 10,919 of 200,000; the foreign signature refused |
| cell-b, `0x2Dd0c30383EcD6414e0b9DD6F10bf27BFe8715BB` | the same | the same | the same | the same |

In the recorded calls the injected guard allowed both delegated operations for both cells, with
a largest caller-side figure of 157,784 gas against the 500,000 the call was given, and the
account refused the probe's foreign signature with 10,919 against 200,000. The cap-to-figure
ratios are about 3.17 and 18.32; they are not the callee's exact gas to spare. The endpoint
supplied the finalized header of block 645150, and release 0.1.10 did not ask for its hash again
at the end. The advisor read the six calls again on the same endpoint at the same block and found
the same figures and answers, with the same block hash before and after (`decisions.md` 22.3):
an independent reading of one endpoint, not a second node. The record is of this block and these
cells - a cell whose requirement, bindings or registry change can take another figure - and the
owner's own valid signature, a whole ledger transaction and later states are not in it. It is
kept as an initial observation; the corrected probe is run in the preflight of round R2b, from a
fixed reviewed commit, with its full record and the record's SHA-256.

### 11.8 The freeze

The owner froze the interfaces on 2026-11-25 (A81, on Q30), as they stand at commit
`b3e07df81301ce351a0b966db0741e0a6ab091da`. The reference is all of the following together:

| What | Where | Held by |
| --- | --- | --- |
| The compiled interfaces | the five files of `client/abi/` named at the head of this section | the SHA-256 of each file |
| The types and the three interfaces, as written | `contracts/v2/TypesV2.sol` and the three files of `contracts/v2/interfaces/` | the SHA-256 of each file at the commit, and of each file without its pragma line |
| The three statements, their domain and their type hashes | 11.4 | the type strings, the domain's name and version, the four hashes |
| The tags of the two domains, and every code: pools, operations, the known scope, the reasons and their order, roles, units, paths | 11.1, 11.5 | their values |
| The fixed vectors | `test/vectors/permit-v2.json` | the SHA-256 of the file |

The record is `contracts/v2/interfaces.frozen.json`. `test/v2.frozen.test.js` fails when the
tree is not what the record holds, and `test/boundaries.test.js` fails when a compiled
interface is not what its source compiles to. A change of any of it is from now on a change of
that record as well: made on purpose, with a ruling to cite, and as a new version wherever a
deployment exists.

Two things are recorded apart, as the ruling asks. The **interfaces** are final. The
**deployable bytecode** has its own record, `build/v2/build-record.json` (section 1), and is
final for a deployment only when that deployment's operation package names it. The compiler
work of section 1 changed the compiler pragma of the v2 sources, and the freeze allows a frozen
source file that one line: the four frozen sources differ from the commit of the freeze in
that line alone, and the five compiled interfaces and the vectors did not change by a byte.

## 12. The one signature, and when it may be made

A contract account's permit has to be signed by a key the account accepts, and for the two cells
of round R2b that is the cell's own key. The script is built; the step is not run.

- The script, `scripts/sign-permit.js`, takes the path of the key file and every field of the
  statement as explicit arguments. The key never appears in an argument, an environment
  variable, a log, an archive, a copy or any configuration of the PoUW client. A key file that
  others can read is refused.
- It opens no network connection, creates no provider, sends no transaction and reads no nonce
  of any account. It prints the statement in words, the typed data, the digest and - when a key
  file is named - the signer's address and the signature; all of that is public material. The
  same script signs `Revoke` and `RaiseNonce` statements. A test holds that neither the script
  nor the encoding library can reach a network or reads the environment.
- With `--out` it writes the record to a new file, and to nothing that exists. A path that is
  taken - by a file, by a symbolic link, by a second name of the key file itself - is refused
  before the key file is opened, and the write creates the file or fails. Up to release 0.1.4
  the script replaced whatever the path named: with the key file's own path, or a link to it,
  the key file was overwritten with the record and the run ended as a success. The advisor's
  review found it; a test now holds every such path and the bytes of the key file.
- Without a key file it stops after the digest. That is the form in which a statement goes into
  an operation package: the readable statement and its digest, reviewed before a key is named.
- It is run on the host where the key already is, from a checkout at a named commit, with the
  script's hash recorded. Everyday PoUW operation uses the delegate key only.
- It is run only when the v2 ledger exists and has been checked against its manifest, and after
  an operation package has been reviewed: the ledger's identity, the readable typed data, the
  digest, the scope, the epochs, the nonce, the guard and its binding version. No permit is
  signed for a ledger that is not yet known.

## 13. The client: one block for everything an audit reads

Built in release 0.1.4, against the kernel of 0.1.3; none of it depends on the v2 interfaces.

- An audit, and a check of a deployment (`pouw verify`), take one block - the block at the tag,
  `finalized` unless another is named - and read everything at it: the logs up to it, and every
  view, every nested read and every piece of code at that block number, the connection's own
  reads included. A tag that is a number repeats a run at the block of an earlier record. The
  record holds the block's number, hash and time (`snapshot`), how the block was asked for
  (`snapshotTag`, `snapshotFinality`) and, apart from the block's time, the time at which the
  client observed it (`observedAt`). When the reads are done the block's hash is asked for
  again; if it is not the hash the run began with, nothing is reported.
- The epoch's close record is verified within that block: the `EpochSealed` event of the ledger,
  at most one, emitted at or after the epoch's end, its eight figures against the recomputed
  ones; and the ledger's `sealed` flag at that block against the presence of the event. An
  epoch without a close record at the block is reported as such, and is a difference only when
  the run asks for it (`--require-sealed`): a close record changes no figure.
- An endpoint that cannot serve state at that block makes the run fail with that reason (exit
  status 4). There is no fallback to a later block: a test stands in for such an endpoint and
  holds that no read is made at another block. This replaces the rule of 0.1.3 that an audit
  never asks for a state other than the latest (P27), and it has a consequence for operation:
  the endpoint must keep the state of the block it calls finalized. A node that keeps recent
  state only may not, when its finalized block lies further back than what it keeps. Exit
  status 4 says that this run could not read state at its block. It does not by itself show
  that an endpoint never serves past state: another run, or another block, is another
  observation.
- **The byte form of a record.** RFC 8785 (JSON Canonicalization Scheme): object members in the
  order of their names' UTF-16 code units, no white space, strings and numbers as ECMAScript
  serializes them, UTF-8. With one restriction, that of `production-service.md` 4.2: a number
  is an integer a double holds exactly, and every integer read from a chain that can be larger
  is a decimal string from the moment it is read. A record that holds anything else is refused,
  not rounded. An array with an empty slot is refused as well - it has no JSON form; up to
  release 0.1.4 such an array was written with fewer elements, or as text that is not JSON.
- **Two hashes** over that form, both SHA-256. `resultHash` is over what was found: the record
  without the members that describe the run (the two hashes, `observedAt`, `recordedAt`,
  `snapshotTag`, `snapshotFinality`, `endpointHost`, `client`). Two runs that read the same
  block and agree have the same result hash. `reportHash` is over the whole record, its own
  member left out: two runs have two report hashes, because each observed its block at its own
  time. `scripts/report-hash.py` computes both again from a record's file, in another language
  and with the standard library only. It refuses a file in which an object names a member
  twice, at any depth: a parser that keeps the last of the two would hash a record that is not
  the one in the file. `tableHash` stays as it is, beside them.
- For G1 receipts the audit reports the authority at settlement as section 10 says.
- `pouw work` and `pouw bridge` look for the receipt by its contribution id before they send: a
  submission whose answer was lost, or a process that stopped after sending, is found after a
  restart and nothing is sent again (test L33). The lookup of a confirmation is for the
  tender's owner; anybody else is refused by the adapter as before.
- Records of this client carry schema `finchain-pouw.audit/2` and
  `finchain-pouw.deployment-check/2`. The records of round R2a are of schema 1 and stay as made.

### 13.1 The audit of an epoch of ledger v2

Built in release 0.1.7 as a library, `client/lib/audit2.js`, with the record it writes,
`client/lib/report2.js`; corrected in release 0.1.8 (`decisions.md` 18). It reads one block as
this section says, and adds what v2 adds. Release 0.1.9 corrects it again on two points
(`decisions.md` 19). Release 0.1.10 lets it connect from the manifest of a v2 deployment
(section 1) and closes three residual cases of the reading of full signing records
(`decisions.md` 20). From release 0.1.11 it is a command: `pouw audit <epoch>` on a v2 manifest
(13.2).

- **Where the logs start, and that they reach back far enough.** A deployment names
  `deployBlock`, the block of its first contract, as the kernel's manifests do: the policy is
  deployed first and its first parameters are registered by its constructor, so the policy's
  log is read from there. It may name the starts apart - `policyDeployBlock`,
  `ledgerDeployBlock`, `tenderDeployBlock` - each falling back to `deployBlock`. A start that
  is too late is not audited as a shorter history: the audit refuses, with the error
  `HistoryIncomplete` naming the log and the block, when the policy's log does not begin at
  parameters version 1 or holds no parameters in force for the epoch, when a profile version
  appears without the one before it, when the ledger's log shows the epoch's receipts with a
  gap or without the receipt before the epoch's first, or when it shows none of an epoch the
  ledger counts receipts for (L44). An endpoint that serves an incomplete log is refused the
  same way, because a difference found on such a reading could be the gap.

- **Re-decided from the chain alone.** For every receipt of the epoch whose work the client can
  read again - a G0 receipt of the audit function, a G1 receipt that a tender adapter
  confirmed - the verdict, the one reason in the order of section 7, the relation, the GMU and
  `duplicateOf`: from the seed, the audit subject of the epoch before, the tender's own log and
  the policy as its log had it in force for the epoch. Then the digest, the totals, the audit
  subject, each operator's share `S(o)`, each address's allocation `A(i)` and the close record.
  Each is compared with the ledger at the block: with the log's records, and with the stored
  summary, subject, operator totals, operator shares, allocations and attribution.
- **The policy of an epoch is replayed from the policy's log**: parameters, profile versions,
  admission, operators and guard bindings, each as the last record that applies from an epoch
  at or before the audited one. A change made for a later epoch does not move the audit of an
  earlier one, at whatever block that audit is made (L37). Profile versions are replayed as
  the policy changes them: a registration adds the next version when its activation epoch is
  later than the last one's, or replaces the last version - the same version number and id,
  the same activation epoch, new values, retirement cleared - while that version is still
  ahead, as `registerProfile` does; a retirement marks the last version. A registration or a
  retirement that is neither is not a transition the policy makes, and the log that shows one
  is refused as incomplete (L44, L47).
- **Operator attribution.** The operator of a receipt's worker is taken from the policy's log
  and compared with the receipt's record and with `operatorAt`. The digest is recomputed with
  the audit's own value.
- **The transaction of each receipt.** Its sender is the origin the ledger recorded (section
  2). A transaction sent to the ledger, or to the receipt's module where the client reads that
  module, can have recorded the receipt only through the entry it calls at the top level: the
  ledger's `submitG0` or `submitG0For` for G0, the adapter's `confirm` or `confirmFor` for G1.
  Such a transaction is held to the receipt in full: its sender is the recorded sender; its
  entry is the one the receipt's pool and kind of entry require - direct or delegated, G0 or
  G1 - and anything else, another function, an input that does not decode, is a difference;
  for G0 its profile, epoch, job index and output hash are the receipt's; for G1 its tender and
  submission are the ones the module's confirmation record names. A transaction sent to another
  contract reached the entry through that contract: its sender is the origin, and no more is
  read from it (L45). The transaction of a receipt of a module the client does not read is read
  for its origin alone.
- **The entry of each receipt.** Direct: the sender is the participant. Delegated: the receipt
  holds the digest of the permit, and a digest does not show a permit. The permit is found in
  one of two places. When the transaction is the entry's own call, the permit and its signature
  are its input, and the audit reads them there: the digest of that permit must be the
  receipt's, and an input that holds no permit of this ledger's version is a difference and
  nothing given to the run stands in for it. When the call went through another contract - a
  delegate that is itself a contract, a relay - the permit is not at the top of the input. For
  those a run can be given permits, as their messages or as the records the signing script
  writes, and one whose digest on this ledger is the receipt's is taken. A permit from either
  place is held to the receipt: the account, the delegate, the operation, the epochs, the
  minimum nonce as it stood before the receipt, that it was not ended before the receipt, and
  the guard. With neither, the report says so and holds the digest alone (L38).
- **How given permits are read.** Two forms, under two rules (L46). A bare message - the eight
  fields, with or without a signature - is read, by agreement, as a permit for this chain and
  this ledger, in the shorthand the signing script accepts: the scope by the names of its
  operations, the guard fields left out for an account without code. The record's form decides
  which way it is read, and nothing inside it: a full record is anything that carries a mark of
  one - `schema`, `kind`, `typedData`, or at its top level
  `domain`, `types` or `primaryType` - and it is read as what it says and never as a bare
  message: nothing is filled in, converted or dropped for it. Its typed data has all four
  parts: its primary type is Permit; its types define Permit and EIP712Domain as the frozen
  types and nothing else, each field a name and a type in the frozen order; its domain has the
  four frozen fields and no other; its message has the eight fields and no other, each a value
  of its declared type. Its stated digest, where it has one, is the digest of that typed data,
  computed from its own domain and message as given. A signing record without its typed data
  is unusable. A record that fails any of this is unusable, whatever a repaired version of it
  would have been. A record that passes and whose domain is another chain or another ledger is
  foreign. Neither is read in this domain instead, and both are listed in the report. A full
  record whose typed data is null, false, zero or empty has no typed data; a type is read field
  by field by the index of the frozen type, so an array with an empty slot - which a caller in
  JavaScript can pass, though JSON cannot carry one - has no field there. That a full record
  names its primary type and its domain type is this project's format of a signing record, not
  a rule for every EIP-712 tool.
- **Which rule a permit passed.** Whether an account had code when its permit was used is a
  fact of that moment, and it is not in the block the audit reads. The audit infers the rule
  from the permit and the frozen rules of the ledger: a permit that names no guard passes for
  an account without code only, and one that names a guard passes for an account with code
  only, with the binding in force (section 5). That is an inference from the permit's form and
  the ledger's rules, not a reading of the account's code at the time. The audit holds a permit
  it has to the rule so inferred. For the first kind a supplied signature must recover to the
  account, in the one form the ledger accepts (section 4). For the second the ledger asked the
  account at the time and the audit does not ask again: the answer of another moment is another
  fact. Whether the account has code at the audit's block is reported and decides nothing.
- **Guards.** For each account with a delegated receipt in the epoch and a guard in force, the
  code at the block is hashed and compared with the hash the binding recorded.
- **Content keys.** What was taken before the epoch's first receipt is read from the ledger's
  log of keys, which the audits of the earlier epochs hold. From there on the audit derives the
  taking from the epoch's own receipts in their order, and compares the result with the log and
  with the ledger's store. The two rules for task units - not a task unit, duplicate
  contribution - need the receipt and the log only, so they are held for every receipt,
  whatever its module (L43).
- **Differences and undecided receipts are kept apart.** `findings` lists where the
  recomputation and the ledger differ. `undecided` lists the receipts whose work the client
  could not read again: of a G0 function it does not carry, or of a module it does not read.
  For the first the verdict is taken as recorded and everything that follows from it is
  re-decided (L42); for the second the recorded status is replayed as it is and the two unit
  rules alone are held. A report `agrees` when it has no finding, is `complete` when nothing is
  undecided, and is `ok` only when both hold. `complete` is the completeness of the work's
  re-decision within what this client reads, and nothing more: the authorization behind each
  receipt - the permit, the signature, the rule inferred - has states of its own under the
  receipt's entry, which say how far that evidence reaches and are neither findings nor
  undecided. An authorization that contradicts the receipt - a permit the ledger would have
  refused, a signature that is not the account's, a call whose input is not the receipt's -
  is a finding. A deployment whose production module the client does not read is therefore never
  reported as `ok`, and never as differing on that ground either.
- **Facts.** The number of fact records in the log is compared with the ledger's count, and
  each re-decided G1 receipt says whether a fact of its submission was recorded. A fact changes
  no figure.
- **The record** has schema `finchain-pouw.ledger-v2.audit/1`, with the canonical form and the
  two hashes of this section. The permits a run was given are part of what it found: two runs
  at one block share a result hash when they were given the same permits (L41). A deployment
  whose delegates are keys that send their own transactions needs to publish none.

It does not show that a permit was the only one an account signed, or that the delegate's key
is held by whom the account meant. It does not evaluate the checks of a production profile:
those come with that profile's module. It reads the tender contract behind an adapter and no
other source of work.

### 13.2 The client for a v2 deployment

Built in release 0.1.11 (`client/lib/client2.js`, `client/pouw.js`). The client's commands take
the manifest of a v2 deployment as they take a kernel's, and tell the two apart by its schema.

- **`status`, `verify`, `audit`, `seal`.** `status` shows the deployment, the deployment it
  supersedes, the epoch and, for an address, its admission, its operator, its guard binding and
  its minimum nonce. `verify` is the check of a deployment against its manifest (section 1),
  with a record of schema `finchain-pouw.ledger-v2.deployment-check/1`. `audit` is the audit of
  13.1, with its record, and takes the permits a deployment has published (`--permits`). Its
  exit status is 0 when the audit is `ok`, 2 when it differs, and 5 when it agrees but left
  receipts undecided, which no other kind of result shares (P71).
- **`work` and `bridge`.** Without a permit the key sends for itself: `submitG0` to the ledger,
  `confirm` to the adapter. With `--permit` the key is the delegate a permit names and sends
  for the permit's account: `submitG0For`, `confirmFor`. The permit is the record that
  `scripts/sign-permit.js` wrote where the account's key is (section 12), read by the audit's
  own rules (13.1): a Permit for this chain and this ledger, whole, and signed. A bare message,
  which the audit takes by agreement, is not sent. The account's key never reaches this client.
- **Checked before anything is sent.** The client holds the sending key to the permit's delegate
  and the operation to its scope; asks the ledger's own `checkPermit` - every check the ledger
  makes, the guard of a contract account and its signature included - without a transaction;
  holds the function of the g0.ref profile in force to the one the client evaluates - AuditV1
  bound to this ledger, by its function id, its ledger, its code against the build of `build/v2`
  with the immutable values aside, and the deployment's AuditV1 where the manifest names one -
  and the g1.tender adapter to this ledger; and calls the entry itself without a transaction.
  The name of a profile is not the identity of its function. The output of the audit job depends
  on the seed that the opening of the epoch captures, so when the epoch is not open the entry is
  first asked with an output that decides only the verdict: every refusal the ledger would make
  at that moment - recording paused, a profile of another pool or without the job among them -
  comes before the opening, with the ledger's own reason, and nothing is sent. A check is of the
  moment it is made: the chain can change after it, and a transaction is then decided by the
  contract, as always. What is recorded already is found by its contribution id and not sent
  again, and finding it needs no permit in force.
- **What a run sends.** The opening of an epoch is a transaction of its own. Each transaction is
  written down the moment the endpoint takes it - what it is for, its hash, its sender and its
  nonce - and again with its outcome: confirmed, failed, or unknown when the answer was lost.
  A run that stops after it sent something says what it sent, and carries it. The receipt that
  the transaction recorded is held to what the client computed - its contribution id, worker or
  demander, sender, authorization and, for the audit job, its epoch, instance, input and output
  - and a receipt that differs is reported with its differences and exit status 2, never with a
  computed field in place of the recorded one.
- **The audit job.** In epoch N the job recomputes epoch N-1 in full (13.1) and submits only
  when the recomputation agrees and is complete. When it agrees and is not complete nothing is
  submitted and the exit status is 5: work that was not re-decided is not vouched for.
- **The run record**, written with `--out`, has schema `finchain-pouw.ledger-v2.run/2` and the
  canonical form and two hashes of section 13. What the run was given - the sending key and the
  permit, with its digest, fields, the SHA-256 of its file, the key whose ECDSA signature it
  holds as recovered from it, and the signer its record declares - is kept apart from what the
  receipt shows, and so are the transactions the run sent. The label, the participant, the
  sender, the permit and the origin are the receipt's, as the ledger recorded it: the label is
  `delegated-by-owner-permit` when the receipt's authorization is a permit's digest; for a
  direct entry, `direct-by-key` when the transaction's origin is the participant,
  `direct-by-account` when another key sent the transaction in which the participant's account
  called the entry itself, and `direct-route-unknown` when the origin cannot be read; the
  permit's statement is given where the run was given that permit, and otherwise only its
  digest. A receipt recorded before the run is found and its transaction and origin read back
  from the ledger's log, or written as unknown; the permit the run was given for it is not said
  to have authorized it. The signer a record declares is not bound by its signature: a record
  whose declared signer is not the key that signed is refused, and the record names the two
  apart. For an account with code, that the account accepted a signature does not show that only
  its current owner could make it. The record says which run of the client sent the
  transactions, and nothing about which program decided to do the work (A74, condition 7).
- **The read-only check of a signed permit.** `pouw check-permit` checks a permit at one block as
  the ledger checks it when its delegate sends, each part under the ledger's own gas bound: the
  ledger's check, the account's code, the guard's reading and the epoch, each at that block, and
  last the endpoint's gas estimate, asked with the block as `eth_estimateGas`'s own parameter;
  then the block's hash is asked for again, and only then is the record made. A read the
  endpoint could not serve stops the check (exit 4) and is never recorded as a refusal, which is
  the contract's own answer (exit 2); a block before the genesis - the policy's NotStarted -
  records nothing and exits 3. An endpoint that gives no estimate at the block leaves it null,
  and says why. It reads no key and sends nothing, and records
  `finchain-pouw.ledger-v2.permit-check/2`. It is the path of the valid permit, which the
  probe's measurement of a foreign signature does not stand for (rows L62 to L65).
- **The epoch a run is meant for.** `work` and `bridge` take `--epoch <n>` and send nothing unless
  the chain is in that epoch; the receipt's epoch is the record's own (row L66).
- **Outputs are created, never replaced** (P68). For a v2 manifest the place of every `--out` is
  taken before anything is read or sent, by creating the file: a path that exists, a link
  included, or that cannot be created is refused with nothing sent. While `work` or `bridge`
  runs the file holds the journal of its transactions, one event per line written through to the
  disk, and the record takes its place at the end; a run that stops after sending leaves the
  journal, and one that stops before sending leaves nothing. The events are also shown on the
  standard error as they happen. A file system and a chain are not one transaction: what a check
  can find before sending is found then, and what happens after a transaction is kept. The
  kernel's commands are as they were.

What it does not do: act through an account's own `execute` on ledger v2 (`--account` is the
kernel's; on v2 an account takes part through a delegate, or by its own key), sign anything,
or hold any key but the one it sends with.

### 13.3 A round on a deployment used again (release 0.2.6, corrected in 0.2.7 and 0.2.8)

A later round on the same ledger does not redeploy it and does not reuse the first round's labels
(`r3-plan.md` 3; P86). It has a round file, schema `finchain-pouw.round/1`, a view of the
deployment that the client takes with `--round` on `status`, `verify`, `audit`, `work`, `bridge`,
`round-check` and `tender`:

- **Bound before anything is read.** The file binds the manifest by the SHA-256 of its bytes, the
  chain id, the ledger's address and the tender contract; a manifest that is not the one it binds
  is refused with nothing read. It binds the parameter version the round expects with every one
  of its values and the SHA-256 of their canonical text, because a version number and a budget do
  not tell a version from one registered later under the same number with other values. It names
  the parties with the operator each is to be declared under, the epochs, the tender's acceptance
  and the steward's scope; a member the operation package has not filled in yet is null, and the
  check says so instead of guessing (row L67).
- **The records take the round's view.** Under `--round` every record carries the round's
  environment and labels in place of the manifest's, names the round by its SHA-256, and says that
  the labels describe where the configuration comes from: the operator of a party, the relation of
  two parties and the eligibility of a receipt are the chain's, and no label adds to or takes from
  them. The figures of an audit are the same with and without the round (row L70).
- **A step that sends is held to the round** (release 0.2.7, P103; `round.js sendGate`). At the
  moment before its first transaction, `work`, `bridge` and each `tender` step check what the
  round requires of it and send nothing when any of it does not hold: the round file filled in
  (S1; a member not filled in is not no constraint); the party of record the round's party for
  the step - the worker for `work` and `submit`, the demander for `bridge`, `mint` and `fund`,
  the acceptance authority for `accept` (S2); the chain's epoch one of the round's, and `--epoch`
  one of them, refused before anything is read (S3; a tender step: the round not over); the
  parameter version in force in that epoch the round's with every value, by hash (S4); the party
  admitted and under the round's operator (S5); the tender contract the round's, no tender fixed
  before the mint and the fixed one after it, and the submission a `bridge` or an `accept` names
  the round's worker's (S6). Every constraint listed is required: one that does not hold and one
  that could not be decided - a fact not given, a read the endpoint did not serve, the chain's
  epoch among them - each refuse, since a read failure is not permission (release 0.2.8,
  V027-01). The run's record carries the round's name and SHA-256 and lists the constraints with
  what the chain showed; the check and the transaction are two moments, and the contract decides
  the transaction (rows L78, L80; part 4 of the rehearsal).
- **`round-check`** (`r3-plan.md` 5; P87) reads everything at one block and asks for its hash
  again after the last read. For each epoch of the round it reports a state - `passed`, `in-force`
  or `planned` - and, from the policy's log replayed to the block, each party's admission and
  operator as registered for that epoch: in force for an epoch that has begun, the plan for one
  that has not, which the steward can still change until the epoch begins, since an admission or
  a declaration takes effect from the epoch after its transaction. It hashes the parameter values
  of each epoch, reads the budget, the steward and the pause, and whether the operators that must
  differ do. The `ready` phase is made before the tender; the `tender` phase, after `mint` and
  `fund`, also reads the tender by its id: owner, acceptance authority, asset, bounty against the
  version's minimum, deadlines against the round's last epoch, escrow, cancellation, each
  submission by whose address it is - a submission of another address that was rejected is
  history and holds nothing (P98) - and for an accepted one whether it was paid or credited and
  whether the ledger has its receipt. The `review` phase (release 0.2.7, corrected in 0.2.8) is
  the check after the round's last epoch, for the audit of what the round was: every epoch of the
  round ended at the block and its states as the log had them, and the round's completion on its
  tender - the worker's submission accepted, its bounty paid or credited as the events of the
  accepting transaction say, its receipt in the ledger - each failing where it is not so, a tender
  with no submission of the worker included (V027-02); the tender is the one the round file fixes,
  `--token-id` may name it and no other and names one only while the file has not fixed it
  (V027-03), and a review with no tender named fails; the escrow and the pause reported and
  deciding nothing. A pause is immediate (`setPaused`); an admission and a declaration take effect
  from the next epoch. A state that does not hold, a history that could not be replayed and a read
  the endpoint could not serve are reported apart (exit 2, 5 and 4). It reads no key and sends
  nothing; its record is `finchain-pouw.round-check/1` (rows L68, L69, L79).
- **`tender mint`, `fund`, `submit`, `accept`, `read`** (`r3-plan.md` 6; P89) are the two sides
  of a tender on the World's ERC-8414 contract as commands: the demander mints with itself, or a
  named verifier, as the acceptance authority and funds the escrow; the worker submits a fulfilment
  that commits to a result given as a hash or as text; the demander accepts. Each step looks at
  where the tender stands and sends nothing that is done, as that step defines done (release
  0.2.7, P104): a mint is an operation of its own - a key that owns a tender under the label
  already sends nothing, goes on from the run that minted it with `--resume` and that run's record
  or journal (the transaction looked up by its hash, its receipt and events read; a pending, an
  unknown and a failed transaction each said apart, with what to look up; and the transaction
  shown to be the step it is said to be - sent by the key the record names, to the tender
  contract, calling the step's function, with the step's event by that sender and a mint's
  Transfer from the zero address, a record's tender and submission the transaction's - since a
  line saying `mint` is a claim and not a proof, V027-04), or mints another on
  purpose with `--new`; a deposit is done when this key's deposit of the amount is in the
  contract's events (`TenderFunded`) or the escrow holds it, and a complete tender, its bounty
  paid out, is not deposited into again because its escrow is low (`--add` is the explicit
  further deposit); a submission is done when the same result is pending or accepted, another
  result while one is pending or accepted is a conflict and refused, after a rejection a new
  result is a new attempt and the same result again is sent only with `--again`; a second
  `accept` of an accepted submission sends nothing. Only the worker's own submissions are ever
  looked at, never the latest of anyone. Under a round the key must be the party whose step it is,
  and the step is held to the round (above). The transactions go through the same journal as
  `work` and `bridge`, and `--out` is taken first. Accepted and paid are two facts: an acceptance
  whose payout the fulfiller's address did not take is credited in the contract (ERC-8414
  `PayoutCredited`) and waits to be withdrawn; `payment.state` says `paid`, `credited`,
  `withdrawn` or `credited-withdrawn-partly`, from the events of the accepting transaction - never
  from the address's credit balance, which every acceptance credited to it shares and which the
  record reports as the aggregate it is - and `evidence-insufficient` when the acceptance's event
  or its transaction could not be read. A test tender allows one completion, so a pending
  submission by any address holds the slot until it is judged or released (P98). The records are
  `finchain-pouw.tender-run/1` and `finchain-pouw.tender-read/1` (rows L69, L80, L81).
- **The hosted workflow** takes `round`, `round_phase` and `token_id`: the round is checked
  read-only first in the phase named - `review` by default, since the hosted audit comes after
  the round - and `verify` and `audit` run under it. A check that does not hold stops the run.

### 13.4 The g1.inference profile on a v2 deployment (release 0.2.9)

The first production profile reaches a deployment of ledger v2 as two contracts beside it and
nothing changed in it (`decisions.md` 31; P108 to P115). What the client does for it:

- **Deployment.** `scripts/deploy-inference.js --manifest <v2 manifest> --keys <dir> --set
  <acceptance set> --issuers <a,b> --active-from <epoch> --out <dir>` deploys `InferenceVerifierV1`
  and `InferenceModuleV1` from `build/v2`, registers the profile version `g1.inference` with the
  set's root and the issuers' root for an epoch not begun (the policy refuses one that has), writes
  the set's committed form - documents, content keys and reference commitments, no reference and
  no salt - to `published-set.json`, and writes a new manifest: the deployment's manifest with
  the two contracts under `contracts` and `code`, the version under `profiles.g1.inference`
  (version, module, verifier, roots, issuers, the set's file, SHA-256 and root, the settlement
  path and the commit domain) and the deployment it extends under `extends`. Without `--yes` the
  plan is printed and nothing is sent. The deployment's own manifest is left as it is.
- **Verification.** `pouw verify` with the new manifest checks, beside everything of 13.2, the two
  contracts' code against `build/v2`, the module's ledger, policy, tender contract, verifier and
  profile key, the verifier's ERC-165 declaration, the version in force with its roots, the set
  named by file and SHA-256, and the ERC-8506 pin (the four schema copies with their hashes,
  compiled).
- **The steps.** `pouw inference demand | commit | reveal | decide | confirm | read`, each one
  call and one record (`finchain-pouw.inference-run/1`; the read `inference-read/1`), described
  in the client's usage. The demander's `demand` mints the tender with the verifier as acceptance
  authority, configures the root and the two deadlines and funds one bounty per commitment the
  tender takes at once; the worker's `commit` submits the commitment and builds the envelope, its
  record holding the salt and the envelope; `reveal --from <that record>` opens the commitment
  after the deadline; anyone's `decide` settles or refuses with the demander's reference once the
  reveals have closed; the demander's `confirm` records the receipt with the worker's envelope
  and the two proofs; `read` is what anyone sees at one block. The answer committed to comes from
  whatever the worker runs; the envelope says what that was, and the rehearsal's is a stand-in.
- **A worker on another machine (release 0.5.0, M6-1).** `demand --publish data` (or an HTTPS
  base) puts the task payload - the task document, the fixture's input, its commitment and
  membership proof, the published set's identity - in the tender's URI (`finchain-pouw.task-uri/1`,
  `specs/cell-adapter/1`); `inference task <tokenId>` reads it as a worker reads it and checks it
  against the task hash, the verifier's root and the specification; `confirm --envelope-url`
  takes the envelope from where the worker serves it, refusing any whose hash is not the one
  revealed. `pouw cell-check --account` is the read-only readiness check of a FOGA cell account
  as the worker: admission, operator, guard, the profile in force, the account's revision-3
  views, the two allow-list pairs, the balance. What a cell must compute and send is frozen in
  `specs/cell-adapter/1/README.md` with its vectors (L120 to L123).
- **The audit.** A receipt of the inference module is re-decided from the chain (P113) and the
  record of `pouw audit` carries the reading under `inference` for each such receipt: the
  verifier's configuration and outcome, the three timings, the commitment's evidence
  (`recomputed-from-the-reveal-transaction`, `reveal-through-a-contract`, `no-reveal-transaction`,
  `does-not-open-the-submission`), the unit expected from the confirming transaction's proofs
  against the version's roots beside the unit recorded. An audit run with the deployment's older
  manifest, which names no inference contract, reads the module from the chain and re-decides
  the same. `complete` requires every receipt of the module re-decided.

What the audit does not establish is unchanged: which program produced the answer, whether a
model ran, and anything about the answer beyond its equality with the reference.

## 14. The test matrix, as run

Run on 2026-11-29 on the in-process network (Node 22.23.5, Hardhat 2.29.2; the kernel compiled
by solc 0.8.24, ledger v2 by solc 0.8.39). With release 0.2.4, 178 tests pass and none fails:
the 83 of the kernel of 0.1.3, of which three were adapted to the client's new behaviour; the 48
that release 0.1.4 added; six that release 0.1.5 added; six that release 0.1.6 added, on the
compile boundary and the builds; eight that release 0.1.7 added, on the audit of ledger v2,
which are the rows L36 to L43; three that release 0.1.8 added on its corrections, the rows L44
to L46; one that release 0.1.9 added, the row L47; seven that release 0.1.10 added, beside more
cases in L46: one on v2's own copies of the audit function and the seed sources, four on the
deployment, the rows L48 to L50 and one on records that are never replaced, and two on the
probe, the row L51 and one on its meter; three that release 0.1.11 added on the client for a v2
deployment, the rows L52 to L54; and five that release 0.2.1 adds on its corrections, a second
test of L51 and the rows L55 to L58, beside more cases in L46, L49, L50, L51, L52 and L54; and
four that release 0.2.2 added, the rows L59 to L62; and four that release 0.2.3 added, the rows
L63 to L66, of which release 0.2.4 extends L66; and eleven that release 0.2.6 added, the rows L67
to L77 - four on a round, four on the components of the first increment that do not depend on the
model, three on the economic records; eight that release 0.2.7 added on the corrections of the
advisor's review of 0.2.6, the rows L78 to L85, beside the cases that review changed in L69, L72,
L74, L76 and L77; one that release 0.2.8 added on the corrections of the review of 0.2.7, the
row L86, beside the cases that review added to L78 to L82; and fourteen that release 0.2.9 adds,
the rows L87 to L96 on the first production profile's on-chain path (eleven tests, two of them
L90) and L97 to L99 on the ERC-8506 pin and mapping, beside L83 extended and one test on the
build boundary extended to the two new contracts: 212 pass and none fails. The
twelve of releases 0.1.5 and 0.1.6 and three of release 0.1.10 have no row below.
Every row below has at least one test that carries its id in its title; the last column names
the file. A row is "passed" when every test that carries its id passed. The limits of what a
pass covers follow the table. From release 0.1.6 on, every row is run on the builds of the v2
compiler - the builds a deployment would be made from - and no longer on those of solc 0.8.24.

The advisor ran the 131 tests of release 0.1.4 and the rehearsal again on its own, under
another version of Node, and found all 35 ids of that release in its output (`decisions.md`
15.2). That run is the advisor's evidence; it is not repeated here as this repository's. The
rows L36 to L86 came after it.

The ids L1 to L86 are this document's. `acceptance-matrix.md` has a row L1 of its own, the
linked chain of business evidence; where both could be meant, the document is named.

| Id | Case | Expected | Result |
| --- | --- | --- | --- |
| L1 | Permit used on another chain id, or against another ledger | refused: the digest differs, the signature does not verify | passed (`v2.permit`) |
| L2 | Permit of account X presented for account Y of the same owner | refused: the account is inside the signed message | passed (`v2.permit`) |
| L3 | The caller is not the permit's delegate; a caller tries to state another sender to the adapter | refused; no parameter exists for it | passed (`v2.permit`) |
| L4 | Operation outside the scope; a permit with an unknown scope bit | refused | passed (`v2.permit`) |
| L5 | Before `notBeforeEpoch`; after `notAfterEpoch` | refused | passed (`v2.permit`) |
| L6 | Nonce below the account's minimum after it was raised, directly and by statement | refused; the minimum cannot be lowered | passed (`v2.permit`) |
| L7 | Revoked by the account, by a `Revoke` statement, renounced by the delegate; then presented again | refused each time; a replayed statement changes nothing | passed (`v2.permit`) |
| L8 | Account X tries to revoke a permit of account Y; a key that is not the delegate renounces; a `Permit` signature offered as a `Revoke` | no effect on Y; refused; refused | passed (`v2.permit`) |
| L9 | Rotation, owner only: an account whose rule accepts its owner and nobody else | the former owner's permit is refused at the next use; the new owner's works | passed (`v2.guard`) |
| L10 | Rotation with the former owner left as a signing operator | the old permit still verifies; raising the nonce ends it and the old key can sign a new one that is accepted; with the signing right taken away in the account, that permit and every later one of the old key are refused; in the configuration with operator signing off the old permit ends at once | passed (`v2.guard`, two tests) |
| L11 | Signature by a key the account does not accept; a personal-message signature over the digest; the other form of a valid signature | refused | passed (`v2.permit`) |
| L12 | `isValidSignature` reverts, returns short data, never returns, returns a stray bit or a hundred thousand bytes | refused; the check is given 200,000 gas whatever the transaction brought | passed (`v2.permit`) |
| L13 | Guard says no; guard fails; no guard bound; `permit.guard` or its version differs from the binding | refused in each case; the guard is given 500,000 gas | passed (`v2.guard`, two tests) |
| L14 | Guard rebound from A to B and back to A; a binding replaced before its epoch; a pending binding | a permit signed for the first binding is refused under the later one; replaced numbers are never used; the binding in force stays until the epoch | passed (`v2.guard`) |
| L15 | Account suspended: `Revoke` and `RaiseNonce` statements relayed by a third party; the delegate renounces; a direct revocation through the account | the signed paths and the renouncing succeed; the direct call is refused by the account's gate and passes once the account's owner has allowed that call under a suspension; an operator's statement is refused while suspended | passed (`v2.guard`) |
| L16 | Account without code delegates with the zero guard and version zero; with anything else | accepted; refused | passed (`v2.permit`) |
| L17 | A delegate tries anything but the two functions; tries to sign a permit for the account | no function exists; the signature does not verify | passed (`v2.permit`) |
| L18 | G0 through a delegate | the receipt names the account as worker, the delegate as sender, the digest as authorization; the instance is the account's | passed (`v2.ledger`) |
| L19 | G0 twice for one instance, once direct and once delegated; two job indices of one participant | the second reverts `AlreadySubmitted`; two receipts | passed (`v2.ledger`) |
| L20 | Confirmation through a delegate of the tender's owner; `permit.account` is not the tender's owner | the receipt names the owner as demander; refused | passed (`v2.ledger`) |
| L21 | One operator, several addresses, in one pool, with `cOp <= c` | the allocations sum to no more than the operator cap | passed (`v2.allocation`) |
| L22 | `cOp` above `c`: one address against two of one operator with the same GMU | the two take more, within the operator cap | passed (`v2.allocation`) |
| L23 | Totals that do not divide; a pool, an operator or an address with zero GMU | every term rounds down, the remainder is allocated to nobody; zero, without a division by zero | passed (`v2.allocation`) |
| L24 | Operator declaration changed for a later epoch; `operatorAt` for an address without a receipt | the past allocation is unchanged; not recorded, which is not "undeclared" | passed (`v2.allocation`) |
| L25 | Worker without a declared operator; demander without one; several reasons at once | measured, reason 12 or 13, no subsidized GMU; the reason is the first in the order of section 7 | passed (`v2.ledger`, two tests) |
| L26 | A third party records a fact first; the owner then confirms; a fact recorded twice; a confirmation repeated | the receipt is recorded as if no fact existed; each repeat returns what exists | passed (`v2.ledger`) |
| L27 | Two sources with one content key, also under two profiles and in two epochs | the first measured receipt takes the key; each later one has reason 14 and `duplicateOf` | passed (`v2.ledger`) |
| L28 | The first rightful receipt of a key is measured and not subsidized | it takes the key all the same | passed (`v2.ledger`) |
| L29 | A delivery that is no task unit, a part of one, a wrong demander, a fact: then the rightful confirmation | none of them took the key; reason 15 has `duplicateOf` zero; the rightful one counts | passed (`v2.ledger`) |
| L30 | Confirmation in a later epoch than the delivery | counts in the epoch of confirmation; earlier epochs do not move | passed (`v2.ledger`) |
| L31 | Settle, hand on the right to judge, then confirm | recorded as the ledger reads it; the audit reports the difference | passed (`v2.ledger` for the ledger; `audit` for the audit) |
| L32 | A verifier hands the authority on inside its own verification | the audit records `evidence-insufficient` for that receipt and concludes nothing about a party | passed (`snapshot`) |
| L33 | Client: a response lost after sending; the process restarted | the client finds the receipt by its contribution id and does not send again | passed (`snapshot`) |
| L34 | Audit at a finalized block without any participant key; an endpoint without state at that block | recomputes and agrees, every read at that block; fails with a stated reason and does not read another block | passed (`snapshot`, two tests) |
| L35 | The hashes of one record computed twice, by a second implementation and by a second program from the stated serialization | equal; the field itself is not part of what is hashed | passed (`snapshot`, two tests) |
| L36 | Client: one epoch with every kind of v2 receipt the client can read again - G0 direct and through a delegate, by a key and by a contract account behind a guard; G0 through a delegate that is a contract; G1 confirmed by the owner and through a delegate, with one receipt for every reason of the order but the two of task units | every status re-decided and equal to the ledger's; digest, totals, subject, operator shares, allocations, attribution and close record agree | passed (`v2.audit`) |
| L37 | Client: the next epoch, after an operator was declared, a worker moved to another operator, an address admitted and a guard replaced, each for that epoch | audited from the first epoch's subject and under the changed policy; the first epoch's audit at the same block is not moved | passed (`v2.audit`) |
| L38 | Client: the permit behind a delegated receipt - in the delegate's own transaction; not there, because the delegate is a contract, and given to the audit as a signed record, as a bare message, with a signature that is not the account's or not in the accepted form, made for another ledger, malformed; given to nobody | read from the transaction and held, a key's signature verified and a contract account not asked again; a given permit matched by its digest and held; with neither the digest alone is reported; a nonce raised or a revocation made after a receipt does not reach back; foreign and malformed records are listed and unused; a transaction through another contract is not read for a permit whatever its input looks like | passed (`v2.audit`) |
| L39 | Client: a log or a ledger that is not what the rules produce - a sender or an origin that is not the transaction's, a digest that is not the transaction's permit's, a sender that is not the permit's delegate or not the participant, a permit out of scope, out of its epochs, ended or under the minimum before its receipt, another guard binding, a guard with other code, another operator, stored attribution, operator totals, shares or a fact count that differ | each is found and named | passed (`v2.audit`) |
| L40 | Client: the v2 audit at a pinned block while the chain goes on | every view and every code read at that block, every log query at or before it, the hash asked for again; an epoch not ended at that block is refused | passed (`v2.audit`) |
| L41 | Client: the record of a v2 audit | canonical form; two hashes that a second program recomputes; the result hash shared by two runs at one block with the same permits, and not otherwise; nothing of an endpoint's address beyond its host | passed (`v2.audit`) |
| L42 | Client: receipts of a G0 function the client does not carry | listed as undecided and not as differences; the verdict taken as recorded, the rest re-decided - what the worker's cap leaves, a worker at the cap, a rejected output that measures nothing | passed (`v2.audit`) |
| L43 | Client: receipts of a module the client cannot read, under profiles that count task units and one that does not; a key met again in a later epoch | listed as undecided; the two unit rules, the taking of each key and the ledger's store of it are held all the same | passed (`v2.audit`) |
| L44 | Client: the logs read from the deployment's first block, from starts named apart, from no start; from the ledger's block alone, which is after the policy's; from a block after a later parameter change; from inside an epoch, and after it; a profile version shown without the one before, a version re-registered for another epoch, a retirement of a version that is not the last | the first three audit; each of the others is refused with `HistoryIncomplete`, naming the log and the block, instead of auditing a shorter history or reporting the gap as a difference | passed (`v2.audit`) |
| L45 | Client: the entry's own call shown with an input that does not match its receipt - a permit of an unknown scope, another output, profile, epoch or job index, the direct entry for a delegated receipt and the reverse, another function, an input that decodes as nothing, another permit under the first one's signature, a confirmation of another tender or submission, the call sent to the wrong contract; and a relay's transaction with any input | each mismatch is a finding that names what differs; an invalid permit in the entry's call is a finding and no given permit stands in for it; the relay's input is not read and a given permit still serves it | passed (`v2.audit`) |
| L46 | Client: signing records whose own domain names another chain or ledger, with and without the digest of this one; a type, a domain type or a primary type that is not the frozen one; another kind or schema; a stated digest that is not the record's own; types without Permit, a message without the guard fields or with a field Permit does not have, a scope written by name, a nonce that is not whole, a scope too wide, a delegate that is no address, a domain with a `salt`, no types at all; the same permit as plain typed data, as a bare message in the shorthand, and in another lawful spelling of its values; a full record without a primary type or a domain type, a field with a third member, a signing record without its typed data, a record with `kind` and a bare message, a record or bare fields beside a domain of another chain; the members of a field in another order; a full record whose typed data is null, false, zero or empty beside a bare message, a type with an empty slot | a self-contradicting record is unusable, a consistent record for another domain is foreign; a full record is read as it is, never as a bare message, and each structural fault makes it unusable with the fault named; neither is read in this domain; the plain, bare and respelled forms are read; a good record beside a foreign one is unaffected | passed (`v2.audit`) |
| L47 | Client: the three lawful histories of a replaced profile version - version 1 corrected before the genesis; version 2 for epoch 1 registered twice during epoch 0; a future version registered, retired and registered again - and a future version retired and not replaced | each audits, with the values the policy holds for the epoch: the corrected version 1; version 1 for epoch 0 and the second registration for epoch 1; the re-registration with its retirement cleared; and no profile for the epoch of the retired version | passed (`v2.audit`) |
| L48 | Deployment: v2 from the builds of `build/v2` by its configuration - the five contracts and the cell guard, two profiles, two parameter versions, admissions, operators, a guard bound to a stand-in cell, funds - superseding a kernel deployment on the same chain; then worked and audited from its manifest alone | read back as configured; the manifest names every contract with its code, the log starts, the guard with its binding and code hash, and the superseded deployment by name, ledger and manifest hash; the planned transactions and gas hold; the check from outside passes before and after the start; a key's own work and a cell's work through its delegate and the cell guard are accepted; the audit of the epoch, from the manifest's log starts, agrees and is complete | passed (`v2.deploy`) |
| L49 | Deployment: a manifest that is not what is on chain - another schema or code hash; the kernel's `AuditV1` behind the role of v2's; a role filled by another role's build, a role not known, a role left out; log starts that do not fit the contracts; a guard binding or guard code that is not the policy's, a guard named as another contract, a binding for an account that has none, a rebinding after the deployment; a superseded deployment on another chain, without code, the ledger itself, without its manifest hash; another clock; an ERC-8414 contract with other code or none recorded; a deployment transaction that does not exist or created another contract, a block that is not the transaction's, log starts after their contracts or past the block of the check, earlier starts, two blocks of the tender contract that disagree, a binding the policy made and the manifest leaves out | each found by name, and nothing else | passed (`v2.deploy`) |
| L50 | Deployment: plans that cannot run as written - schema, chain, lead time, epoch length; parameter versions and their basis points; profiles missing, twice, unknown, not from epoch 0; seed source; the ERC-8414 contract and its deploy block; a party twice or with an operator out of range; a guard for an account without code, a guard that is neither the cell guard nor a contract; funds; a superseded deployment on another chain, of the same name, without a ledger, without its hash; a later parameter version out of range, a boolean given as a string, an amount that is no decimal, a field a parameter version or a profile does not have, the built-in profiles in another pool, with another job count, of another role or counting task units, a party's admission or funds of another type | refused before anything is sent; a cell that the guard would refuse now is planned, and the plan says so | passed (`v2.deploy`) |
| L51 | Probe: contract accounts read at one block - a cell stand-in the guard allows, one whose verdict is not satisfied, one whose registry fails, one whose anchor is stale, a key without code; the meter against a transaction; a call starved of gas; code where the probe would place its meter or the guard; an account whose `aid()` fails; a call that uses nearly all of its bound and answers, one given less than it needs; a block replaced after it was taken | what the guard would answer, from the views and from the guard itself, in agreement; the gas of the guard and of the signature check against their bounds; nothing sent; the meter reads the transaction's execution plus the access of the callee; no code is placed over code | passed (`v2.probe`) |
| L52 | Client: a cell's audit job through its delegate under the cell's permit, signed by `scripts/sign-permit.js` with the owner's key; a bare message, a record for another ledger, an unsigned record, an edited record; a key that is not the delegate; a permit without the operation; the cell's gate not satisfied; a revoked permit; the job again; a key for itself; the next epoch; a receipt of a module the client does not read | each refusal before anything is sent, with the reason, the ledger's own where it is the ledger's; the cell the worker of record, the delegate the sender and the origin, the permit's digest the authorization; the run record labelled, its hashes recomputed, nothing of the endpoint beyond its host; found again and not sent; the direct entry labelled so; the next epoch audited in full and submitted; an audit that agrees and is not complete submits nothing | passed (`v2.client`) |
| L53 | Client: a tender confirmed through the owner's delegate under the owner's permit; a tender of another owner, a permit without the operation, a key that is not the delegate, a submission not settled; the confirmation again; the owner for itself; the epoch audited | each refusal before anything is sent; the owner the counterparty, the delivering key the worker, the delegate the sender; found again and not sent; the direct entry labelled so; the permit read from the delegate's own transaction by the audit | passed (`v2.client`) |
| L54 | Client: the command line on a v2 manifest and on a kernel's - `--account` on v2, `--permit` on the kernel, a manifest of neither schema, an `--out` that exists; the exit status of the audit | each refused before an endpoint is asked anything, the file left as it was; 0, 5 and 2 for ok, agrees-not-complete and differs | passed (`v2.client`) |
| L55 | Deployment: a funding transfer that is taken and mined and whose answer is lost; the order in which each transaction is written down; a manifest's name taken by a link to nothing | the transfer in the partial record as unknown, with its hash, sender and nonce, and every other transaction confirmed; each written down when it was taken and again with its outcome; the name refused before a key or an endpoint is used, with nothing sent | passed (`v2.deploy`) |
| L56 | Client: what the audit job checks before it sends - a paused policy, a retired g0.ref profile, g0.ref in pool G1, g0.ref naming another function, an AuditV1 of another ledger, a module that is not the deployment's AuditV1; a run that stops after opening the epoch; the epoch open already; the receipt held to the computed fields | each refused with nothing sent and the epoch not opened; the stopped run says it sent the opening and carries it; only the entry sent when the epoch is open; the contribution id the receipt's own, and a field that differs named | passed (`v2.client`) |
| L57 | Client: the record of a receipt found before the run, given a revoked permit it never used; a receipt recorded under another permit than the one given; a record whose signer field is not the key that signed, or not an address; full records whose typed data is null, false, zero or empty, at the reader of a permit to send | the route, sender, permit and origin of the receipt itself, its transaction read back from the ledger's log, the given permit apart and nothing sent; the other permit by its digest only; refused; refused | passed (`v2.client`) |
| L58 | Client, at the command line: an `--out` in a directory that does not exist; a run refused before it sends, with `--out`; a run that sends, with `--out`; the journal of a run that stops | refused before anything is read or sent; no file left; each transaction on the standard error when taken and with its outcome, and the record with both transactions and their nonces in the file; the journal kept, and an empty place removed | passed (`v2.client`) |
| L59 | Deployment at the command line: a journal whose second write fails with ENOSPC after the first transaction was taken | nothing more sent; the transaction on the standard error with its hash, sender and nonce, before and after the failure, with the advice to look it up; the journal keeps its first line and is not written to again; the stopped run's record in a file of its own; no manifest | passed (`v2.deploy`) |
| L60 | The tenders' log start: both fields moved after the ERC-8414 contract's creation block; its own block and earlier ones; an endpoint that does not serve the earlier state, with and without the creation transaction; the plan given a later start, a malformed transaction hash, an unknown field | found; accepted; not verified, and verified by the transaction; refused before anything is sent; the manifest records the transaction and the record what was found | passed (`v2.deploy`) |
| L61 | The route of a direct entry: a cell's own audit job entered through its execute, found by a delegate; a wallet's own; an origin that cannot be read | `direct-by-account` with the owner as origin and the cell as sender, nothing sent; `direct-by-key`; `direct-route-unknown` | passed (`v2.client`) |
| L62 | The operation package of round R2b, rehearsed: its configuration deployed with stand-ins, the permits signed by `scripts/sign-permit.js` and checked read-only before and after the genesis, two epochs worked through the delegates, both audited | 17 transactions and the read-back as configured; before the genesis NotStarted and no epoch; the valid permits accepted and the others refused; the figures of `r2b-operation.md` 7 | passed (`v2.r2b`) |
| L63 | The permit check through ethers' own JSON-RPC provider: what goes on the wire; an endpoint that gives no estimate at a named block | `eth_estimateGas` with the block's number as its second parameter, every call at that block, the hash asked for last; the check accepted, the estimate null and why | passed (`v2.client`) |
| L64 | The permit check: the endpoint failing the ledger's check, the account's code, the guard's reading or the epoch; a refusal; the policy answering the epoch with another error; NotStarted | StateUnavailable, and nothing reported, in each of the four; the refusal recorded; the check stopped; the epoch absent and the block before the genesis | passed (`v2.client`) |
| L65 | The permit check: the block replaced during each read in turn - the ledger's check, the code, the guard, the epoch, the estimate | SnapshotMoved each time, the last read included | passed (`v2.client`) |
| L66 | Work and a confirmation meant for another epoch; the endpoint reading and the funds check, without and with a data fee; `sign-permit.js address` | refused with nothing sent, and done in the epoch meant; coverage not established without the data fee, covered at the margin and not one wei below, what is sent counted besides; the key's address alone, other options refused | passed (`v2.client`) |
| L67 | A round file: its form, the one form of its parameter values and their hash, a draft's members listed, bound to one manifest by SHA-256, chain, ledger and tender contract; the committed file of round R3 against the committed manifest of round R2b; `--round` refused with another manifest and with a kernel manifest | read, bound or refused as stated, before anything is read from a chain | passed (`v2.round`) |
| L68 | The check of a round at one block: epochs `planned`, `in-force` and `passed`; the parties' admissions and operators as the policy's log registered them for each epoch; a declaration scheduled by the steward changing the plan and nothing in force; a parameter version registered for a later epoch told apart by its number and by its values; an epoch that ended, a draft, a steward that is not the round's, recording paused | each reported as stated, the block's hash asked for again, the record sealed | passed (`v2.round`) |
| L69 | A tender from either side: mint, fund, submit and accept, each sending nothing that is done; a stranger's pending submission holding the one slot; only the acceptance authority accepting; the bounty paid to the fulfiller, or credited where its address does not take it and withdrawn later; the tender phase of the check before and after the bridge; the journal of each transaction | as stated; accepted and paid recorded apart | passed (`v2.round`) |
| L70 | The records of a run under a round: the round's environment and labels, the round named by its SHA-256, the reading that the labels describe the configuration's source; the receipts, allocations and relations the same with and without the round | as stated | passed (`v2.round`) |
| L71 | The task identities of `g1.inference`: the task description and the content key from the content alone - white space and NFC no new task, one character or another instruction a new one; the work id; the development fixture set with each fixture's commitment and leaf and the set's one root; a retired key; the same task twice in a set refused; an acceptance set with commitments only | as stated | passed (`inference`) |
| L72 | The evaluator: every development reference accepted under C1, C2 and C3; the same answer in another spelling the same canonical result; each published reason for a rejection - not JSON, not one object, a missing field, a wrong type, an extra field, a value outside the enumeration, repeated items, over the limit, an ungrounded span, a date that is not one, a grounded value that is not the reference's; C3 pending without a reference; a refusal and a late delivery rejected before any check | one reason, no partial acceptance | passed (`inference`) |
| L73 | Measurement: the units of rule version 1 on the published example, the limits and the one division; a counter named in every count; the stand-in labelled wherever its count goes; a reported count with its origin | as stated | passed (`inference`) |
| L74 | The envelope and the recount: every hash the envelope states re-derived from what it carries, each tampering found - a count taken out, a rule renamed - no credential; the rule bound by its content hash and the input by its serialization's name and hash; the recount from the content - every dimension decided and holding, the counts again, the units, qualified; the key counted before a duplicate, not qualified; a retired fixture; not a member; content that differs; the counter or the document not at hand - not decided, the qualification withheld and the reason named; a reference the set did not commit to | as stated | passed (`inference`) |
| L75 | Amounts: exact decimal sums carrying the weakest source; a missing term a missing sum; currencies never added; ratios as decimals, `undefined` on a zero divisor, missing on a missing term | as stated | passed (`economics`) |
| L76 | The work record: built and validated against the published schema, every keyword of it enforced - the schema's constant, an amount's pattern and source, a party that is not one; related-party from the declared operators as the ledger would say; the full cost with the attempts' costs; what is refused - a payment state, a cost kind, a work type or an outcome that is not published, a credential, a test network's payment not flagged, an amount from a number past 2^53; credit apart from money received; a missing cost missing | as stated | passed (`economics`) |
| L77 | Consolidation and the operating report: by work type and by entity, internal transfers offset, related and independent demand apart with the payer's operator named, the entity's procurement a cost apart and never one of its deliveries, one payment counted once; the fixed outputs over the entity's own deliveries; the unit cost `undefined` with no qualified delivery and missing with a missing cost, listed as missing | as stated | passed (`economics`) |
| L78 | The constraints of a round on a step that sends (V026-01, V027-01): the real client as a subprocess under a round - a key that is not the round's worker refused at S2 with nothing sent, the chain's epoch outside the round refused at S3, `--epoch` outside the round refused before anything is read; the round's worker in its epoch sends, and the record carries the round's name and SHA-256, its labels and the constraints checked; the same version number with other values told by the hash; a round file not filled in named and nothing sent; a constraint not decided refusing as one that fails - the chain's epoch not read (the real client against an endpoint that serves everything but `currentEpoch`: exit 1, the nonce unchanged), a fact not given, a parameter read the endpoint did not serve, a submission's fulfiller not read - every constraint marked required; the worker under another operator refused at S5b; the tender steps held to the party, the contract, the tender the round fixes - none before the mint, the one after - and the submission to the worker | zero transactions in every refused case; the control sends | passed (`v2.round`) |
| L79 | The review phase (V026-02, V027-02, V027-03): after the round's epochs ended and were sealed, `review` holds - every epoch passed, the states during them, the tender from the round file accepted, paid and bridged, a rejected stranger's submission history, the escrow and the pause reported and deciding nothing; `ready` at the same block fails on R3b; a round whose last epoch has not ended does not hold; a tender not bridged fails T8; an empty tender - no submission of the worker - fails T7 and T8; a pending submission fails T7; `--token-id` naming another tender than the one the round fixes refused, the fixed one accepted; a review with no tender named fails T0; the tender phase still needs one | as stated | passed (`v2.round`) |
| L80 | Going on from a tender step (V026-03, V027-04): a mint under a label the key minted under refused with the first named, `--new` minting another; `--resume` recovering a mint from the record and from the journal of the run that sent it, a hash the endpoint does not know said by its nonce (used since, still unused), a record with no transaction of the step; the transaction shown to be the step - a transfer of a tender put in a record as a mint refused by its call (`transferFrom`, not `mintTask`), a transaction sent by another key than the record names refused, a deposit by another key its own and not this key's, a record naming another tender than the transaction's refused, the call recorded; a deposit found by this key's event, a complete tender not deposited into again, `--add` the explicit deposit; the submission and the acceptance recovered; a rejected stranger holding nothing (T6); the worker's rejected result - the same refused, a new one a new attempt counted, the same again with `--again` | nothing sent on any recovery | passed (`v2.round`) |
| L81 | Payment attribution (V026-04): one fulfiller, two completions - the first credited, the second paid, each from the events of its own accepting transaction, the address's aggregate credit reported and deciding nothing; read back at a block the same; the credit withdrawn - the first withdrawn, the second still paid; two credits withdrawn at once both withdrawn; an acceptance whose event is outside the log range `evidence-insufficient` | as stated | passed (`v2.round`) |
| L82 | The recount's dimensions (V026-05, V027-05 to 07): each decided on its own; no fixture set - membership not decided, withheld; no history - counting not decided; counts taken out and the envelope resealed - inconsistent, metering not decided, no units; another rule, evaluator and limits claimed - a binding mismatch, no units; the same rule name and version with another weight told by the content hash, no 829 units; a text handed to the recount never counted, the committed serialization rebuilt; another document with the serialization, the counts and the envelope's hash made consistent with it - the task differs and decides, no 744 units; the task description alone changed - differs, no units; a serialization the profile does not allow with a text, a hash and counts consistent with each other - not an input of the profile, no 2049 units, the envelope not built with it; `localQualification` apart from `chainReceiptStatus` - not read and said so, what the audit read carried, a rejection on chain not entering the local qualification; a reference not revealed pending, withheld | nothing not decided becomes a yes | passed (`inference`) |
| L83 | The strict reader and the validator (V026-06): a member twice, a number no double holds and a lone surrogate not JSON under C1, nothing thrown; an inherited name the object's own member and not a field of the schema; `0` and `1e-13` two values under C3; the reader's faults each at its offset; the result canonicalizer refusing an empty slot, a non-finite number, a lone surrogate, a value that is not a plain object; `const`, `anyOf`, `pattern`, `minimum` enforced, a keyword outside the subset refusing the schema, the published schemas compiling, an empty slot found against a schema | as stated | passed (`inference`) |
| L84 | The economics of a figure (V026-07): a test payment listed and never revenue, its costs real; an attempt without a cost and a cost in another currency - attempt or listed - making the full cost missing with the coverage named; funding not stated making the dependence missing, GMU and units not read missing; an unpaid bounty a commitment and not a cost, a paid one a cost with the record's source; a demander whose operator is not known unattributed; a payer that is the entity's own address an internal transfer; the payer not known unattributed; independent revenue by the payer's operator | as stated | passed (`economics`) |
| L85 | One count, one entity (V026-08): the same record twice one record; two versions of one request a conflict listed and counted nowhere; the entity's operator as text normalized, text that is not a number refused; a chain inside the entity offset on both sides - the receipt and the purchase that paid it - the outside cost alone remaining; a purchase naming no internal payment a cost; a bought delivery not one of the entity's, the delivery denominator its own; the marginal contribution unavailable and the profit under one name | as stated | passed (`economics`) |
| L86 | The economic figures after the review of 0.2.7 (V027): a failed attempt whose cost was not recorded making the retry cost missing with the known part named, not 0; a cost in another currency making its kind missing with the known part and the currency named, the other kinds whole; one economic flow across two records - a cost line naming the entity's own procurement record - counted once at the procurement, cost 40 and profit 60, two flows naming no common reference staying two; a test payment the entity made listed under its procurement and no cost; a bounty credited and not received credit owed, a cost and an obligation, cash and credit told apart on both sides; the payer judged before the demand - worker and demander the entity's and the payer outside is related demand with outside money, the payer not known unattributed, payer and recipient inside internal, an outside payer not making a related demand independent, no internal offset without the payment inside | as stated | passed (`economics`) |
| L87 | The membership proofs of the client against the verifier's Merkle check: sets of one to five leaves, every leaf proven, a wrong sibling or position refused; the verifier declares the ERC-8414 verifier interface | agree exactly | passed (`v2.inference`) |
| L88 | A tender of the profile configured once, by its owner, with the verifier as authority, before any delivery, with deadlines its terms can carry (judgment window, settleBy) and a root that is not zero | each other case refused with its error; the second configuration refused | passed (`v2.inference`) |
| L89 | A delivery committed before the deadline as the ERC-8414 submission, revealed after it with the membership proof and the envelope's hash, settled by the reference revealed after the reveals; the demander's confirmation | settled by the verifier; a receipt with a whole unit, the content key, eligible | passed (`v2.inference`) |
| L90 | A commitment made after the deadline; a copied commitment opened under another account; a wrong salt or answer; an empty envelope; a key outside the tender's set with a proof of the right shape; a reveal once the window is closed | each refused with its error, nothing settled | passed (`v2.inference`) |
| L91 | An answer that differs from the reference; a delivery never revealed | the first does not settle and is refused on the record with the reference revealed (mismatch); the second refused as unrevealed after the window; both rejected on the tender | passed (`v2.inference`) |
| L92 | A tender accepted by its owner's judgment; a confirmation with an envelope hash the worker did not state; a confirmation by a key that is not the owner's; a work fact | no receipt by the module for the first three, each with its error; the fact recorded by anyone | passed (`v2.inference`) |
| L93 | A later delivery of a content key already taken | recorded as duplicate-contribution with the receipt that took it, nothing earned | passed (`v2.inference`) |
| L94 | A key outside the profile version's set; a demander the version does not name | not-a-task-unit, the unit state not-a-member or wrong-issuer, the key not taken | passed (`v2.inference`) |
| L95 | A confirmation by the demander's delegate under its permit; a delegate the permit does not name; a permit of another account | the same receipt with the permit's digest in its entry; the other two refused | passed (`v2.inference`) |
| L96 | The audit of the epoch of these receipts, from the chain alone | ok, agrees, complete; each inference receipt derived from its source, the path re-decided, the commitment recomputed from the reveal transaction, the unit expected equal to the unit stated, the settlement verified, the delegated entry's permit in the transaction | passed (`v2.inference`) |
| L97 | The ERC-8506 pin: the four copies against the pinned hashes, SHA256SUMS and the NOTICE; each compiled with every keyword enforced | hold; a Unit of inference usage without its modality refused by the schema's own condition | passed (`erc8506`) |
| L98 | The two Units and the Grade of the profile for the stand-in | conformant, identified by the canonical hash, the committed file byte for byte what the script writes; the manual path's Grade differing only in how quality is shown | passed (`erc8506`) |
| L99 | What the schemas refuse, and the formats taken from the Source and the Receipt | a Unit without its counter, a precision that is no decimal, a Grade without a policy, a requirement without its scope each refused; the Source's vocabulary the pinned words; the Receipt's claim and evidence conformant as members, and a Receipt made of them alone refused for want of request, acceptance and effect | passed (`erc8506`) |
| L100 | An acceptance set made for a public round by `make-acceptance-set.js` | four fixtures whose references pass C1 to C3 against their own documents, four distinct salts, the file outside the checkout with mode 0600; a second write over it and a write inside the checkout refused | passed (`erc8506`) |
| L101 | A model behind the worker through `provider.js` | the request is the published input; usage as each provider reports it; the cost at a stated price or none; a key in a configuration, a missing key and an HTTP error each refused with the reason | passed (`inference`) |
| L102 | The worker's task document at the commit, release 0.3.4 | the demander's record (or the document alone) taken, its request id the demand's; another tender's document, a changed request id, another fixture's content key, a document without a request id and one of another schema each refused | passed (`v2.inference`) |
| L103 | The ERC-8414 build, release 0.3.8 | the committed build and its record what the pinned copies compile to with the standard's own settings, byte for byte; its runtime code hash that of the covenant World's contract on Finchain Sepolia as the R2b manifest records it; deployed on the test network with another name and symbol, the code on chain the build's; read by `deploy-task-token.js` only as its record vouches | passed (`erc8414.build`) |
| L104 | An envelope off a test network, release 0.3.8 | on chain 8454 the statement that the bounty is the owner's internal transfer, the envelope checking clean; on a test network no such statement; the statement removed from a mainnet envelope found missing by the check | passed (`inference`) |
| L105 | The steward's part of round R3, release 0.4.3 (`scripts/r3-steward.js`) | the round's demander and worker admitted and declared under the round file's operators from the round's first epoch, each funded once to its stated balance; each transaction journaled once and listed with its hash; a second run sends nothing, a party that spent its funding not funded again; the round check's ready phase holding for every epoch of the round afterwards | passed (`r3-steward`) |
| L106 | What the steward of round R3 refuses before sending, release 0.4.3 | a round file without the parties' addresses or the epochs; a first epoch that an admission sent now cannot reach; the next epoch as the first with under ten minutes of the current one left; a key that is not the policy's steward - each with nothing sent | passed (`r3-steward`) |
| L107 | ECO-3, RPC under an infrastructure order, profile version 2, release 0.4.7 (`client/lib/infra/acceptance.js`) | availability, checkable samples, correctness against the purchaser's reference block hashes and the p95 latency judged from the attestations every prober of the order signed; a provider's own record under the probers' names and a node with no record earn nothing; one operator accepted takes at most the cap per operator and the rest of the budget is kept | passed (`infra`) |
| L108 | ECO-3, state verification at fixed blocks, release 0.4.7 | a verifier paid per required block checked correctly - its committed root equal to the reference revealed after commitBy and its verdict the true one about the claim, "disagree" on a claim planted wrong included; an echo of the claims not paid for the planted one | passed (`infra`) |
| L109 | ECO-3, a standby, release 0.4.7 | paid for readiness at the probers' attested checkpoints and a drill within the recovery bound, though it never took over; a takeover the probers saw without an authorization is a violation and pays nothing; a takeover under an authorizer's signed authorization does not disqualify | passed (`infra`) |
| L110 | ECO-3, consolidation and eligibility, release 0.4.7 | five addresses of one operator on one failure domain count once; another operator on the same failure domain is not counted again; the purchaser's own operator under public procurement and an address the order did not admit are not eligible; twenty more providers leave the budget as it was, the rounding remainder kept | passed (`infra`) |
| L111 | ECO-3, an audit and the order's validity, release 0.4.7 | an audit accepted when its committed figures agree with the revealed reference, refused when they do not or were received after commitBy; an order or evidence that fails its published schema, or an order judged without its reveal, refused before anything is judged | passed (`infra`) |
| L112 | ECO-3, the advisor's counterexample 1, release 0.4.7 | observations with a prober's name written by the provider refused by the schema; a record signed by the provider's own key under a prober's name, a record without the prober that saw the failures, a signed record altered, another provider's record and a record of another order each make the probers' record incomplete, nothing accepted; the honest complete record accepted | passed (`infra`) |
| L113 | ECO-3, the advisor's counterexample 2, release 0.4.7 | an audit copying what the order publishes - a commitment, not the figures - not paid; figures taken from the reveal and committed after commitBy refused; another provider's commitment signed again does not open for the new signer; a receipt by a key not the purchaser's refused; a reveal before commitBy, by another key or with a value that does not open the order's commitment refused | passed (`infra`) |
| L114 | ECO-3, the advisor's statistical gap, release 0.4.7 | RPC with one checkable answer of a hundred, and with 30 of 100 under a share of a half, refused for too few checkable samples; 60 of 100 accepted; an answer at a height the reference does not hold no failure of availability, a failed probe one | passed (`infra`) |
| L115 | ECO-3, the advisor's counterexample 3, release 0.4.7 | an operator spread to a second failure domain keeps its 500 of 1,000 (666.67 under version 1); a provider declaring its own operator and failure domain refused by the schema; counted on instances, two verified instances of one operator count twice, a third beyond the order's limit not, instances not verified count as one, two operators on one verified failure domain once; an order admitting one address twice refused | passed (`infra`) |
| L116 | ECO-3, the advisor's counterexample 4, release 0.4.7 | an authorization given as a string refused by the schema, on the evidence and on an observation; one signed by the standby itself, expired, for another target or action, for another provider or by an authorizer the order does not name is no authorization and the takeover a violation; the valid one accepted | passed (`infra`) |
| L117 | ECO-3, the advisor's counting case of 2026-12-11 and the cases found while correcting it, release 0.4.8 | counted on instances, an operator's second instance in the same failure domain adds no unit when the order wants one provider per failure domain (666.666666 under 0.4.7), and counts when the purchaser asks for no independent domains; an operator counted in a domain of its own that places an address, or an instance under a limit of one, in another operator's only domain takes nothing from it (the whole budget under 0.4.7); two operators with one domain between them, one counted; one provider's evidence twice refused | passed (`infra`) |
| L118 | ECO-3, the advisor's latency case of 2026-12-11, release 0.4.8 | an answered probe without a latency counts as slower than the bound: one timed probe of a hundred refused (accepted under 0.4.7), 96 of 100 timed accepted, 94 of 100 refused; untimed probes no failure of availability or correctness | passed (`infra`) |
| L119 | Round R3 with two workers, release 0.4.8 (`scripts/r3-steward.js`, `docs/r3-operation.md` 4.1) | a second worker under a round file of its own, with the first's demander, epochs and operators: the steward run under it with its own state admits, declares and funds the second worker only, the demander as the round needs it with its balance untouched; the ready check holds for each file, both workers under operator 2 and the demander under operator 1; the committed second file reads, binds the R2b manifest and lists the same values to fill in as the first | passed (`r3-steward`, `v2.round`) |
| L120 | The cell adapter specification, release 0.5.0 (`specs/cell-adapter/1`, `scripts/cell-adapter-vectors.js`) | the committed vectors are what the generator writes from the client's code; the vectors' payload validates against `task-uri.schema.json` and two faults in it are two violations; the commitment, the leaf and its proof, the task hash and the envelope hash recompute from the inputs; the two selectors are the account's pairs; every entry of the six ABI fragments is an entry of the client's own ABI, unchanged | passed (`cell-adapter`) |
| L121 | The task payload in a tender's URI, release 0.5.0 (`client/lib/inference/task-uri.js`, `demand --publish`, `inference task`) | a tender demanded with `--publish data` carries the payload in its URI, and read back as a worker elsewhere reads it the payload has no finding, names the verifier as authority and validates against the schema; a changed document, a changed sibling, a changed position, a changed request id and a changed set root are each a finding naming the part; a non-canonical base64 is refused; a label carries nothing; a payload over the cap is not stored; a served payload is fetched from HTTPS only, a missing one is one finding, another tender's served under this URI is found by the task hash; `--publish` with `--task-uri`, and an HTTPS base without its slash, are refused | passed (`cell-adapter`) |
| L122 | A cell account as the worker, release 0.5.0, the one-key rule 0.5.1 (`pouw cell-check`, `MockFogaCellAccount`) | the readiness check lists admission, operator, guard and the two allow-list pairs as findings until each is set, and the policy's changes as findings until the next epoch; then READY with the operator of record, the guard and the profile's module; an expired operator, another revision, an unfunded account and an address without code each the finding named; a one-key account (owner and operator the same key) with an expired validity and no pair allowed has the policy's three findings and no other, says so in its text, and is READY once the policy has it; through the account's `execute` a stranger's key is refused, the operator's key is refused on a pair not allowed, and the commitment the operator sends under the specification's encoding names the account as fulfiller, is refused by the verifier before the commit deadline and opens after it with the envelope's hash; the same encoding under the operator's own address is another commitment; after the reveal deadline anyone with the reference settles it and the bounty is paid to the account, nothing left as credit | passed (`cell-adapter`) |
| L123 | A served envelope, release 0.5.0 (`envelope.fetchEnvelope`, `confirm --envelope-url`) | the vectors' envelope fetched from its HTTPS URL has its hash and no finding; a document of another schema, a document that is not JSON, a missing document, an HTTP URL and a document over the size limit are each refused with the reason; an envelope whose stated hash is not its own is found by the check; the hash the verifier revealed for L122's delivery is not the vectors' envelope's, which `confirm --envelope-url` refuses | passed (`cell-adapter`) |
| L124 | The steward's admission of a cell account, release 0.5.1 (`scripts/cell-admit.js`) | at the command line against the test network: a key offered as the account is refused (no code); `plan` lists the admission, the declaration under operator 1 and the guard binding; `send` without `--yes` sends nothing; with it the three transactions are sent by the steward key from a key file, the record written once names each with its hash and holds no key, and the read-back has the account admitted, under operator 1 and bound to the guard for the next epoch; `send` again sends nothing and writes no second record; the readiness check finds the policy's part open until the next epoch and nothing after it | passed (`cell-adapter`) |

What a pass covers, and what it does not:

- **The accounts are generic fixtures.** L9 to L15 run against two contract accounts written
  for the tests - one that accepts its owner only, one with an operator slot whose signing can
  be enabled and a suspension - and against guards a test can set. They are no product's
  account. The published FOGA account was checked apart, with its released bytecode on a local
  network (30 records: 29 checks and one gas figure); those are review records kept outside
  this repository, they are not these tests, and neither stands in for the other. No transfer
  of ownership was made on a deployed cell.
- **The cell guard runs against a mock** of the account's views (two tests, without a row of
  their own, and L48 and L51). Against the two deployed cells its answer and its gas were
  measured by the probe on Finchain Sepolia (11.7): that is a record, not a test.
- **L27 to L29 test the ledger's rules for task units**, given what a module states. The module
  that shows membership and the issuer is part of the first production profile and is not
  built.
- **L31, the audit's part, and L32 to L35 run against the kernel of 0.1.3**, with the client of
  0.1.4. The audit of a v2 deployment has rows of its own, L36 to L43.
- **L36 to L47 run the audit of ledger v2 as a library, on the in-process network.** The
  contract account is the generic fixture of L9 and its guard one a test can set; the delegate
  that is a contract is a second such account; the module the client cannot read is the
  fixture's test module, and the function it does not carry the fixture's echo function. The
  cases of L39 and L45 are made by showing the audit a log, an answer or a transaction other
  than the chain's, because the ledger as built does not produce them; the records of L46 are
  made by editing the signing script's record. From release 0.1.11 `pouw audit` runs it on a v2
  manifest (13.2).
- **L48 to L86 run on the in-process network**, the cell being the stand-in of
  `contracts/v2/testing`. The rehearsal (`npm run local-run`) makes a v2 deployment with the
  command itself, against a development node behind an endpoint, superseding the rehearsal's
  first deployment, checks it from the outside at the finalized block, and works it with the
  client's commands: permits signed by the signing script, the cell's audit job and a tender
  confirmation through a delegate, a wallet for itself, the audit of the epoch and the check of
  the deployment. No v2 deployment exists on a public chain; the probe's run against the
  deployed cells is recorded in 11.7.
- **L35's second program** is run by the test when the machine has `python3`; where it has not,
  that part is skipped and the second implementation inside the test stands. It ran here.
- **Six tests of release 0.1.6 carry no row.** They hold the compile boundary and the builds
  (section 1): the pragmas and the imports of both sides; the compilations as the compiler
  recorded them; the three copied interfaces against the kernel's; the four builds and the
  build record against a fresh compilation; the reading of the list of known bugs against the
  compiler in use.
- **Six tests of release 0.1.5 carry no row.** Three are regressions: every taken output path
  of the signing script is refused and the key file's bytes stay (section 12); a statement is
  verified at each submission, and a repeat is refused once the account no longer accepts the
  signature (section 6); an array with an empty slot is refused (section 13). Three hold the
  frozen interfaces (11.8). The refusal of a member named twice is part of L35's second test.
- **Three tests of release 0.1.10 carry no row.** They hold v2's own copies of the kernel's
  audit function and seed sources (section 1), the creation of records that never replaces one
  (P68), and the probe's meter against its listing.
- **The tests were checked against changes that should break them.** Each of 196 changes that
  break one rule of the contracts, of the client or of a tool - a missing revocation check, a
  guard compared by address only, an allocation that reads the present declaration, a read at
  the latest block, an output written over a file that exists, a statement not verified when it
  is sent again, an operator taken from the receipt's own record, a permit's scope not held, a
  full record read as a bare message, a guard binding the manifest records that is not the
  policy's, a key sending a permit it is not the delegate of, and so on - made at least one test
  fail. There were 38 with release 0.1.5 and two more with 0.1.6; release 0.1.7 added 30 on the
  audit of ledger v2 and its record, release 0.1.8 added 12 on its corrections, release 0.1.9
  added seven, release 0.1.10 added 27 - six on the reading of full records, 15 on the
  deployment, its plan, its manifest check and its records, three on the probe and three on the
  copied contracts - release 0.1.11 added 14 on the client for a v2 deployment, and release
  0.2.1 adds 34 on its corrections - 17 on the tools and 17 on the client - and retires two, M99
  and M128, whose rules M141 and M161 now hold. One of the 34, M154, which reports the
  contribution id the client computed in place of the receipt's, broke no test and is not
  counted among the 161: no state that the client reaches tells it apart, since the function's
  identity is held before anything is sent and the two ids are then equal; the client reports
  the receipt's all the same. Release 0.2.2 adds 14, on the journal, the tenders' history, the
  route labels and the check of a permit, all killed - one, the exit status of `check-permit`,
  by the rehearsal rather than a test. Release 0.2.3 adds 21, on the permit check's block, its
  reads the endpoint could not serve and its last recheck, the epoch a run is meant for, the funds
  check and the address command, all killed - four, of the command line's own lines, by the
  rehearsal. The first run of that check, with release 0.1.4, found
  one test that did not notice a rule being broken: the bound on the gas given to a signature
  check. The test now measures the gas a refused transaction used. Its review with release 0.1.7
  found that the runner had counted a test process that died for memory as a kill, for the
  change that gives a guard all the gas: the runner now reads its verdict from the test summary
  alone, records a process that ended without one with its exit status and no cause of its own,
  and that test bounds the gas of its refused transactions, so the change is decided by its
  assertion (`decisions.md` 18). The list and its results are review records outside this
  repository. The advisor read those of release 0.1.4 and did not run them; with release 0.1.8
  he reran M29 once on his own and found the same assertion. The rest is this repository's
  evidence only.

## 15. What changed

Revision 0.2.9 against revision 0.2.8 adds the first production profile's two contracts beside
the frozen set and the client for them, and changes nothing of the ledger, the policy, the
adapter or the frozen interfaces (`decisions.md` 31):

| Point | Revision 0.2.8 | Revision 0.2.9 |
| --- | --- | --- |
| The module of `g1.inference` | not built; the ledger's unit rules tested with a module that states what a test tells it | `InferenceModuleV1` and `InferenceVerifierV1`, built by the v2 compiler from v2 sources, tested against the ledger as built (L87 to L96) |
| The acceptance path | designed (`production-increment-1.md` 4, 5) | on chain: the commitment is the ERC-8414 submission, the reveal and the reference are on chain, the order enforced by the verifier (`commitments.md`) |
| The audit | re-decides receipts of `g0.ref` and `g1.tender` | also those of the inference module, the path re-decided from the chain (13.4; P113) |
| The deployment | one script for the ledger | `deploy-inference.js` adds the profile beside a deployment; the manifest gains `profiles` and `extends` |
| The client | `tender` for the default path | `inference` for the profile's path, six steps with their records |
| The rehearsal | four parts, 72 checks | five parts, 83 checks, schema `finchain-pouw.local-run/6` |
| ERC-8506 | pinned by hash, no copy, no record validated | the four schemas copied with NOTICE and SHA256SUMS; the validator enforces their keywords; two Units and a Grade written for the stand-in and validated |

Revision 2 against revision 1 is recorded in `decisions.md` 14.2. Revision 0.2.1 against
revision 10 corrects the tooling and the client on the points of the advisor's review of
release 0.1.10, and changes nothing on chain (`decisions.md` 22):

| Point | Revision 10 | Revision 0.2.1 |
| --- | --- | --- |
| A full record's form | decided by whether its typed data was there and true | decided by its marks alone; a type read by the index of the frozen type |
| The configuration of a deployment | its first parameter version encoded; the built-in profiles' pools and jobs not held | every version and profile held to the policy's types, widths and rules and to the built-in modules, before any transaction |
| The journal of a deployment | transactions recorded after their receipts; the output's names looked at through links | written down when taken, with the outcome after; a journal created before sending; no advice to deploy again |
| The check of a manifest | the entries it holds, against each other | against the deployment transactions, the block of the check, and every guard binding the policy made |
| The probe | one block number, no recheck; an unreadable `aid()` as none; the caller's gas against the bound | the hash asked for again at the end; an unreadable `aid()` a refusal; gas, success with the bound and answer apart; schema 2 |
| The probe's first record | "both bounds hold" | the recorded calls, measured value against cap; an initial observation, read again by the advisor; the corrected probe due in the preflight of R2b |
| What the client checks before it sends | the permit, and the entry asked without a transaction after the epoch was opened | also, before the opening: the function of the profile in force, AuditV1 by id, ledger, code and manifest; the entry asked with an output that decides only the verdict, which finds a paused policy, another pool or no job; a check of its moment |
| What a run sends | the entry's transaction, recorded after its receipt | every transaction, the opening of the epoch included, written down when taken and with its outcome; the receipt held to the computed fields |
| The run record | schema 1; the given permit and the key taken as the receipt's route | schema 2; what the run was given apart from the receipt's own route, sender, permit and origin, which are read back for a receipt found; the declared signer apart from the key that signed |
| The output of a run | refused when its path existed; written at the end | its place taken by creating it before anything is read or sent; the journal of the run in it until the record takes its place |
| The test matrix | L1 to L54 | L1 to L58 |

Revision 0.2.2 against revision 0.2.1 (`decisions.md` 23):

| Point | Revision 0.2.1 | Revision 0.2.2 |
| --- | --- | --- |
| A journal that cannot be written | the error handling wrote to it again | each event on the standard error first; a failed write stops the run and the file is not written to again |
| The tenders' log start | held to its twin field | held to the contract's history: no code before it, or its creation transaction; else not verified |
| The route of a direct entry | `direct-by-key` | by key, by account or unknown, from the origin |
| A signed permit before the first work | checked inside the work command | also checked read-only, at one block, with its own record |
| The test matrix | L1 to L58 | L1 to L62 |

Revision 0.2.6 against revision 0.2.4 changes no contract and no record schema of the ledger; it
adds records of its own (`decisions.md` 28):

| Point | Revision 0.2.4 | Revision 0.2.6 |
| --- | --- | --- |
| A deployment used again by a later round | its manifest's labels on every record | a round file (`finchain-pouw.round/1`) bound to the manifest by SHA-256, the chain, the ledger and the tender contract, with the parameter version's every value; the records under `--round` carry its environment and labels and name it |
| The state a round needs, before its first work | read by hand | `pouw round-check`: one block, its hash asked for again; each epoch `planned`, `in-force` or `passed`; the parties' admissions and operators as the policy's log registered them; the parameter values hashed; the steward and the pause; in the tender phase the tender itself (`finchain-pouw.round-check/1`) |
| A tender's two sides | `scripts/round.js`, both wallets one operator's | `pouw tender mint`, `fund`, `submit`, `accept`, `read`: each step finds where the tender stands and sends nothing that is done; accepted and paid recorded apart (`finchain-pouw.tender-run/1`, `finchain-pouw.tender-read/1`) |
| The hosted audit | manifest and epochs | also a round and a tender id: the round checked read-only first, the audit's records under the round |
| The first increment, off chain | designed | `specs/g1.inference/1/` and `client/lib/inference/`: the task identities, the evaluator, the measurement interface with its stand-in, the envelope, the recount |
| The economic records | designed | `specs/economics/1/` and `client/lib/economics/`: the work record, the operating report, the consolidation |
| The test matrix | L1 to L66 | L1 to L77 |

Revision 0.2.7 against revision 0.2.6 changes no contract and no record schema of the ledger; it
corrects the tools of release 0.2.6 on the eight groups of the advisor's review (`decisions.md`
29), and two records of its own turn a version:

| Point | Revision 0.2.6 | Revision 0.2.7 |
| --- | --- | --- |
| A step that sends under `--round` | the key held to the party of the step; the records with the round's labels and no round member in a work record | held to the round at the moment before its first transaction - the file filled in, the party of record, the epoch, the parameter values by hash, the admission and operator, the tender contract and the tender fixed - with nothing sent otherwise; every record names the round by its SHA-256 and lists the constraints (P103) |
| The check of a finished round | the `ready` phase, which fails once an epoch has ended, and the hosted workflow stopped there | the `review` phase: every epoch ended, the states during them, the tender confirmed; the workflow's `round_phase`, `review` by default |
| A tender step run again | one rule for every step: the escrow full, an address with a submission, an accepted submission | done as each step defines it (P104): a mint an operation gone on from with `--resume` by its transaction, or `--new`; a deposit by this key's event, none into a complete tender; the same result done, another a conflict, a new attempt after a rejection, `--again` |
| An acceptance's payment | from the contract's events and the address's credit balance | from the events of the accepting transaction alone; the aggregate credit reported as such; `evidence-insufficient` where unreadable |
| The recount | one qualification, `unauditable` where content was missing; the rule by name and version; any input text counted | `finchain-pouw.recount/2`: each dimension decided on its own, `withheld` naming what was not decided; the rule, evaluator, limits, counter and input serialization bound by content; the committed input text alone counted; the receipt on chain not verified and said so. The envelope turns to `finchain-pouw.envelope/2`: the rule's content hash, the input serialization, the counts required of a completed delivery |
| A result's reading and the schema's enforcement | `JSON.parse`; type, enum, required, properties and lengths; numbers compared to twelve places | a strict reader (no member twice, no number a double does not hold, no lone surrogate); every keyword of the published schemas enforced, a keyword outside the subset refusing the schema; members the object's own; numbers compared exactly; the result canonicalizer refusing an empty slot; an amount from a decimal string or a bigint |
| The economic figures | a test payment revenue; a missing cost summed as nothing and another currency dropped; the quoted bounty a cost; an operator not known independent; a record twice counted twice; an internal payment offset on one side; bought deliveries in the delivery count; the marginal contribution the profit's formula | test payments, unattributed revenue and internal transfers apart, independent revenue by the payer's operator; a missing or unconverted figure making its total missing with the coverage named; a settled bounty the procurement cost with its own source, an unpaid one a commitment; one version per request, a conflict counted nowhere; the operator normalized; both sides of an internal payment offset; the entity's own deliveries the denominator; the marginal contribution unavailable |
| The rehearsal | 61 checks, none of the R3 tools | 72 checks: part 4 runs the R3 tools at the command line on the v2 deployment - the check before, a send the round does not allow, the worker's work, the tender from either side with its recovery, the bridge, the review and the audit after (`finchain-pouw.local-run/5`) |
| The test matrix | L1 to L77 | L1 to L85 |

Revision 0.2.8 against revision 0.2.7 changes no contract and no record schema of the ledger; it
corrects the tools of 0.2.7 on the boundaries the advisor's review of it found (`decisions.md`
30):

| Point | Revision 0.2.7 | Revision 0.2.8 |
| --- | --- | --- |
| A constraint of the round not decided | listed as undecided and not refusing: a read failure of the chain's epoch let a tender step send | every constraint required; one not decided - a fact not given, a read not served - refuses as one that fails, and the record says why |
| The review of a finished round | held with no submission of the worker (T7, T8 not entered), with `--token-id` naming another tender than the one the round fixes, and with no tender named | T7 and T8 fail where the completion is not so - no submission, pending, rejected, not paid, not bridged; the fixed tender is the tender and `--token-id` may name no other; no tender named fails T0 |
| `--resume` | the transaction's receipt and events read, the step taken from the record's word | the transaction shown to be the step: the sender the record names, the tender contract, the step's function, the step's event by that sender, a mint's Transfer from the zero address, the record's tender and submission |
| The recount | the task's content key and description findings listed, the local qualification unaffected; a serialization named by the envelope counted on a text given; the receipt on chain one of the dimensions | the task's identity a dimension that decides and withholds the units; `default/1` the one serialization of profile version 1, rebuilt by the recount, a text given never counted and another serialization refused at the envelope and the recount; `localQualification` and `chainReceiptStatus` apart, neither implying the other |
| The economic figures | a missing figure reaching the total alone; a cost line and the procurement record of the same purchase both counted; a test payment the entity made a cost; a credited bounty bought a cost of 0; the demander's relation deciding before the payer | missing reaching the retry cost and the cost by kind with the known part named; one flow counted once across records; the procurement's cash, credit and test payments apart, credit owed a cost and an obligation; the payer judged first - inside only when payer and recipient are both the entity's, not known unattributed, outside money to a related demander related |
| The test matrix | L1 to L85 | L1 to L86, with L78 to L82 extended |

Revision 0.2.4 against revision 0.2.3 changes no contract and no record schema (`decisions.md` 25):

| Point | Revision 0.2.3 | Revision 0.2.4 |
| --- | --- | --- |
| The data fee of the endpoint reading | the oracle's upper bound, else `getL1Fee` of 0xff bytes | the oracle's upper bound, else unavailable, and coverage not established |
| The funds check's use | COVERED | COVERED with `dataFee.how` `getL1FeeUpperBound`; the steward's at 32,768 bytes, its `--value` the delegates' funding |
| A cell's key, located | from its node's configuration | from the command its node's service is started with |
| The deployment's `--yes` | typed | sent by a reviewed script that checks its inputs and keeps the exit status |
| `--epoch` | named and checked | its limit written: checked when the command starts, the receipt's epoch checked in the record |
| An epoch's close record | written by `seal` | also by the opening of the next epoch; `seal` of a sealed epoch changes nothing |
| The test matrix | L1 to L66 | L1 to L66, L66 with an oracle that refuses the upper bound |

Revision 0.2.3 against revision 0.2.2 (`decisions.md` 24):

| Point | Revision 0.2.2 | Revision 0.2.3 |
| --- | --- | --- |
| The permit check's gas estimate | asked through `estimateGas`, which did not send the block | asked at the block, as `eth_estimateGas`'s own parameter; null with a reason where the endpoint gives none |
| A read the endpoint could not serve, in the permit check | recorded as a refusal, or as no epoch | stops the check (exit 4); a refusal is the contract's answer; only NotStarted leaves no epoch, and then nothing is recorded (exit 3) |
| The permit check's last read | after the block's hash was asked for again | every read before it |
| The permit check's record | schema 1 | schema 2, with `beforeGenesis` and `gasEstimateUnavailable` |
| The epoch of a run | the chain's current one | also named with `--epoch`, and nothing sent in another |
| The operation package of round R2b | its steps in order | each step's wait in finalized blocks, the funds checked against the fee cap and the data fee, B5 as a step (`r2b-operation.md` 6) |
| The test matrix | L1 to L62 | L1 to L66 |

Revision 10 against revision 9 adds the client for a v2 deployment and changes nothing on chain
(`decisions.md` 21):

| Point | Revision 9 | Revision 10 |
| --- | --- | --- |
| The client's commands on a v2 manifest | none: the audit and the check of a deployment were libraries | `status`, `verify`, `audit`, `seal`, `work`, `bridge` (13.2) |
| Work and confirmation through a delegate | not built in the client | with `--permit`, the record of the signing script; refused before anything is sent where the ledger or the adapter would refuse |
| The run record | not built | schema `finchain-pouw.ledger-v2.run/1`, labelled `delegated-by-owner-permit` or `direct-by-key` |
| Exit status of the audit | not built | 0 ok, 2 differs, 5 agrees and not complete; work submits nothing on 2 or 5 |
| The client's outputs on v2 | - | created, never replaced (P68) |
| The test matrix | L1 to L51 | L1 to L54 |

Revision 9 against revision 8 applies A87 to the deployment, and changes no contract of the
ledger and no compiled interface (`decisions.md` 20):

| Point | Revision 8 | Revision 9 |
| --- | --- | --- |
| The G0 function and the seed source of a v2 deployment | the kernel's builds, until A87 ruled | v2's own copies, compiled inside the boundary, held to the kernel's text and answers |
| The builds of v2 | four | seven: the four as they were, byte for byte, and the three copies |
| The deployment of v2 | not built | `scripts/deploy-v2.js`, from `build/v2`, with a manifest of schema `finchain-pouw.deployment/2` and the check of a deployment against it |
| A full signing record | read whole when it carried `typedData`, or a domain and a message | read whole whenever it carries a mark of one, and never as a bare message; all four parts of its typed data are its own; the members of a field in any order |
| The signature check and the cell guard against a deployed cell | to be measured | a read-only probe built, run against stand-ins |
| The test matrix | L1 to L47 | L1 to L51 |

Revision 8 against revision 7 corrects the client's audit of ledger v2 on two points and changes
nothing on chain (`decisions.md` 19):

| Point | Revision 7 | Revision 8 |
| --- | --- | --- |
| Profile versions in the replay | each registration had to carry the next version; a version the policy replaced while still ahead was refused as a gap | replayed as the policy changes them: the next version, or the last one replaced with its retirement cleared; the other transitions still refused |
| A full signing record | its message was read through the signing script's shorthand first | read as it is: structure checked, then its own digest; a record that needs repair is unusable |
| Q32, Q33 | open | ruled (A87) |
| Contracts, interfaces, builds | as committed | unchanged, byte for byte |
| The test matrix | L1 to L46 | L1 to L47 |

Revision 7 against revision 6 corrects the client's audit of ledger v2 and changes nothing on
chain (`decisions.md` 18):

| Point | Revision 6 | Revision 7 |
| --- | --- | --- |
| The start of the logs | one `deployBlock`, described as the ledger's; a policy deployed earlier lost its first parameters and the audit failed on a null | `deployBlock` is the deployment's first block, as in the kernel's manifests; starts may be named apart; a log that does not reach back is refused with `HistoryIncomplete` |
| The entry's own call | its sender and, for a delegated entry, its permit were held; its input otherwise not | the whole call is held to the receipt: kind of entry, pool, G0 parameters, G1 tender and submission; an invalid permit in it is a finding, never replaced by a given one |
| Given signing records | read by their message in this run's domain, whatever their own domain said | read by their own domain and types; foreign and self-contradicting records are listed and unused |
| `complete` | "nothing undecided" | the same, said precisely: the work's re-decision within what the client reads; the authorization evidence has states of its own |
| Which rule a permit passed | "the permit says it" | an inference from the permit's form and the frozen rules, named as such |
| Contracts, interfaces, builds | as committed | unchanged, byte for byte |
| The test matrix | L1 to L43 | L1 to L46 |

Revision 6 against revision 5 adds to the client and changes nothing on chain (`decisions.md`
17):

| Point | Revision 5 | Revision 6 |
| --- | --- | --- |
| The audit of a v2 epoch | not built; the allocation tests replayed an epoch's arithmetic | built as a library: every receipt the client can read again is re-decided, and every figure compared at one block (13.1) |
| A delegated entry | the digest in the receipt, and nothing held against it | held against the permit, read from the delegate's own transaction or given to the run; the digest alone, and said so, with neither |
| What the client cannot read again | not said | listed as undecided, apart from the differences; `agrees`, `complete` and `ok` |
| The record of a v2 audit | none | schema `finchain-pouw.ledger-v2.audit/1`, with the canonical form and the two hashes of section 13 |
| Contracts, interfaces, builds | as committed | unchanged, byte for byte |
| The test matrix | L1 to L35 | L1 to L43 |

Revision 5 against revision 4 applies A82 and changes no rule of the ledger (`decisions.md`
16):

| Point | Revision 4 | Revision 5 |
| --- | --- | --- |
| Compiler of v2 | solc 0.8.24, the kernel's, in one compilation with the kernel | solc 0.8.39 behind a boundary of its own; the kernel's compiler, settings and six builds untouched |
| What v2 imports | three interfaces of the kernel, by file | nothing outside `contracts/v2`; its own copies of those three interfaces, held to the kernel's ABI |
| Fixtures that import v2 | `contracts/testing/` | `contracts/v2/testing/` |
| Builds of v2 | none | `build/v2/`, with a build record and a reading of the compiler's known bugs |
| Size of the ledger | 21,674 bytes (0.8.24, IR pipeline) | 21,855 bytes (0.8.39, IR pipeline); through the legacy pipeline of 0.8.39 it is over the limit |
| Compiled interfaces, types, codes, vectors | frozen | unchanged, byte for byte; the frozen sources differ in their pragma line only |
| The tests | on the builds of solc 0.8.24 | on the builds of solc 0.8.39 |

Revision 4 against revision 3, on the owner's rulings of 2026-11-25 on the review of the
implementation (`decisions.md` 15):

| Point | Revision 3 | Revision 4 |
| --- | --- | --- |
| Interfaces | proposed for freezing | frozen, with a record and a test that holds it; the deployable bytecode recorded apart, and not final (11.8) |
| Build | the IR pipeline, proposed | the IR pipeline, ruled; the build with solc 0.8.24 is evidence of the local tests and no deployment build; a compile boundary of its own for v2, with a compiler in which the known optimizer bug is fixed (section 1) |
| When a statement counts | "to be treated as in force from the moment it is signed" | it can be submitted once it is signed; the ledger changes when the transaction succeeds (section 3) |
| A repeat | "doing any of them a second time changes nothing" | a statement is verified each time it is submitted; a repeat changes nothing after that check has passed, and is refused when the account no longer accepts the signature (section 6) |
| Work without a confirmation | "has a public fact" | can have one: a fact exists when somebody recorded it (section 9) |
| The signing script's `--out` | replaced what the path named, the key file included | creates a new file or fails; a taken path is refused before the key file is opened (section 12) |
| The canonical form | an array with an empty slot lost elements, or gave text that is not JSON | refused (section 13) |
| The second program for the hashes | kept the last of two members of one name | refuses the file (section 13) |
| Exit status 4 | "the endpoint cannot serve state at that block" | this run could not read state at its block; it shows nothing lasting about an endpoint (section 13) |
| The two gas bounds | stated | the rule of this implementation; measured against the deployed cells before round R2b, and not said to suit every account (11.7) |

Revision 3 against revision 2:

| Point | Revision 2 | Revision 3 |
| --- | --- | --- |
| Status | design draft | implemented and tested locally; section 14 has results |
| Rotation of keys | "raise the minimum nonce, confirm, sign a new permit" | ending permits is told from taking a key's signing right away; raising the nonce does not retire a key; the procedure takes the signing right away first (section 6; L10, both controls) |
| Suspended accounts | "a suspended FOGA cell cannot send a direct call through `execute` at all" | a direct call depends on the account's own gate, which can refuse it and can let it through; the signed paths depend on the account accepting the signature in that state (section 5; L15) |
| Interfaces | an outline | every struct, function, event and error; the domains and ids as encodings; the three statements with fixed vectors; the guard's pending binding (section 11) |
| Task units | "the checks that the delivery is a task unit" | who does what: the profile version commits, the module shows, the ledger applies; `unit` in the receipt; `countsUnits` and two commitments in the profile (section 7) |
| `Receipt.ref` | not said | replaced by `workId` (section 7) |
| Guard binding | a version that only rises | also: a number is used once when a binding is replaced before its epoch; a pending binding does not replace the one in force; the code hash is recorded (sections 5, 11.6) |
| A pause | "nothing is recorded" | which entries it stops and which it leaves open (section 11.6) |
| Report hash | "keys in code-point order" | RFC 8785: UTF-16 code units; the integer restriction; two hashes, of the result and of the report (section 13; L35) |
| Authority at settlement | `evidence-insufficient` and no party | two records kept apart - the registered address and the state of the evidence; the match is by source, token and acceptance transaction (section 10; L32) |
| Signature checks | "a fixed gas limit" | 200,000 and 500,000 gas; one word of the answer is read; one accepted form of an ECDSA signature; an account with a code delegation is a contract account (section 4) |
| Build | not said | the ledger is compiled through the IR pipeline for its size (section 1) |

## 16. What is built, what is not, and what this design does not do

Built and tested locally: the three contracts of v2 and their types; the guard interface and
the optional guard for FOGA cells; the signing script; the fixed vectors; the encodings and the
allocation off chain (`client/lib/ledger2.js`, `client/lib/permit.js`); the record of the
frozen interfaces with its test; the compile boundary of v2, its builds and their record
(section 1); in the client from 0.1.4 on against the kernel of 0.1.3, the audit at one block,
the canonical records with their two hashes, the authority evidence and the lookup before
sending; from 0.1.7 on, the audit of an epoch of ledger v2 as a library, with its record,
corrected in 0.1.8, 0.1.9 and 0.1.10 (13.1); and, from 0.1.10 on, v2's own copies of `AuditV1`
and of the seed sources, the deployment of v2 from its builds with its manifest and the check of
a deployment against it, rehearsed on a development network (section 1), and the read-only probe
of contract accounts (11.7), run on 2026-11-26 against the cells of OG and cell-b; and, from
0.1.11 on, the client for a v2 deployment: its commands on a v2 manifest, work and confirmation
through a delegate, and the run record with its label (13.2); and in 0.2.1 the corrections of
the reading of full records, the checks of a deployment's configuration, its journal, the check
of a manifest and the probe, and the client's checks before sending, its run record and its
output (`decisions.md` 22); and in 0.2.2 the three points left open, the read-only check of a
signed permit and the operation package of round R2b (`decisions.md` 23); in 0.2.3 that check
corrected and the package's conditions completed (`decisions.md` 24); and in 0.2.4 the data fee
read from the upper bound alone and the package brought to what the run established (`decisions.md`
25); and in 0.2.9 the first production profile's verifier and module beside the frozen set, the
client's steps for its path, the audit's re-decision of its receipts and the rehearsal's part 5
(13.4; `decisions.md` 31).

What round R2b needed beyond the build, and where it stands (the production module only where the
round uses its profile):

| What | Why it is not in this version |
| --- | --- |
| The deployment of v2 on Finchain Sepolia, superseding the deployment of round R2a | done on 2026-11-28 under the operation package, with release 0.2.3: 17 transactions, verified a MATCH at a finalized block (`deployments/finchain-sepolia-r2b.json`, `evidence/r2b/deploy-20261128/`) |
| The module of the first production profile, which shows membership of the committed set and the named demander | built in release 0.2.9 as `InferenceModuleV1` with its verifier, tested against the ledger as built and rehearsed on a development network (13.4). Its deployment beside the v2 deployment on Finchain Sepolia is an operation package of its own, under the owner's ruling on acceptance 1 (`production-increment-1.md` 2); until then no public deployment has the profile |
| The run of round R2b | run on 2026-11-28 and 2026-11-29: the two permits signed where the owner keys are, epochs 0 and 1 worked through the delegates, sealed, and audited at a finalized block, each a MATCH, on E05 and by the hosted runner (`evidence/r2b/`). Advisor technical acceptance passed on 2026-11-29, B1 to B8 (`decisions.md` 26); the owner adopted it the same day (A89) |
| The run of the corrected probe against the cells of OG and cell-b | run in the round's preflight on 2026-11-28, from the reviewed commit (`evidence/r2b/preflight-20261128/cell-probe.json`); the first record, from release 0.1.10, stays an initial observation |

It does not show that an agent's software did the work, that a model ran, or that demand is
independent. It does not bind the authority at settlement, and its audit does not establish who
carried out a verification. It does not identify undeclared related addresses or remove every
advantage of several addresses. It does not issue, hold or move anything of value. It names no
parameter of round R2b, deploys nothing and signs nothing. It requires no change and no release
of FOGA, and it changes nothing of the chain.
