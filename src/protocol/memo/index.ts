/**
 * The public memo surface (D6): the two wire formats and their sizes, the `memo_hash`
 * each kind of spend's proof binds. Sealing and opening memos derive keys from the wallet root
 * and live in the wallet (through `@orbinum/crypto`).
 */
export {
    HANDSHAKE_MEMO_SIZE,
    MAX_MEMO_SIZE,
    MEMO_FORMAT_OFFSET,
    MEMO_TAG_OFFSET,
    MEMO_TAG_SIZE,
    TAGGED_MEMO_SIZE,
} from './layout';
export { MEMO_FORMAT_HANDSHAKE, MEMO_FORMAT_TAGGED, memoFormatOf } from './format';
export { MemoFormat } from './envelope';
export type { MemoFormatByte } from './format';
