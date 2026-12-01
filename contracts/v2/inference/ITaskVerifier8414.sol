// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.39;

/// @notice The machine-settlement verifier interface of ERC-8414 (TASK-KERNEL v3.0), v2's own copy
///         with its compiler (the vendor's file says ^0.8.24). The interface id is a function of the
///         one function's signature and is the same in both copies; a test holds that.
interface ITaskVerifier8414 {
    function verifyFulfillment(
        address taskContract,
        uint256 tokenId,
        uint256 submissionId,
        address fulfiller,
        bytes32 resultHash,
        bytes calldata proof
    ) external returns (bool);
}
