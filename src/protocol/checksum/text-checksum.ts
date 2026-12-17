import { sha256 } from '@noble/hashes/sha2.js';
import { toHex } from '../../foundation/encoding';

/**
 * The checksum an `orbproof1:` string ends with: the
 * first 4 bytes of SHA-256 over everything before it, as 8 hex characters. Unkeyed,
 * so it catches a corrupted paste and nothing more.
 */
export function textChecksum(body: string): string {
    return toHex(sha256(new TextEncoder().encode(body)).slice(0, 4)).slice(2);
}
