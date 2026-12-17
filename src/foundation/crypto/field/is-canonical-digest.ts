import { KOALA_BEAR_P } from './koala-bear-p';

/**
 * Whether `bytes` is a digest with exactly one encoding: 48 bytes, each little-endian
 * u32 word below `KOALA_BEAR_P`. The runtime refuses any other, so `n` and `n + p`
 * never name the same note twice.
 */
export function isCanonicalDigest(bytes: Uint8Array): boolean {
    if (!(bytes instanceof Uint8Array) || bytes.length !== 48) return false;
    const view = new DataView(bytes.buffer, bytes.byteOffset, 48);
    for (let i = 0; i < 48; i += 4) {
        if (view.getUint32(i, true) >= KOALA_BEAR_P) return false;
    }
    return true;
}
