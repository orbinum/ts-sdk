/**
 * An amount as a plain decimal with no grouping, so it round-trips through
 * `parseAmount` and a numeric input; a negative amount keeps one leading minus.
 * `formatBalance` is the one for reading.
 */
export function formatAmountPlain(raw: bigint, decimals: number): string {
    const sign = raw < 0n ? '-' : '';
    const abs = raw < 0n ? -raw : raw;
    const base = 10n ** BigInt(decimals);
    const int = abs / base;
    const frac = (abs % base).toString().padStart(decimals, '0').replace(/0+$/, '');
    return sign + (frac ? `${int}.${frac}` : int.toString());
}
