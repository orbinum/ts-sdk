/** A `Perbill` (parts per 10^9) as a percentage without trailing zeros: `12.5%`. */
export function formatPercent(parts: number): string {
    const fraction = String(parts % 10_000_000)
        .padStart(7, '0')
        .replace(/0+$/, '');
    return `${Math.floor(parts / 10_000_000)}${fraction ? `.${fraction}` : ''}%`;
}
