/**
 * A u128 value as five limbs of 26 bits (the top one holds 24), as the AIRs range-check
 * it. Throws on anything that is not an integer in `[0, 2^128)`.
 */
const LIMB_BITS = 26n;
const LIMB_MASK = (1n << LIMB_BITS) - 1n;

export function valueLimbs(value: bigint): number[] {
    if (typeof value !== 'bigint' || value < 0n || value >= 1n << 128n) {
        throw new RangeError('note value: expected 0..2^128-1');
    }
    return Array.from({ length: 5 }, (_, i) =>
        Number((value >> (LIMB_BITS * BigInt(i))) & LIMB_MASK)
    );
}
