/** A u64 request field (nonce, height, timeout), checked before it becomes an ABI word. */
const U64_LIMIT = 1n << 64n;

export function u64Word(value: bigint): bigint {
    if (typeof value !== 'bigint' || value < 0n || value >= U64_LIMIT)
        throw new RangeError('ISMP request: a u64 field is out of range');
    return value;
}
