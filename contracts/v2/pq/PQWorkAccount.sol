// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.39;

/// @notice The ERC-7913 verifier interface, the one function the account calls.
interface IERC7913SignatureVerifier {
    function verify(bytes calldata key, bytes32 hash, bytes calldata signature) external view returns (bytes4);
}

/// @title PQWorkAccount
/// @notice The contract account of the PQ-3 rehearsal (docs/pq3.md): a party of PoUW whose address
///         stays fixed while the scheme that authorizes it changes. It is the worker the ledger
///         records, the fulfiller of its ERC-8414 submissions, and the payee of their rewards; no
///         key is any of these. The account acts through one entry, `execute`, which anyone may
///         send: the sender only relays, and the authority is the signature inside, checked against
///         the account's credential.
///
///         The credential is an ERC-7913 signer: 20 bytes are an ECDSA address (secp256k1, low s);
///         more are the address of an ERC-7913 verifier followed by the key that verifier reads -
///         for ETHFALCON, ZKNOX_ethfalcon and the 20-byte pointer its `setKey` returned. Each change
///         of credential raises the generation, and every signature is over the generation, so an
///         authorization signed under one credential is void under any later one, used or not.
///
///         The signed digest is EIP-712: domain "PQWorkAccount", version "1", the chain id and this
///         account; the message the generation, the nonce, the call's target, value and data, and a
///         deadline. A credential changes only by the account's own call, so only through `execute`
///         under the current credential. There is no recovery path: a lost key strands the account.
///         Not part of the PoUW protocol; nothing of the protocol depends on it.
contract PQWorkAccount {
    bytes32 private constant DOMAIN_TYPEHASH =
        keccak256("EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)");
    bytes32 private constant NAME_HASH = keccak256("PQWorkAccount");
    bytes32 private constant VERSION_HASH = keccak256("1");
    bytes32 public constant EXECUTE_TYPEHASH = keccak256(
        "Execute(uint64 generation,uint256 nonce,address target,uint256 value,bytes data,uint64 deadline)"
    );
    bytes4 private constant ERC7913_VALID = IERC7913SignatureVerifier.verify.selector;
    uint256 private constant SECP256K1_HALF_N = 0x7FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF5D576E7357A4501DDFE92F46681B20A0;

    /// @notice The credential's generation: 1 at creation, raised by each change.
    uint64 public generation;
    /// @notice The nonce the next `execute` signs; each executed call uses one.
    uint256 public nonce;
    bytes private _signer;

    event Executed(uint256 indexed nonce, uint64 indexed generation, address indexed target, uint256 value, bytes32 dataHash,
        address relayer, uint256 verificationGas);
    event CredentialChanged(uint64 indexed generation, bytes signer);

    error Expired(uint64 deadline);
    error BadSignature();
    error BadSigner();
    error NotSelf();
    error CallFailed(bytes data);

    constructor(bytes memory signer_) {
        _setSigner(signer_);
    }

    receive() external payable {}

    /// @notice The current credential, as ERC-7913 signer bytes.
    function signer() external view returns (bytes memory) {
        return _signer;
    }

    function domainSeparator() public view returns (bytes32) {
        return keccak256(abi.encode(DOMAIN_TYPEHASH, NAME_HASH, VERSION_HASH, block.chainid, address(this)));
    }

    /// @notice The digest that authorizes the call: under the current generation and with the next
    ///         nonce, it is what `execute` checks.
    function digestOf(uint64 generation_, uint256 nonce_, address target, uint256 value, bytes calldata data, uint64 deadline)
        public view returns (bytes32)
    {
        bytes32 structHash = keccak256(abi.encode(EXECUTE_TYPEHASH, generation_, nonce_, target, value, keccak256(data), deadline));
        return keccak256(abi.encodePacked("\x19\x01", domainSeparator(), structHash));
    }

    /// @notice Make one call as the account, under a signature of the current credential over the
    ///         current generation and nonce. Anyone may send it. The nonce is used before the call.
    function execute(address target, uint256 value, bytes calldata data, uint64 deadline, bytes calldata signature)
        external returns (bytes memory result)
    {
        if (block.timestamp > deadline) revert Expired(deadline);
        uint256 n = nonce;
        uint64 g = generation;
        bytes32 digest = digestOf(g, n, target, value, data, deadline);
        uint256 before = gasleft();
        if (!_valid(digest, signature)) revert BadSignature();
        uint256 verificationGas = before - gasleft();
        nonce = n + 1;
        emit Executed(n, g, target, value, keccak256(data), msg.sender, verificationGas);
        bool ok;
        (ok, result) = target.call{value: value}(data);
        if (!ok) revert CallFailed(result);
    }

    /// @notice Replace the credential. Only the account itself, so only through `execute` under
    ///         the credential it replaces.
    function changeCredential(bytes calldata signer_) external {
        if (msg.sender != address(this)) revert NotSelf();
        _setSigner(signer_);
    }

    function _setSigner(bytes memory signer_) private {
        if (signer_.length == 20) {
            if (address(bytes20(signer_)) == address(0)) revert BadSigner();
        } else {
            if (signer_.length <= 20) revert BadSigner();
            if (address(bytes20(signer_)).code.length == 0) revert BadSigner();
        }
        _signer = signer_;
        uint64 g = generation + 1;
        generation = g;
        emit CredentialChanged(g, signer_);
    }

    function _valid(bytes32 digest, bytes calldata signature) private view returns (bool) {
        bytes memory s = _signer;
        if (s.length == 20) return _validEcdsa(address(bytes20(s)), digest, signature);
        address verifier = address(bytes20(s));
        bytes memory key = new bytes(s.length - 20);
        for (uint256 i = 0; i < key.length; i++) key[i] = s[i + 20];
        (bool ok, bytes memory ret) =
            verifier.staticcall(abi.encodeCall(IERC7913SignatureVerifier.verify, (key, digest, signature)));
        return ok && ret.length == 32 && bytes32(ret) == bytes32(ERC7913_VALID);
    }

    function _validEcdsa(address expected, bytes32 digest, bytes calldata signature) private pure returns (bool) {
        if (signature.length != 65) return false;
        bytes32 r = bytes32(signature[0:32]);
        bytes32 sv = bytes32(signature[32:64]);
        uint8 v = uint8(signature[64]);
        if (uint256(sv) > SECP256K1_HALF_N || (v != 27 && v != 28)) return false;
        address got = ecrecover(digest, v, r, sv);
        return got != address(0) && got == expected;
    }
}
