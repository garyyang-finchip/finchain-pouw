// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.39;

import {ITaskVerifier8414} from "./ITaskVerifier8414.sol";
import {ITenderReads} from "./ITenderReads.sol";
import {ITaskTender8414} from "../external/ITaskTender8414.sol";
import {MerkleV1} from "./MerkleV1.sol";

/// @title  The acceptance authority of the g1.inference profile, version 1: commit before a
///         deadline, reveal after it, the reference after the reveals (docs/production-increment-1.md
///         4 and 5; specs/g1.inference/1/commitments.md).
/// @notice A tender of the profile names this contract as its acceptance authority. The ERC-8414
///         submission is the commitment: its result hash is
///         keccak256(COMMIT_DOMAIN, chainId, tender contract, tokenId, contentKey, worker,
///         keccak256(canonical answer), salt), so a submission shows no answer, and a copy of it
///         by another account opens nothing, because the worker of record is inside. The order is
///         enforced here and not left to anyone's patience:
///
///           1. the submission is made before the tender's commit deadline;
///           2. after that deadline and before the reveal deadline the answer is revealed, with
///              the content key and a proof that the key is a member of the tender's committed
///              set, and the envelope's hash the worker states for the delivery;
///           3. after the reveal deadline the reference is revealed, and the tender contract
///              settles the submission (`settleFulfillment`) when the reference opens the set's
///              commitment for that key and equals the answer; a reference that opens the
///              commitment and differs refuses the submission on the record (`refuse`), and a
///              delivery that was never revealed is refused once the reveals are closed.
///
///         What equality with the reference does and does not establish is `production-increment-1.md`
///         5: this contract settles C3 and, as far as the reference is canonical, C1; C2 and the
///         quality beyond the reference are the audit's and the demander's. Nothing here is a
///         Genesis receipt: the profile's module (`InferenceModuleV1`) reads this contract's record
///         and the ledger records what the module states. This contract holds no funds and changes
///         nothing in the tender contract but the one judged rejection it is entitled to as the
///         acceptance authority.
contract InferenceVerifierV1 is ITaskVerifier8414 {
    bytes32 public constant COMMIT_DOMAIN = keccak256("finchain-pouw.inference.commit/1");

    uint8 public constant OUTCOME_NONE = 0;
    uint8 public constant OUTCOME_SETTLED = 1; // the reference opened the commitment and equals the answer; the tender settled
    uint8 public constant OUTCOME_REFUSED = 2; // the reference opened the commitment and differs, or no reveal came; the tender rejected

    struct Config {
        bytes32 unitSetRoot;    // the committed set of this tender: leaves keccak256(contentKey ‖ referenceCommitment)
        uint64 commitDeadline;  // submissions (commitments) up to this time, inclusive
        uint64 revealDeadline;  // reveals after the commit deadline and up to this time, inclusive
        address configuredBy;   // the tender's owner that configured it
    }

    struct Reveal {
        address fulfiller;            // the worker of record, from the submission
        bytes32 contentKey;
        bytes32 referenceCommitment;  // the leaf's second member, shown with the membership proof
        bytes32 answerHash;           // keccak256 of the canonical answer
        bytes32 envelopeHash;         // stated by the worker for this delivery
        uint64 revealedAt;
        address revealer;             // who relayed the reveal; carries no meaning for the receipt
    }

    struct Outcome {
        uint8 kind;             // OUTCOME_*
        bytes32 referenceHash;  // keccak256 of the canonical reference, when one was revealed
        uint64 decidedAt;
    }

    mapping(address => mapping(uint256 => Config)) private _config;
    mapping(address => mapping(uint256 => mapping(uint256 => Reveal))) private _reveal;
    mapping(address => mapping(uint256 => mapping(uint256 => Outcome))) private _outcome;

    event Configured(address indexed taskContract, uint256 indexed tokenId, bytes32 unitSetRoot, uint64 commitDeadline,
        uint64 revealDeadline, address configuredBy);
    event Revealed(address indexed taskContract, uint256 indexed tokenId, uint256 indexed submissionId, address fulfiller,
        bytes32 contentKey, bytes32 answerHash, bytes32 envelopeHash, bytes answer);
    event ReferenceRevealed(address indexed taskContract, uint256 indexed tokenId, uint256 indexed submissionId,
        bytes32 contentKey, bytes32 referenceHash, bytes referenceBytes);
    event Settled(address indexed taskContract, uint256 indexed tokenId, uint256 indexed submissionId, address fulfiller,
        bytes32 contentKey, bytes32 answerHash);
    event Refused(address indexed taskContract, uint256 indexed tokenId, uint256 indexed submissionId, address fulfiller,
        uint8 reason);

    uint8 public constant REFUSED_MISMATCH = 1;   // the reference differs from the revealed answer
    uint8 public constant REFUSED_UNREVEALED = 2; // no reveal came before the reveal deadline

    error NotTheOwner(address caller, address owner);
    error NotTheAuthority(address authority);
    error AlreadyConfigured();
    error DeliveriesExist(uint256 count);
    error BadDeadlines(uint64 commitDeadline, uint64 revealDeadline);
    error ShortJudgmentWindow(uint64 judgmentWindow, uint64 needed);
    error SettleByTooEarly(uint64 settleBy, uint64 revealDeadline);
    error EmptyRoot();
    error NotConfigured();
    error RevealBeforeDeadline(uint64 commitDeadline);
    error RevealWindowClosed(uint64 revealDeadline);
    error RevealWindowOpen(uint64 revealDeadline);
    error NotPending();
    error NotMachinePath();
    error CommittedAfterDeadline(uint64 submittedAt, uint64 commitDeadline);
    error AlreadyRevealed();
    error NotRevealed();
    error CommitmentNotOpened(bytes32 resultHash, bytes32 recomputed);
    error NotAMember();
    error EnvelopeRequired();
    error NotTheTender(address caller, address taskContract);
    error WrongFulfiller(address given, address ofRecord);
    error ReferenceNotOpened(bytes32 commitment, bytes32 recomputed);
    error NotAMismatch();
    error AlreadyDecided(uint8 kind);

    // ------------------------------------------------------------------ configuration

    /// @notice The tender's owner fixes the committed set and the two deadlines, once, before any
    ///         delivery and while this contract is the tender's acceptance authority. The tender's
    ///         judgment window has to reach past the reveal deadline for every delivery made from
    ///         now on, so that a refusal on the record is possible; its `settleBy`, if set, has to
    ///         lie after the reveal deadline, so that a settlement is possible.
    function configure(address taskContract, uint256 tokenId, bytes32 unitSetRoot, uint64 commitDeadline, uint64 revealDeadline)
        external
    {
        ITenderReads t = ITenderReads(taskContract);
        address owner = t.ownerOf(tokenId);
        if (msg.sender != owner) revert NotTheOwner(msg.sender, owner);
        address authority = t.acceptanceAuthorityOf(tokenId);
        if (authority != address(this)) revert NotTheAuthority(authority);
        if (_config[taskContract][tokenId].commitDeadline != 0) revert AlreadyConfigured();
        uint256 count = t.submissionCountOf(tokenId);
        if (count != 0) revert DeliveriesExist(count);
        if (!(block.timestamp < commitDeadline && commitDeadline < revealDeadline)) revert BadDeadlines(commitDeadline, revealDeadline);
        if (unitSetRoot == bytes32(0)) revert EmptyRoot();
        ITaskTender8414.TenderTerms memory terms = t.tenderTermsOf(tokenId);
        uint64 needed = revealDeadline - uint64(block.timestamp);
        if (terms.judgmentWindow < needed) revert ShortJudgmentWindow(terms.judgmentWindow, needed);
        if (terms.settleBy != 0 && terms.settleBy <= revealDeadline) revert SettleByTooEarly(terms.settleBy, revealDeadline);
        _config[taskContract][tokenId] = Config({unitSetRoot: unitSetRoot, commitDeadline: commitDeadline, revealDeadline: revealDeadline, configuredBy: owner});
        emit Configured(taskContract, tokenId, unitSetRoot, commitDeadline, revealDeadline, owner);
    }

    // ------------------------------------------------------------------ the reveal

    /// @notice What a reveal states: the submission, the content key with its leaf's reference
    ///         commitment and the membership proof, the canonical answer with the salt of the
    ///         commitment, and the envelope's hash the worker states for this delivery.
    struct RevealInput {
        address taskContract;
        uint256 tokenId;
        uint256 submissionId;
        bytes32 contentKey;
        bytes32 referenceCommitment;
        bytes32[] siblings;
        uint256 positions;
        bytes answer;
        bytes32 salt;
        bytes32 envelopeHash;
    }

    /// @notice Open the commitment of a submission: after the commit deadline, before the reveal
    ///         deadline, for a delivery made before the commit deadline on the machine path, by
    ///         anyone who holds the answer and the salt. The commitment binds the worker of record,
    ///         so an answer opened under another account's submission is refused; the proof shows
    ///         the content key to be a member of the tender's committed set.
    function reveal(RevealInput calldata in_) external {
        Config memory c = _config[in_.taskContract][in_.tokenId];
        if (c.commitDeadline == 0) revert NotConfigured();
        if (block.timestamp <= c.commitDeadline) revert RevealBeforeDeadline(c.commitDeadline);
        if (block.timestamp > c.revealDeadline) revert RevealWindowClosed(c.revealDeadline);
        ITaskTender8414.Submission memory s = ITaskTender8414(in_.taskContract).submissionOf(in_.tokenId, in_.submissionId);
        if (s.status != ITaskTender8414.SubmissionStatus.Pending) revert NotPending();
        if (!s.machineSettled) revert NotMachinePath();
        if (s.submittedAt > c.commitDeadline) revert CommittedAfterDeadline(s.submittedAt, c.commitDeadline);
        if (_reveal[in_.taskContract][in_.tokenId][in_.submissionId].revealedAt != 0) revert AlreadyRevealed();
        bytes32 answerHash = keccak256(in_.answer);
        bytes32 recomputed = commitmentOf(in_.taskContract, in_.tokenId, in_.contentKey, s.fulfiller, answerHash, in_.salt);
        if (recomputed != s.resultHash) revert CommitmentNotOpened(s.resultHash, recomputed);
        if (!MerkleV1.verify(c.unitSetRoot, unitLeaf(in_.contentKey, in_.referenceCommitment), in_.siblings, in_.positions)) revert NotAMember();
        if (in_.envelopeHash == bytes32(0)) revert EnvelopeRequired();
        _reveal[in_.taskContract][in_.tokenId][in_.submissionId] = Reveal({
            fulfiller: s.fulfiller, contentKey: in_.contentKey, referenceCommitment: in_.referenceCommitment, answerHash: answerHash,
            envelopeHash: in_.envelopeHash, revealedAt: uint64(block.timestamp), revealer: msg.sender
        });
        emit Revealed(in_.taskContract, in_.tokenId, in_.submissionId, s.fulfiller, in_.contentKey, answerHash, in_.envelopeHash, in_.answer);
    }

    // ------------------------------------------------------------------ the reference, and the decision

    /// @notice Called by the tender contract inside `settleFulfillment`, by anyone's call, after the
    ///         reveal deadline. `proof` is abi.encode(bytes reference, bytes32 salt): the canonical
    ///         reference and the salt of its commitment. True when the reference opens the
    ///         commitment the membership proof showed and equals the revealed answer; false when it
    ///         opens the commitment and differs (the tender then does not settle; `refuse` records
    ///         that on the tender). Anything else reverts: the proof does not establish fulfillment.
    function verifyFulfillment(
        address taskContract,
        uint256 tokenId,
        uint256 submissionId,
        address fulfiller,
        bytes32, // the result hash: checked against the commitment at the reveal, and final since
        bytes calldata proof
    ) external returns (bool) {
        if (msg.sender != taskContract) revert NotTheTender(msg.sender, taskContract);
        (Reveal memory r, bytes32 referenceHash, bytes memory referenceBytes) = _opened(taskContract, tokenId, submissionId, proof);
        if (r.fulfiller != fulfiller) revert WrongFulfiller(fulfiller, r.fulfiller);
        if (referenceHash != r.answerHash) return false;
        _outcome[taskContract][tokenId][submissionId] = Outcome({kind: OUTCOME_SETTLED, referenceHash: referenceHash, decidedAt: uint64(block.timestamp)});
        emit ReferenceRevealed(taskContract, tokenId, submissionId, r.contentKey, referenceHash, referenceBytes);
        emit Settled(taskContract, tokenId, submissionId, r.fulfiller, r.contentKey, r.answerHash);
        return true;
    }

    /// @notice Refuse a revealed delivery whose answer differs from the reference: the reference is
    ///         revealed on the record and the tender rejects the submission (this contract is its
    ///         acceptance authority). Anyone may call, after the reveal deadline and within the
    ///         tender's judgment window.
    function refuse(address taskContract, uint256 tokenId, uint256 submissionId, bytes calldata referenceBytes, bytes32 salt) external {
        (Reveal memory r, bytes32 referenceHash,) = _opened(taskContract, tokenId, submissionId, abi.encode(referenceBytes, salt));
        if (referenceHash == r.answerHash) revert NotAMismatch();
        _outcome[taskContract][tokenId][submissionId] = Outcome({kind: OUTCOME_REFUSED, referenceHash: referenceHash, decidedAt: uint64(block.timestamp)});
        emit ReferenceRevealed(taskContract, tokenId, submissionId, r.contentKey, referenceHash, referenceBytes);
        emit Refused(taskContract, tokenId, submissionId, r.fulfiller, REFUSED_MISMATCH);
        ITenderReads(taskContract).rejectFulfillment(tokenId, submissionId);
    }

    /// @notice Refuse a delivery that was not revealed before the reveal deadline, so that the slot
    ///         and the reward it reserves are released. Anyone may call, within the judgment window.
    function refuseUnrevealed(address taskContract, uint256 tokenId, uint256 submissionId) external {
        Config memory c = _config[taskContract][tokenId];
        if (c.commitDeadline == 0) revert NotConfigured();
        if (block.timestamp <= c.revealDeadline) revert RevealWindowOpen(c.revealDeadline);
        if (_reveal[taskContract][tokenId][submissionId].revealedAt != 0) revert AlreadyRevealed();
        Outcome memory o = _outcome[taskContract][tokenId][submissionId];
        if (o.kind != OUTCOME_NONE) revert AlreadyDecided(o.kind);
        ITaskTender8414.Submission memory s = ITaskTender8414(taskContract).submissionOf(tokenId, submissionId);
        if (s.status != ITaskTender8414.SubmissionStatus.Pending) revert NotPending();
        _outcome[taskContract][tokenId][submissionId] = Outcome({kind: OUTCOME_REFUSED, referenceHash: bytes32(0), decidedAt: uint64(block.timestamp)});
        emit Refused(taskContract, tokenId, submissionId, s.fulfiller, REFUSED_UNREVEALED);
        ITenderReads(taskContract).rejectFulfillment(tokenId, submissionId);
    }

    /// @dev The common part of the reference's reveal: the window, the reveal that exists, no
    ///      earlier decision, the reference that opens the commitment of the leaf.
    function _opened(address taskContract, uint256 tokenId, uint256 submissionId, bytes memory proof)
        private view returns (Reveal memory r, bytes32 referenceHash, bytes memory referenceBytes)
    {
        Config memory c = _config[taskContract][tokenId];
        if (c.commitDeadline == 0) revert NotConfigured();
        if (block.timestamp <= c.revealDeadline) revert RevealWindowOpen(c.revealDeadline);
        r = _reveal[taskContract][tokenId][submissionId];
        if (r.revealedAt == 0) revert NotRevealed();
        Outcome memory o = _outcome[taskContract][tokenId][submissionId];
        if (o.kind != OUTCOME_NONE) revert AlreadyDecided(o.kind);
        bytes32 salt;
        (referenceBytes, salt) = abi.decode(proof, (bytes, bytes32));
        bytes32 recomputed = keccak256(abi.encodePacked(referenceBytes, salt));
        if (recomputed != r.referenceCommitment) revert ReferenceNotOpened(r.referenceCommitment, recomputed);
        referenceHash = keccak256(referenceBytes);
    }

    // ------------------------------------------------------------------ reads

    function configOf(address taskContract, uint256 tokenId) external view returns (Config memory) {
        return _config[taskContract][tokenId];
    }

    function revealOf(address taskContract, uint256 tokenId, uint256 submissionId) external view returns (Reveal memory) {
        return _reveal[taskContract][tokenId][submissionId];
    }

    function outcomeOf(address taskContract, uint256 tokenId, uint256 submissionId) external view returns (Outcome memory) {
        return _outcome[taskContract][tokenId][submissionId];
    }

    /// @notice The commitment a worker submits as the result hash of its delivery.
    function commitmentOf(address taskContract, uint256 tokenId, bytes32 contentKey, address worker, bytes32 answerHash, bytes32 salt)
        public view returns (bytes32)
    {
        return keccak256(abi.encode(COMMIT_DOMAIN, block.chainid, taskContract, tokenId, contentKey, worker, answerHash, salt));
    }

    /// @notice A leaf of a committed set: the content key with the commitment to its reference.
    function unitLeaf(bytes32 contentKey, bytes32 referenceCommitment) public pure returns (bytes32) {
        return keccak256(abi.encodePacked(contentKey, referenceCommitment));
    }

    /// @notice ERC-165: this contract is a machine-settlement verifier of ERC-8414.
    function supportsInterface(bytes4 interfaceId) external pure returns (bool) {
        return interfaceId == type(ITaskVerifier8414).interfaceId || interfaceId == 0x01ffc9a7;
    }
}
