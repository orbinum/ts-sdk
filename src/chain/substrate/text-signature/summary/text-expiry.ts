/**
 * The `expires:` value of a SCALE `Era` (`CheckMortality`): `never`, or `within
 * {period} blocks` of the block it was signed against. Null for bytes that are no era,
 * as the runtime then shows neither expiry, nonce nor tip.
 */
export function textExpiry(era: Uint8Array): string | null {
    if (era[0] === 0) return 'never';
    if (era.length < 2) return null;
    const encoded = (era[0] ?? 0) | ((era[1] ?? 0) << 8);
    const period = 2 << (encoded % 16);
    const phase = (encoded >> 4) * Math.max(period >> 12, 1);
    return period >= 4 && phase < period ? `within ${period} blocks` : null;
}
