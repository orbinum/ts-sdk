/**
 * An unsigned integer as RLP carries it: big-endian with no leading zero byte, and
 * zero as the empty string. `0x00` for zero would be a different, non-canonical
 * encoding, which nodes reject. Anything but a bigint in `[0, 2^bits)` (256 by
 * default) throws, naming `where`: an oversized field would serialise into a
 * transaction no node accepts, or one that means something else.
 */
export function quantityBytes(value: bigint, where: string, bits = 256): Uint8Array {
    if (typeof value !== 'bigint' || value < 0n || value >= 1n << BigInt(bits)) {
        throw new Error(`${where}: expected an integer in [0, 2^${bits}), got ${String(value)}`);
    }
    const bytes: number[] = [];
    for (let rest = value; rest > 0n; rest >>= 8n) bytes.unshift(Number(rest & 0xffn));
    return Uint8Array.from(bytes);
}
