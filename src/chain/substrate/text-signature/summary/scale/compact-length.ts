/** Bytes taken by the SCALE compact integer at the start of `bytes`. */
export function compactLength(bytes: Uint8Array): number {
    const first = bytes[0] ?? 0;
    const mode = first & 0b11;
    return mode === 3 ? (first >> 2) + 5 : 1 << mode;
}
