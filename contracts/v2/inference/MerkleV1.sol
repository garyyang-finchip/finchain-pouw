// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.39;

/// @title  The Merkle scheme of the g1.inference fixture sets (specs/g1.inference/1/commitments.md).
/// @notice The root of a set is built from its leaves sorted as byte strings, then level by level:
///         the node of two neighbours is keccak256(left ‖ right) in their order, and a node without
///         a neighbour is carried up unchanged. A proof is the list of siblings from the leaf up and
///         a bit per sibling that says on which side it stands: bit i set means the i-th sibling is
///         the left one. A level where the node was carried up has no entry. The scheme is the one
///         of the client (`client/lib/inference/task.js`, `fixtureRoot`); the two are tested against
///         each other. One leaf alone is its own root.
library MerkleV1 {
    function verify(bytes32 root, bytes32 leaf, bytes32[] calldata siblings, uint256 positions) internal pure returns (bool) {
        bytes32 node = leaf;
        for (uint256 i = 0; i < siblings.length; i++) {
            bytes32 s = siblings[i];
            node = (positions >> i) & 1 == 1 ? keccak256(abi.encodePacked(s, node)) : keccak256(abi.encodePacked(node, s));
        }
        return node == root;
    }
}
