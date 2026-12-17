/** Whether `value` is a decimal integer or a `0x` integer that `BigInt` reads as written. */
export function isBigIntLikeInteger(value: string): boolean {
    return /^-?\d+$/.test(value) || /^0[xX][0-9a-fA-F]+$/.test(value);
}
