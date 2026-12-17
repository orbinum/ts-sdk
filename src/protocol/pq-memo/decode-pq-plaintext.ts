import { DIGEST_BYTES, isCanonicalDigest, KOALA_BEAR_P } from '../../foundation/crypto';
import { toHex } from '../../foundation/encoding';
import type { PqNotePlaintext } from './pq-note-plaintext';

/**
 * The 68 bytes `value u128 LE ‖ asset u32 LE ‖ blinding (48)` as a note, or null when the
 * asset or the blinding is not a canonical field element: no note could hold them.
 */
export function decodePqPlaintext(bytes: Uint8Array): PqNotePlaintext | null {
    if (bytes.length !== 20 + DIGEST_BYTES) return null;
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
    const value = view.getBigUint64(0, true) | (view.getBigUint64(8, true) << 64n);
    const asset = view.getUint32(16, true);
    const blinding = bytes.subarray(20);
    if (asset >= KOALA_BEAR_P || !isCanonicalDigest(blinding)) return null;
    return { value, asset, blinding: toHex(blinding) };
}
