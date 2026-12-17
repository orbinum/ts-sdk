import { COMMITMENT_MEMOS_PREFIX } from './commitment-memos-prefix';
import { poolStorageKey } from './pool-storage-key';

/**
 * The storage key of `commitmentHex` in `ShieldedPool.CommitmentMemos`, where the
 * runtime keeps the memo the note was created with: written once with the leaf and
 * never replaced. Throws a `TypeError` on anything but a 48-byte hex commitment.
 */
export function commitmentMemoKey(commitmentHex: string): string {
    return poolStorageKey(COMMITMENT_MEMOS_PREFIX, commitmentHex, 'commitmentMemoKey');
}
