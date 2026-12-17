/**
 * A JSON-RPC hex quantity as a number. The `0x` prefix is required (either case of
 * the `x`), as the JSON-RPC spec writes every quantity: bare digits are as likely
 * decimal as hex, and reading `"10"` as 16 would be a silent wrong answer.
 *
 * Throws rather than answering `NaN` or a wrong value: a bare `parseInt` reads
 * `"0x12zz"` as 18, and a quantity past 2^53 would lose precision silently.
 */
export function hexToNumber(hex: string): number {
    if (typeof hex !== 'string' || !/^0x[0-9a-fA-F]{1,64}$/i.test(hex)) {
        throw new Error(`Invalid hex quantity: "${String(hex).slice(0, 80)}"`);
    }
    const value = Number(BigInt('0x' + hex.slice(2)));
    if (!Number.isSafeInteger(value)) {
        throw new Error(`Hex quantity exceeds safe integer range: "${hex}"`);
    }
    return value;
}
