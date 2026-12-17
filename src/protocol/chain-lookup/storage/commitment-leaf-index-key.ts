import { COMMITMENT_TO_LEAF_INDEX_PREFIX } from './commitment-to-leaf-index-prefix';
import { poolStorageKey } from './pool-storage-key';

/**
 * The storage key of `commitmentHex` in `ShieldedPool.CommitmentToLeafIndex`: the
 * prefix, then `Blake2_128Concat` of the commitment's 48 raw bytes. Throws a
 * `TypeError` on anything but a 48-byte hex commitment.
 */
export function commitmentLeafIndexKey(commitmentHex: string): string {
    return poolStorageKey(COMMITMENT_TO_LEAF_INDEX_PREFIX, commitmentHex, 'commitmentLeafIndexKey');
}
