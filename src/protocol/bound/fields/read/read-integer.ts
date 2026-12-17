/**
 * A whole number from a decoded field (a safe integer, a bigint in range, or decimal
 * text); null otherwise. Never `Number(v)`, which reads `''`, `true`, `[7]` or `'0x10'`
 * as numbers and would turn junk into pool 0 or a deadline.
 */
export function readInteger(v: unknown): number | null {
    if (typeof v === 'number') return Number.isSafeInteger(v) ? v : null;
    if (typeof v === 'bigint') {
        return v >= BigInt(Number.MIN_SAFE_INTEGER) && v <= BigInt(Number.MAX_SAFE_INTEGER)
            ? Number(v)
            : null;
    }
    if (typeof v !== 'string' || !/^\d{1,15}$/.test(v)) return null;
    return Number(v);
}
