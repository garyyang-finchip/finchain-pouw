// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.39;

/// @notice A fulfiller for the tests whose address does not take a pushed payout: its receive
///         hook spends more gas than ERC-8414's push path forwards, so an acceptance credits the
///         bounty in the tender contract, and the pull path, which forwards all gas, pays it out.
///         Not part of the protocol.
contract GreedyReceiver {
    address public immutable owner;
    uint256[16] private slots;
    uint256 public received;

    constructor(address owner_) {
        owner = owner_;
    }

    function execute(address target, uint256 value, bytes calldata data) external returns (bytes memory ret) {
        require(msg.sender == owner, "not the owner");
        bool ok;
        (ok, ret) = target.call{value: value}(data);
        require(ok, "call failed");
    }

    receive() external payable {
        for (uint256 i = 0; i < 16; i++) slots[i] = block.number + i + 1; // sixteen fresh stores: above the push budget
        received += msg.value;
    }
}
