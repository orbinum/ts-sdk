import { isCanonicalDigestHex } from '../../../foundation/crypto';

/**
 * `value` as the tree compares it, lowercase: throws a `RangeError` unless it is `0x`
 * and a canonical 48-byte digest. A word at or above the prime would name another node
 * once reduced, so it is refused rather than hashed.
 */
export function assertDigest(value: string, what: string): string {
    if (!isCanonicalDigestHex(value)) throw new RangeError(`${what} is not a canonical digest`);
    return value.toLowerCase();
}
