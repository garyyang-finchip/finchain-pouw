// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.39;

/// @notice Stands in for a FOGA Cell Account (revision 3) in the tests of the cell adapter
///         (specs/cell-adapter/1): the operator views the readiness check reads, the operator's
///         allow-list of (target, selector) pairs, and `execute`, which the owner or an allowed
///         operator makes the account send. Values are what a test sets; no FOGA build product is
///         used here, and the published account is checked apart, outside this repository. Not
///         part of the protocol.
contract MockFogaCellAccount {
    uint256 public ACCOUNT_VERSION = 3;
    address public owner;
    address public operator;
    address public guardian;
    uint64 public operatorValidUntil;
    uint256 public operatorDailyValueCap;
    mapping(address => mapping(bytes4 => bool)) private _allowed;

    constructor(address owner_, address operator_, address guardian_) {
        owner = owner_;
        operator = operator_;
        guardian = guardian_;
    }

    receive() external payable {}

    function setRevision(uint256 revision) external { ACCOUNT_VERSION = revision; }
    function setOperator(address operator_) external { operator = operator_; }
    function setOperatorValidUntil(uint64 until) external { operatorValidUntil = until; }
    function setOperatorDailyValueCap(uint256 cap) external { operatorDailyValueCap = cap; }
    function setOperatorAllowed(address target, bytes4 selector, bool allowed) external { _allowed[target][selector] = allowed; }

    function operatorAllowed(address target, bytes4 selector) external view returns (bool) {
        return _allowed[target][selector];
    }

    /// The account's own call: the owner at any time; the operator while its validity holds, for
    /// an allowed pair, with no value (the daily cap is not modelled here beyond refusing value).
    function execute(address target, uint256 value, bytes calldata data) external payable returns (bytes memory) {
        if (msg.sender != owner) {
            require(msg.sender == operator, "not the owner or the operator");
            require(operatorValidUntil == 0 || block.timestamp < operatorValidUntil, "operator expired");
            require(data.length >= 4 && _allowed[target][bytes4(data[:4])], "operator not allowed");
            require(value <= operatorDailyValueCap, "over the operator's cap");
        }
        (bool ok, bytes memory out) = target.call{value: value}(data);
        if (!ok) assembly { revert(add(out, 32), mload(out)) }
        return out;
    }
}
