import { HANDSHAKE_MEMO_SIZE, MEMO_FORMAT_OFFSET, TAGGED_MEMO_SIZE } from '../layout';
import type { MemoFormatByte } from './memo-format-byte';
import { MEMO_FORMAT_HANDSHAKE } from './memo-format-handshake';
import { MEMO_FORMAT_TAGGED } from './memo-format-tagged';

/**
 * A memo's format byte when the chain accepts it, as the pallet's
 * `EncryptedMemo::format` reads it: `TAGGED` at 101 bytes or `HANDSHAKE` at 1317; null
 * for anything else.
 */
export function memoFormatOf(memo: Uint8Array): MemoFormatByte | null {
    if (!(memo instanceof Uint8Array)) return null;
    const format = memo[MEMO_FORMAT_OFFSET];
    if (format === MEMO_FORMAT_TAGGED && memo.length === TAGGED_MEMO_SIZE) return format;
    if (format === MEMO_FORMAT_HANDSHAKE && memo.length === HANDSHAKE_MEMO_SIZE) return format;
    return null;
}
