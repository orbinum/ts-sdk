import { fromHex, toHex } from '../../../foundation/encoding';
import { encodeCommitmentMemo } from './encode-commitment-memo';

/**
 * The memo a `state_getStorage` answer for `ShieldedPool.CommitmentMemos` holds, as
 * lowercase hex; null for an absent entry. Throws on anything else, including a
 * non-canonical length prefix: a node answering nonsense must never read as a memo.
 */
export function decodeCommitmentMemo(raw: unknown): string | null {
    if (raw === null) return null;
    if (
        typeof raw !== 'string' ||
        !/^0x(?:[0-9a-fA-F]{2})+$/.test(raw) ||
        raw.length > 2 + 2 * 20_000
    ) {
        throw new Error('memo lookup: the node returned a malformed memo');
    }
    const bytes = fromHex(raw);
    const mode = bytes[0]! & 0b11;
    const header = mode === 0 ? 1 : 2;
    if (mode > 1 || bytes.length < header) {
        throw new Error('memo lookup: the node returned a malformed memo');
    }
    const memo = toHex(bytes.subarray(header));
    if (encodeCommitmentMemo(memo) !== raw.toLowerCase()) {
        throw new Error('memo lookup: the node returned a malformed memo');
    }
    return memo;
}
