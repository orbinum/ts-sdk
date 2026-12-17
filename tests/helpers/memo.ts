import {
    HANDSHAKE_MEMO_SIZE,
    MEMO_FORMAT_HANDSHAKE,
    MEMO_FORMAT_TAGGED,
    TAGGED_MEMO_SIZE,
} from '../../src/protocol';

/**
 * Well-formed D6 memos for tests that only need the chain to accept one: the format byte
 * at its length, the body `fill` repeated. Nothing here opens them.
 */
export function taggedMemo(fill = 0x3e): Uint8Array {
    const memo = new Uint8Array(TAGGED_MEMO_SIZE).fill(fill);
    memo[0] = MEMO_FORMAT_TAGGED;
    return memo;
}

export function handshakeMemo(fill = 0x3e): Uint8Array {
    const memo = new Uint8Array(HANDSHAKE_MEMO_SIZE).fill(fill);
    memo[0] = MEMO_FORMAT_HANDSHAKE;
    return memo;
}
