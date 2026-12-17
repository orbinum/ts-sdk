import { DIGEST_BYTES, isCanonicalDigest } from '../../../../foundation/crypto';

/** Throws unless `bytes` is a call digest: 48 bytes, a non-zero canonical digest. */
export function assertCallDigest(bytes: Uint8Array, where: string): void {
    if (!(bytes instanceof Uint8Array) || bytes.length !== DIGEST_BYTES) {
        throw new Error(`${where}: a call digest is ${DIGEST_BYTES} bytes`);
    }
    if (bytes.every((b) => b === 0) || !isCanonicalDigest(bytes)) {
        throw new Error(`${where}: not a non-zero canonical digest`);
    }
}
