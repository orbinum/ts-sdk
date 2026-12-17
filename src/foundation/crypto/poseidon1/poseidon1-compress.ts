import { DIGEST_ELEMENTS } from './digest-size';
import { poseidon1Permute } from './poseidon1-permute';

/**
 * The protocol's 2-to-1 compression, `C(l, r) = Poseidon1([l ‖ r])[0..12]`: Plonky3's
 * `TruncatedPermutation`, over digests of 12 canonical elements.
 */
export function poseidon1Compress(left: readonly number[], right: readonly number[]): number[] {
    if (left.length !== DIGEST_ELEMENTS || right.length !== DIGEST_ELEMENTS) {
        throw new RangeError('poseidon1: a digest is 12 elements');
    }
    return poseidon1Permute([...left, ...right]).slice(0, DIGEST_ELEMENTS);
}
