import { fromHex, isCanonicalDigest, isHexOfLength } from '../../../../../../foundation';

/**
 * A hidden owner as the pool takes it: `0x` 48-byte hex, a canonical digest and not
 * zero. Any other could never be spent, so the runtime refuses it before funds move.
 */
export function assertHiddenOwnerHex(value: string, field: string): void {
    if (!isHexOfLength(value, 48)) {
        throw new Error(`${field}: expected a 0x-prefixed 48-byte hex string`);
    }
    const bytes = fromHex(value);
    if (bytes.every((b) => b === 0) || !isCanonicalDigest(bytes)) {
        throw new Error(`${field}: not a non-zero canonical digest`);
    }
}
