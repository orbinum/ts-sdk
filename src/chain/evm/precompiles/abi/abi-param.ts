/**
 * The ABI types the precompile calls use: `shield(uint32, bytes, bytes)` and the
 * Balances precompile's `bytes32` recipients. `uint` (uint32 or uint256) is right-aligned in its slot,
 * `bytes32` is exactly 32 bytes, left-aligned; both are static, one 32-byte head slot.
 * `bytes` is dynamic: an offset in the head, its content in the tail.
 */
export type AbiParam =
    | { type: 'uint'; value: bigint }
    | { type: 'bytes32'; value: Uint8Array }
    | { type: 'bytes'; value: Uint8Array };
