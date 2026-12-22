import { DIGEST_BYTES } from '../../../foundation/crypto';
import { MERKLE_DEPTH } from '../geometry';
import { hashPair } from './hash-pair';

/**
 * The root of an empty subtree of height `level`, as the pallet's `zero_hash_at_level`:
 * the zero digest, hashed with itself once per level. Throws a `RangeError` past the
 * tree's depth.
 */
const ZEROS: readonly string[] = (() => {
    const z = ['0x' + '00'.repeat(DIGEST_BYTES)];
    for (let l = 1; l <= MERKLE_DEPTH; l++) z.push(hashPair(z[l - 1]!, z[l - 1]!));
    return z;
})();

export function zeroHash(level: number): string {
    const z = ZEROS[level];
    if (z === undefined) throw new RangeError(`no zero hash for level ${level}`);
    return z;
}
