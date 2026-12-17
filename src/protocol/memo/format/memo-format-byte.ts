import type { MEMO_FORMAT_HANDSHAKE } from './memo-format-handshake';
import type { MEMO_FORMAT_TAGGED } from './memo-format-tagged';

/** A format byte the chain accepts. */
export type MemoFormatByte = typeof MEMO_FORMAT_TAGGED | typeof MEMO_FORMAT_HANDSHAKE;
