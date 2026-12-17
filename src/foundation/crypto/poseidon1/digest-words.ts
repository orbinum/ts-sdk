import { fromHex, isHexOfLength, toHex } from '../../encoding';
import { isCanonicalDigest } from '../field/is-canonical-digest';
import { DIGEST_BYTES, DIGEST_ELEMENTS } from './digest-size';

/**
 * A digest between its two forms: `0x` 48-byte hex (how the chain and its RPC carry
 * it) and 12 canonical elements (how Poseidon1 reads it), each a little-endian u32
 * word. `digestWords` throws on anything but a canonical digest; `wordsDigest` returns
 * lowercase hex.
 */
export function digestWords(hex: string): number[] {
    if (!isHexOfLength(hex, DIGEST_BYTES)) throw new RangeError('digest: expected 0x and 48 bytes');
    const bytes = fromHex(hex);
    if (!isCanonicalDigest(bytes)) throw new RangeError('digest: not canonical');
    const view = new DataView(bytes.buffer, bytes.byteOffset, DIGEST_BYTES);
    return Array.from({ length: DIGEST_ELEMENTS }, (_, i) => view.getUint32(4 * i, true));
}

export function wordsDigest(words: readonly number[]): string {
    if (words.length !== DIGEST_ELEMENTS) throw new RangeError('digest: 12 elements');
    const bytes = new Uint8Array(DIGEST_BYTES);
    const view = new DataView(bytes.buffer);
    words.forEach((w, i) => view.setUint32(4 * i, w, true));
    return toHex(bytes).toLowerCase();
}
