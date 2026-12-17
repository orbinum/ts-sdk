const MASK = (1n << 64n) - 1n;

/**
 * A 256-bit unsigned value as the runtime's `U256` takes it through polkadot-api: four
 * u64 limbs, least significant first. Throws for a negative value or one past 2^256 - 1.
 */
export function u256Limbs(value: bigint): [bigint, bigint, bigint, bigint] {
    if (value < 0n || value >> 256n !== 0n) {
        throw new Error(`u256Limbs: ${value} is not a 256-bit unsigned value`);
    }
    return [value & MASK, (value >> 64n) & MASK, (value >> 128n) & MASK, (value >> 192n) & MASK];
}
