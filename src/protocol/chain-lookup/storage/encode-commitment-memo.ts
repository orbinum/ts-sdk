import { fromHex, toHex } from '../../../foundation/encoding';

/**
 * A memo as `ShieldedPool.CommitmentMemos` stores it, the exact `state_getStorage`
 * answer to compare against: SCALE `Vec<u8>`, a compact length then the bytes. Throws
 * on a memo that is not hex or does not fit the two-byte compact form (16 KiB), far
 * past any real memo.
 */
export function encodeCommitmentMemo(memoHex: string): string {
    const memo = fromHex(memoHex);
    if (memo.length >= 1 << 14) throw new RangeError('encodeCommitmentMemo: memo too long');
    const prefix =
        memo.length < 1 << 6
            ? [memo.length << 2]
            : [((memo.length << 2) | 1) & 0xff, (memo.length << 2) >> 8];
    const out = new Uint8Array(prefix.length + memo.length);
    out.set(prefix, 0);
    out.set(memo, prefix.length);
    return toHex(out);
}
