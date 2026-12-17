/**
 * An amount from a decoded field (a bigint, a safe integer or decimal text of at most
 * 39 digits, u128's width); null otherwise, so a megabyte of digits never reaches
 * `BigInt`.
 */
export function readAmount(v: unknown): bigint | null {
    if (typeof v === 'bigint') return v;
    if (typeof v === 'number' && Number.isSafeInteger(v)) return BigInt(v);
    return typeof v === 'string' && /^\d{1,39}$/.test(v) ? BigInt(v) : null;
}
