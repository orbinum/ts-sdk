/**
 * Decodes hex, with or without `0x`, to bytes.
 *
 * Refuses an odd length and any non-hex character up front: `parseInt(_, 16)` reads
 * a valid prefix and drops the rest, so near-hex from an untrusted source would
 * otherwise decode into attacker-chosen bytes instead of failing. The error never
 * quotes the input: it may be a secret, and its length is unbounded.
 */
export function fromHex(hex: string): Uint8Array {
    const clean = hex.startsWith('0x') ? hex.slice(2) : hex;
    if (clean.length % 2 !== 0) {
        throw new Error(`Invalid hex string — odd length (${clean.length} digits)`);
    }
    if (!/^[0-9a-fA-F]*$/.test(clean)) {
        throw new Error('Invalid hex string — non-hex characters');
    }
    const bytes = new Uint8Array(clean.length / 2);
    for (let i = 0; i < bytes.length; i++) {
        bytes[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
    }
    return bytes;
}
