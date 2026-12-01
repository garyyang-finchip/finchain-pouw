// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.39;

import {IGenesisLedgerV2} from "../interfaces/IGenesisLedgerV2.sol";
import {IGenesisPolicyV2} from "../interfaces/IGenesisPolicyV2.sol";
import {ITaskTender8414} from "../external/ITaskTender8414.sol";
import {InferenceVerifierV1} from "./InferenceVerifierV1.sol";
import {MerkleV1} from "./MerkleV1.sol";
import {
    G1Facts, G1Extra, Entry, Permit, FactData, Profile, OP_CONFIRM_TENDER, UNIT_WHOLE, UNIT_NOT_MEMBER, UNIT_WRONG_ISSUER
} from "../TypesV2.sol";

/// @title  The module of the g1.inference profile on ledger v2: shows that a delivery is a member
///         of the profile version's committed set, whole, issued by a named demander and settled
///         by the profile's path, and records what the demander confirms (docs/production-service.md
///         7; docs/production-increment-1.md 5).
/// @notice Reads one ERC-8414 contract and one InferenceVerifierV1 and changes nothing in either.
///         As the module of g1.tender (`TenderAdapter8414V2`), it keeps facts and receipts apart,
///         accepts a confirmation from the tender's owner or from the one key the owner named in a
///         permit, reads its own caller and never the origin of the transaction. Beyond that module:
///
///         - a receipt exists only for a submission the verifier settled: one that was committed
///           before the deadline, revealed after it and matched the reference revealed after the
///           reveals. A submission a judge accepted by hand, or one settled by any other verifier,
///           is not of the profile and is refused here, whatever the tender says;
///         - the envelope's hash the demander confirms has to be the one the worker stated at the
///           reveal, so a count enters the ledger only as both sides stated it;
///         - the demander shows, with two proofs, that the content key is a member of the profile
///           version's committed set and that it is itself a demander the version names; the
///           module states the result as the receipt's unit, and the ledger applies its rules:
///           a whole unit takes the content key once, anything else earns nothing (reason 15) and
///           a later whole unit of a taken key names the receipt that took it (reason 14).
///
///         Which fixture set and which demanders the profile version commits to is the policy's
///         record (the version's roots); a tender's own committed set, held by the verifier, may be
///         a part of it. The two proofs are checked against the version's roots as they stand in
///         the epoch the receipt is recorded in.
contract InferenceModuleV1 {
    IGenesisLedgerV2 public immutable ledger;
    IGenesisPolicyV2 public immutable policy;
    ITaskTender8414 public immutable taskToken;
    InferenceVerifierV1 public immutable verifier;
    bytes32 public immutable profileKey;

    struct Proof {
        bytes32[] siblings;
        uint256 positions;
    }

    event InferenceFact(uint256 indexed tokenId, uint256 indexed submissionId, bytes32 factId, address recorder);
    event InferenceConfirmed(uint256 indexed tokenId, uint256 indexed submissionId, uint256 receiptId, uint8 ineligible,
        uint8 unit, bytes32 contentKey, address sender, bytes32 authorization);

    error NotSettled(uint256 tokenId, uint256 submissionId);
    error NotSettledByTheProfilePath(uint256 tokenId, uint256 submissionId, uint8 outcome);
    error EnvelopeNotTheWorkers(bytes32 confirmed, bytes32 revealed);
    error NotDemander(address caller, address owner);
    error NotOwnersPermit(address account, address owner);
    error ProfileDoesNotCountUnits();

    constructor(IGenesisLedgerV2 ledger_, IGenesisPolicyV2 policy_, ITaskTender8414 taskToken_, InferenceVerifierV1 verifier_, string memory profileName) {
        ledger = ledger_;
        policy = policy_;
        taskToken = taskToken_;
        verifier = verifier_;
        profileKey = keccak256(bytes(profileName));
    }

    /// @notice Record the settlement of a submission as a fact, whatever its path. Anyone may call.
    function recordFact(uint256 tokenId, uint256 submissionId) external returns (bytes32 factId) {
        ITaskTender8414.Submission memory s = _settled(tokenId, submissionId);
        ITaskTender8414.TenderTerms memory t = taskToken.tenderTermsOf(tokenId);
        FactData memory d;
        d.source = address(taskToken);
        d.tokenId = tokenId;
        d.submissionId = submissionId;
        d.fulfiller = s.fulfiller;
        d.owner = taskToken.ownerOf(tokenId);
        d.judge = taskToken.acceptanceAuthorityOf(tokenId);
        d.taskHash = _taskHash(tokenId, s.taskVersion);
        d.resultHash = s.resultHash;
        d.asset = t.asset;
        d.reward = t.rewardPerCompletion;
        d.deliveredAt = s.submittedAt;
        d.recorder = msg.sender;
        factId = ledger.recordFact(profileKey, d);
        emit InferenceFact(tokenId, submissionId, factId, msg.sender);
    }

    /// @notice What a confirmation states: the submission, the envelope's hash the worker stated,
    ///         the proof that the content key is in the profile version's committed set and the
    ///         proof that the demander is one the version names.
    struct Confirmation {
        uint256 tokenId;
        uint256 submissionId;
        bytes32 envelopeHash;
        Proof unitProof;
        Proof issuerProof;
    }

    /// @notice Confirm one submission of a tender the caller owns, settled by the profile's path.
    function confirm(Confirmation calldata c) external returns (uint256 receiptId, uint8 ineligible) {
        address owner = taskToken.ownerOf(c.tokenId);
        if (msg.sender != owner) revert NotDemander(msg.sender, owner);
        return _confirm(c, owner, Entry({sender: msg.sender, authorization: bytes32(0)}));
    }

    /// @notice The same as the delegate named in `permit`, for a tender that `permit.account` owns.
    function confirmFor(Permit calldata permit, bytes calldata signature, Confirmation calldata c)
        external returns (uint256 receiptId, uint8 ineligible)
    {
        address owner = taskToken.ownerOf(c.tokenId);
        if (permit.account != owner) revert NotOwnersPermit(permit.account, owner);
        bytes32 digest = ledger.checkPermit(permit, signature, msg.sender, OP_CONFIRM_TENDER);
        return _confirm(c, owner, Entry({sender: msg.sender, authorization: digest}));
    }

    function _confirm(Confirmation calldata c, address owner, Entry memory entry) private returns (uint256 receiptId, uint8 ineligible) {
        ITaskTender8414.Submission memory s = _settled(c.tokenId, c.submissionId);
        InferenceVerifierV1.Reveal memory r = _revealOfSettled(c.tokenId, c.submissionId, c.envelopeHash);
        uint8 unit = _unitOf(c, owner, r);
        G1Facts memory f = _facts(c.tokenId, c.submissionId, owner, s, r.answerHash);
        G1Extra memory x;
        x.envelopeHash = c.envelopeHash;
        x.contentKey = r.contentKey;
        x.unit = unit;
        (receiptId, ineligible) = ledger.recordG1(profileKey, f, x, entry);
        emit InferenceConfirmed(c.tokenId, c.submissionId, receiptId, ineligible, unit, r.contentKey, entry.sender, entry.authorization);
    }

    /// @dev The verifier's record of the submission: settled by the profile's path, with the
    ///      envelope the worker stated.
    function _revealOfSettled(uint256 tokenId, uint256 submissionId, bytes32 envelopeHash)
        private view returns (InferenceVerifierV1.Reveal memory r)
    {
        InferenceVerifierV1.Outcome memory o = verifier.outcomeOf(address(taskToken), tokenId, submissionId);
        if (o.kind != verifier.OUTCOME_SETTLED()) revert NotSettledByTheProfilePath(tokenId, submissionId, o.kind);
        r = verifier.revealOf(address(taskToken), tokenId, submissionId);
        if (r.envelopeHash != envelopeHash) revert EnvelopeNotTheWorkers(envelopeHash, r.envelopeHash);
    }

    /// @dev What the delivery is under the profile version of the current epoch: a whole unit, not
    ///      a member, or issued by a demander the version does not name.
    function _unitOf(Confirmation calldata c, address owner, InferenceVerifierV1.Reveal memory r) private view returns (uint8) {
        Profile memory p = policy.activeProfile(profileKey, policy.currentEpoch());
        if (!p.countsUnits) revert ProfileDoesNotCountUnits();
        if (!MerkleV1.verify(p.unitSetRoot, verifier.unitLeaf(r.contentKey, r.referenceCommitment), c.unitProof.siblings, c.unitProof.positions)) return UNIT_NOT_MEMBER;
        if (!MerkleV1.verify(p.issuerSetRoot, issuerLeaf(owner), c.issuerProof.siblings, c.issuerProof.positions)) return UNIT_WRONG_ISSUER;
        return UNIT_WHOLE;
    }

    function _facts(uint256 tokenId, uint256 submissionId, address owner, ITaskTender8414.Submission memory s, bytes32 answerHash)
        private view returns (G1Facts memory f)
    {
        ITaskTender8414.TenderTerms memory t = taskToken.tenderTermsOf(tokenId);
        f.source = address(taskToken);
        f.tokenId = tokenId;
        f.submissionId = submissionId;
        f.worker = s.fulfiller;
        f.demander = owner;
        f.judge = taskToken.acceptanceAuthorityOf(tokenId);
        f.inputHash = _taskHash(tokenId, s.taskVersion);
        f.outputHash = answerHash;
        f.asset = t.asset;
        f.reward = t.rewardPerCompletion;
        f.deliveredAt = s.submittedAt;
    }

    /// @notice A leaf of the issuer set: the demander's address, ABI-encoded.
    function issuerLeaf(address demander) public pure returns (bytes32) {
        return keccak256(abi.encode(demander));
    }

    function _settled(uint256 tokenId, uint256 submissionId) private view returns (ITaskTender8414.Submission memory s) {
        s = taskToken.submissionOf(tokenId, submissionId);
        if (s.status != ITaskTender8414.SubmissionStatus.Accepted) revert NotSettled(tokenId, submissionId);
    }

    /// @dev The task as cited by the submission; zero when the binding has moved on since.
    function _taskHash(uint256 tokenId, uint64 taskVersion) private view returns (bytes32) {
        ITaskTender8414.TaskBinding memory b = taskToken.taskOf(tokenId);
        return b.version == taskVersion ? b.taskHash : bytes32(0);
    }
}
