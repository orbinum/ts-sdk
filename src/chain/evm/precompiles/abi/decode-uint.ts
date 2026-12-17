/** A big-endian uint256 read from the 32 bytes at `offset`. */
export function decodeUint(data: Uint8Array, offset = 0): bigint {
    let result = 0n;
    for (let i = 0; i < 32; i++) {
        result = (result << 8n) | BigInt(data[offset + i] ?? 0);
    }
    return result;
}
