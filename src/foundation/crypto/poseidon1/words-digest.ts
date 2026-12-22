import { toHex } from '../../encoding';
import { DIGEST_BYTES, DIGEST_ELEMENTS } from './digest-size';

/** 12 KoalaBear elements as the digest's `0x` 48-byte lowercase hex, each a little-endian u32 word: `digestWords` read back. */
export function wordsDigest(words: readonly number[]): string {
    if (words.length !== DIGEST_ELEMENTS) throw new RangeError('digest: 12 elements');
    const bytes = new Uint8Array(DIGEST_BYTES);
    const view = new DataView(bytes.buffer);
    words.forEach((w, i) => view.setUint32(4 * i, w, true));
    return toHex(bytes).toLowerCase();
}
