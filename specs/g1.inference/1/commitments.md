# g1.inference, version 1: the commitments of the on-chain path

The acceptance path of release 0.2.9 (P101) settles a delivery on chain without showing the
answer before the deadline and without a judge: the worker commits to its answer, reveals it, and
the reference the demander committed to in the fixture set decides. Every hash of that path is
defined here, byte for byte, so that anyone can recompute it from the chain and the published set
(`client/lib/inference/commit.js`, `contracts/v2/inference/InferenceVerifierV1.sol`). A change of
any rule here is another version of the profile.

Notation: `keccak256` is the Keccak-256 of the EVM; `||` is concatenation without padding
(`abi.encodePacked`); `abi.encode` is the ABI encoding of Solidity with each word padded to 32
bytes. Hex strings are lower-case with the `0x` prefix.

## 1. The task unit and its leaf

| Term | Definition |
| --- | --- |
| content key | `keccak256` of the canonical task description (`canonicalization.md` 3) |
| canonical reference | the reference answer of a fixture in the canonical result form (`result/1`), as UTF-8 bytes |
| reference commitment | `keccak256` of the canonical reference followed by the salt, the salt being 32 bytes the demander chose for that fixture |
| unit leaf | `keccak256` of the content key followed by the reference commitment, 64 bytes in all (`InferenceVerifierV1.unitLeaf`, `task.leafOf`) |

A fixture set with the references and salts removed, each fixture keeping its document, its
content key and its reference commitment, is the set's *committed form* (`chain.publishedSet`;
schema `finchain-pouw.fixture-set/1` with `published: true`). Anyone can recompute every leaf
and the root from the committed form and the specification; nobody can read a reference from
it.

## 2. The set root and the membership proof

The root over a list of leaves (`task.fixtureRoot`, `commit.tree`):

1. Sort the leaves as hex strings (ascending; this is the byte order of the 32-byte values).
2. While more than one node remains: pair the nodes from the left, each pair becoming
   `keccak256(left || right)`; an odd last node is carried up unchanged.
3. The one node left is the root. An empty list has the root `0x00...00`, which no version may
   use (`EmptyRoot`).

A membership proof of a leaf is the list of its siblings from the leaf upward and a bitmask
`positions`: bit `i` set means the sibling at level `i` stands on the left, so the node at that
level is `keccak256(sibling || node)`; bit clear means `keccak256(node || sibling)`. A node carried
up has no sibling at that level and no bit. `MerkleV1.verify(root, leaf, siblings, positions)`
recomputes the root this way and compares. Two roots are in play. The tender's `unitSetRoot`,
configured by the demander, is what the verifier checks the reveal's proof against; the profile
version's `unitSetRoot`, registered in the policy, is what the module checks the confirmation's
proof against. The two proofs are over the same leaf and may be different paths: a demander may
configure a tender with the version's root, or with the root of a tree over fewer of the
version's leaves. A leaf that is in a tender's tree and not in the version's settles on the
tender and is recorded by the ledger as not a task unit (`NOT_MEMBER`, reason 15).

The issuers of a version (the demanders it names) form a second tree over the leaves
`keccak256(abi.encode(address))`, one per address, with the same construction; the version's
`issuerSetRoot` is its root. A single issuer gives a tree of one leaf, whose root is the leaf and
whose proof is empty.

## 3. The commitment to an answer

The submission a worker makes on the ERC-8414 tender is the commitment. Its `resultHash` is

```text
c = keccak256(abi.encode(
      COMMIT_DOMAIN,          bytes32  keccak256("finchain-pouw.inference.commit/1")
      chainId,                uint256  the chain the tender is on
      taskContract,           address  the ERC-8414 contract
      tokenId,                uint256  the tender
      contentKey,             bytes32  the task unit answered
      worker,                 address  the account that submits
      answerHash,             bytes32  keccak256 of the canonical answer bytes (result/1)
      salt                    bytes32  32 bytes the worker chose and keeps
    ))
```

The commitment names the worker: a second account that submits the same `c` has committed to
nothing it can open (`CommitmentNotOpened`), because its own address is not in the hash. The
submission's `submittedAt` is the commitment's time; the verifier holds it to the commit
deadline at the reveal, not at the submission, since the tender contract accepts submissions
until `submitBy` and the demander sets `submitBy` to the commit deadline (`chain.demand`).

## 4. The reveal

After the commit deadline and until the reveal deadline, anyone who holds the answer and the salt
sends `reveal(RevealInput)` with the task contract, the tender, the submission, the content key,
the reference commitment of that fixture, the membership proof against the tender's root, the
canonical answer bytes, the salt, and the hash of the worker's envelope (`finchain-pouw.envelope/2`,
`envelopeHash`), which must not be zero. The verifier recomputes `c` from these and the
submission's fulfiller and requires it to equal the submission's `resultHash`; it checks the
membership proof, records the reveal, and emits `Revealed` with the answer bytes. The answer is
public from that block; the reference is not.

## 5. The reference and the decision

After the reveal deadline, anyone who holds a fixture's canonical reference and salt (the demander
publishes them then, fixture by fixture) hands them to the tender's `settleFulfillment` as
`proof = abi.encode(bytes reference, bytes32 salt)`. The verifier requires
`keccak256(reference || salt)` to equal the reference commitment the reveal named, computes
`referenceHash = keccak256(reference)`, and

- returns true when `referenceHash == answerHash`: the tender settles the submission, the
  bounty goes to the worker, the verifier records the outcome `SETTLED` and emits
  `ReferenceRevealed` with the reference bytes;
- returns false when they differ: the tender does not settle; `refuse(taskContract, tokenId,
  submissionId, reference, salt)` by anyone then records `REFUSED` with the reason *mismatch*
  and has the tender reject the submission (the verifier is the acceptance authority, and acts
  within the judgment window the demander sized for this);
- `refuseUnrevealed(taskContract, tokenId, submissionId)` by anyone, after the reveal deadline,
  records `REFUSED` with the reason *unrevealed* for a submission that never opened, and has
  the tender reject it.

Equality is of the canonical bytes: two answers that differ in white space or member order are
the same answer under `result/1`; an amount written `14.50` is not an amount written `14.5`,
because the canonical form writes each number one way and the worker's duty is to deliver the
canonical form.

## 6. What the module records

`InferenceModuleV1.confirm` by the tender's owner (or `confirmFor` under the owner's permit)
takes the tender, the submission, the envelope hash and the two proofs. It requires the
submission Accepted on the tender and `SETTLED` by the verifier (a submission the owner accepted
by judgment is not of this profile: `NotSettledByTheProfilePath`), the envelope hash equal to the
one the worker revealed (`EnvelopeNotTheWorkers`), and derives the unit state from the proofs
against the version's roots: `WHOLE` when the unit leaf and the issuer leaf are members,
`NOT_MEMBER` and `WRONG_ISSUER` otherwise, each recorded by the ledger with the receipt
(`docs/ledger-v2.md` 13). The ledger counts a content key once per ledger (reason 14 for the
second) and records a unit that is not a member as not a task unit (reason 15).

## 7. Timing, in one line

`submittedAt <= commitDeadline < revealedAt <= revealDeadline < decidedAt`, every clock the
chain's. The demander configures `commitDeadline` and `revealDeadline` once per tender, before
any delivery, with the tender's `judgmentWindow` at least `revealDeadline - now` so that a refusal
after the reveals is still within the window, and `settleBy` either zero or after the reveal
deadline.
