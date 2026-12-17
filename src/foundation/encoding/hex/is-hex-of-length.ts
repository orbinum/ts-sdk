/**
 * Whether `value` is a `0x`-prefixed hex string of exactly `byteLen` bytes.
 *
 * A total predicate for values that crossed a trust boundary (a decoded payment proof, an
 * indexer response, a pasted string): it answers instead of throwing, so the caller
 * can drop the value. Use `fromHex` when a throw is the right answer. A `byteLen` that
 * is not a whole, non-negative number matches nothing.
 */
export function isHexOfLength(value: unknown, byteLen: number): value is string {
    return (
        Number.isSafeInteger(byteLen) &&
        byteLen >= 0 &&
        typeof value === 'string' &&
        value.length === 2 + byteLen * 2 &&
        /^0x[0-9a-fA-F]*$/.test(value)
    );
}
