/** Bytes as a `0x`-prefixed lowercase hex string. */
export function toHex(bytes: Uint8Array | number[]): string {
    return '0x' + Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}
