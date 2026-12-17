/** `hex` with a `0x` prefix, added when missing. */
export function ensureHexPrefix(hex: string): string {
    return hex.startsWith('0x') ? hex : `0x${hex}`;
}
