import { DIGEST_BYTES, isCanonicalDigest } from '../../../../foundation/crypto';
import type { HiddenOwner } from './hidden-owner';

/** Throws unless `bytes` is a canonical digest and not zero, as the runtime requires of a hidden owner. */
export function assertHiddenOwner(bytes: HiddenOwner, where: string): void {
    if (!(bytes instanceof Uint8Array) || bytes.length !== DIGEST_BYTES) {
        throw new Error(`${where}: expected 48 bytes`);
    }
    if (bytes.every((b) => b === 0) || !isCanonicalDigest(bytes)) {
        throw new Error(`${where}: not a non-zero canonical digest`);
    }
}
