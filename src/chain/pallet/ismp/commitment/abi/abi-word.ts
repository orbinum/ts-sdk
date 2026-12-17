const WORD_LIMIT = 1n << 256n;

/**
 * An ABI word: 32 bytes, big-endian, left-padded. A value outside `[0, 2^256)`, or a
 * number that is not a safe non-negative integer, throws: wrapping it would hash a
 * different request than the one given.
 */
export function abiWord(value: bigint | number): Uint8Array {
    if (typeof value === 'number' && !(Number.isSafeInteger(value) && value >= 0))
        throw new RangeError('abiWord: not a non-negative safe integer');
    let n = BigInt(value);
    if (n < 0n || n >= WORD_LIMIT) throw new RangeError('abiWord: value does not fit in 32 bytes');
    const out = new Uint8Array(32);
    for (let i = 31; i >= 0 && n > 0n; i--) {
        out[i] = Number(n & 0xffn);
        n >>= 8n;
    }
    return out;
}
