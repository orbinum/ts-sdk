import { U128_MAX } from '../../../../protocol/bound/fields/ints';

/** A `u128` the node answered, as a bigint: anything that is not an integer in range is refused, never coerced, so a faulty node cannot hand back a negative or oversized fee. */
export function u128FromNode(raw: unknown, what: string): bigint {
    const value =
        typeof raw === 'bigint'
            ? raw
            : typeof raw === 'number' && Number.isSafeInteger(raw)
              ? BigInt(raw)
              : typeof raw === 'string' && /^\d{1,39}$/.test(raw)
                ? BigInt(raw)
                : null;
    if (value === null || value < 0n || value > U128_MAX) {
        throw new Error(`${what}: the node did not answer a u128`);
    }
    return value;
}
