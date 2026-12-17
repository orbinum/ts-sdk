/** A `0x` hex number as decimal text; `'0'` when it does not parse. */
export function hexToDecimalStr(hex: string): string {
    try {
        return BigInt(hex).toString();
    } catch {
        return '0';
    }
}
