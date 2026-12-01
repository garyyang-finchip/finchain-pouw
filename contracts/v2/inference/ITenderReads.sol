// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.39;

import {ITaskTender8414} from "../external/ITaskTender8414.sol";

/// @notice What the profile's verifier reads and calls on an ERC-8414 tender contract beyond the
///         read surface of ITaskTender8414: the count of submissions (to refuse a configuration
///         once a delivery exists) and the judged rejection (the verifier is the tender's acceptance
///         authority and is the only one that may reject). ITaskTender8414 is frozen and not
///         changed; this interface is the verifier's own.
interface ITenderReads is ITaskTender8414 {
    function submissionCountOf(uint256 tokenId) external view returns (uint256);
    function rejectFulfillment(uint256 tokenId, uint256 submissionId) external;
}
