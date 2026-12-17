import { keccak_256 } from '@noble/hashes/sha3.js';

/**
 * Whether a `0x` 20-byte address's letter case is its EIP-55 checksum. All-lowercase
 * and all-uppercase addresses carry no checksum and pass; a mixed-case one passes only
 * when each letter is uppercase exactly where the keccak-256 of the lowercase address
 * has a nibble of 8 or more, so a one-character typo in a checksummed address fails
 * instead of naming another account.
 */
export function hasValidEvmChecksum(address: string): boolean {
    const hex = address.slice(2);
    if (hex === hex.toLowerCase() || hex === hex.toUpperCase()) return true;
    const hash = keccak_256(new TextEncoder().encode(hex.toLowerCase()));
    for (let i = 0; i < 40; i++) {
        const char = hex[i]!;
        if (!/[a-fA-F]/.test(char)) continue;
        const nibble = (hash[i >> 1]! >> (i % 2 === 0 ? 4 : 0)) & 0x0f;
        if (nibble >= 8 !== (char === char.toUpperCase())) return false;
    }
    return true;
}
