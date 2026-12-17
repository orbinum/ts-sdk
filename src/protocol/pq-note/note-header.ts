import { DIGEST_ELEMENTS, KOALA_BEAR_P } from '../../foundation/crypto';
import { NOTE_TAGS } from './note-tags';
import { valueLimbs } from './value-limbs';

/**
 * A note's header block, `[NOTE, v0..v4, asset, 0, …, 0]`, 12 elements: every element
 * after the asset is zero, as the AIR requires. The asset id must be a canonical
 * element, or it would name another asset once reduced.
 */
export function noteHeader(value: bigint, assetId: number): number[] {
    if (!Number.isInteger(assetId) || assetId < 0 || assetId >= KOALA_BEAR_P) {
        throw new RangeError('note asset: expected a canonical u32 below the KoalaBear prime');
    }
    const header = [NOTE_TAGS.note, ...valueLimbs(value), assetId];
    return [...header, ...Array.from({ length: DIGEST_ELEMENTS - header.length }, () => 0)];
}
