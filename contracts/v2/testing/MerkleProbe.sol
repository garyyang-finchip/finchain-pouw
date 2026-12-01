// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.39;

import {MerkleV1} from "../inference/MerkleV1.sol";

/// @notice Exposes the Merkle scheme of the inference contracts to the tests, so that the client's
///         proofs are held against the contracts' verification. Not part of the protocol.
contract MerkleProbe {
    function verify(bytes32 root, bytes32 leaf, bytes32[] calldata siblings, uint256 positions) external pure returns (bool) {
        return MerkleV1.verify(root, leaf, siblings, positions);
    }
}
