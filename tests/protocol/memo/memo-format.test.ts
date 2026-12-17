import { describe, it, expect } from 'vitest';
import {
    HANDSHAKE_MEMO_SIZE,
    MAX_MEMO_SIZE,
    MEMO_FORMAT_HANDSHAKE,
    MEMO_FORMAT_OFFSET,
    MEMO_FORMAT_TAGGED,
    MEMO_TAG_OFFSET,
    MEMO_TAG_SIZE,
    TAGGED_MEMO_SIZE,
    memoFormatOf,
} from '../../../src/protocol';
import { MemoFormat } from '../../../src/protocol/memo/envelope';
import { handshakeMemo, taggedMemo } from '../../helpers/memo';

/**
 * The D6 memo formats, as the pallet reads them (`types/memo.rs`, `orbinum-memo`
 * `layout`): a format byte first, and a length the format fixes. Anything else,
 * the BN254 pool's 180-byte memo included, is no memo the chain stores.
 */
describe('memo format constants', () => {
    it('match the pallet and orbinum-memo', () => {
        expect(MEMO_FORMAT_TAGGED).toBe(0x11);
        expect(MEMO_FORMAT_HANDSHAKE).toBe(0x12);
        expect(TAGGED_MEMO_SIZE).toBe(101);
        expect(HANDSHAKE_MEMO_SIZE).toBe(1317);
        expect(MAX_MEMO_SIZE).toBe(1317);
        expect(MEMO_FORMAT_OFFSET).toBe(0);
        expect(MEMO_TAG_OFFSET + MEMO_TAG_SIZE).toBe(17);
    });
});

describe('memoFormatOf', () => {
    it('reads each format only at its own length', () => {
        expect(memoFormatOf(taggedMemo())).toBe(MEMO_FORMAT_TAGGED);
        expect(memoFormatOf(handshakeMemo())).toBe(MEMO_FORMAT_HANDSHAKE);
        const swapped = handshakeMemo();
        swapped[0] = MEMO_FORMAT_TAGGED;
        expect(memoFormatOf(swapped)).toBeNull();
        expect(memoFormatOf(taggedMemo().slice(0, TAGGED_MEMO_SIZE - 1))).toBeNull();
    });

    it('reads no other byte', () => {
        for (let byte = 0; byte < 256; byte++) {
            const memo = taggedMemo();
            memo[0] = byte;
            expect(memoFormatOf(memo)).toBe(byte === MEMO_FORMAT_TAGGED ? byte : null);
        }
    });

    it('refuses the BN254 pool memo and anything that is not bytes', () => {
        const legacy = new Uint8Array(180);
        legacy[1] = 0x01;
        expect(memoFormatOf(legacy)).toBeNull();
        expect(memoFormatOf(new Uint8Array())).toBeNull();
        expect(memoFormatOf([0x11] as unknown as Uint8Array)).toBeNull();
    });
});

describe('MemoFormat.validate', () => {
    it('passes a well-formed memo and names the context otherwise', () => {
        expect(() => MemoFormat.validate(taggedMemo())).not.toThrow();
        expect(() => MemoFormat.validate(handshakeMemo())).not.toThrow();
        expect(() => MemoFormat.validate(new Uint8Array(180), 'shield.encryptedMemo')).toThrow(
            /not a TAGGED.*\(shield\.encryptedMemo\), got 180 bytes/
        );
    });
});
