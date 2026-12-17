/** An integer amount in its smallest unit as a decimal string with every fraction digit, bigint only. */
export function bigintFormatUnits(value: bigint, decimals: number): string {
    const negative = value < 0n;
    const abs = negative ? -value : value;
    const divider = 10n ** BigInt(decimals);
    const fracStr = (abs % divider).toString().padStart(decimals, '0');
    return (negative ? '-' : '') + (abs / divider).toString() + '.' + fracStr;
}
