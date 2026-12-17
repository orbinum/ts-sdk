import { describe, expect, it, vi } from 'vitest';
import { xxhashAsU8a } from '@polkadot/util-crypto';
import { blake2b } from '@noble/hashes/blake2.js';
import {
    COMMITMENT_MEMOS_PREFIX,
    COMMITMENT_TO_LEAF_INDEX_PREFIX,
    commitmentLeafIndexKey,
    commitmentMemoKey,
    decodeCommitmentMemo,
    decodeLeafIndex,
    encodeCommitmentMemo,
} from '../../../src/protocol/chain-lookup';
import { PrivacyModule } from '../../../src/chain/rpc';
import { fromHex, toHex } from '../../../src';

/**
 * The chain reads of a payment check: `ShieldedPool.CommitmentToLeafIndex` and
 * `ShieldedPool.CommitmentMemos`, read at the finalized head. The keys must be
 * exactly the runtime's, or every lookup reads an empty slot and every payment
 * looks unpaid (or, worse, a wrong slot), and a memo must decode only from its
 * canonical SCALE form.
 */
const twox128 = (text: string) => toHex(xxhashAsU8a(text, 128)).slice(2);
const SAMPLE_LEAF =
    '0x24f36439badb14654206f318fe43862549ad0d59a3d8216d0d3998479cd6b328d56bab722875dc52a2bbde519f5e6f3c';

describe('commitmentLeafIndexKey', () => {
    it('the prefix is twox128("ShieldedPool") ++ twox128("CommitmentToLeafIndex")', () => {
        expect(`0x${twox128('System')}${twox128('Account')}`).toBe(
            '0x26aa394eea5630e07c48ae0c9558cef7b99d880ec681799c0cf30e8886371da9'
        );
        expect(COMMITMENT_TO_LEAF_INDEX_PREFIX).toBe(
            `0x${twox128('ShieldedPool')}${twox128('CommitmentToLeafIndex')}`
        );
    });

    it('appends Blake2_128Concat of the commitment’s raw bytes', () => {
        const c = fromHex(SAMPLE_LEAF);
        expect(commitmentLeafIndexKey(SAMPLE_LEAF)).toBe(
            COMMITMENT_TO_LEAF_INDEX_PREFIX +
                toHex(blake2b(c, { dkLen: 16 })).slice(2) +
                SAMPLE_LEAF.slice(2)
        );
    });

    it('refuses anything but a 48-byte hex commitment', () => {
        for (const bad of ['', '0x00', SAMPLE_LEAF + '00', SAMPLE_LEAF.slice(2), 42]) {
            expect(() => commitmentLeafIndexKey(bad as never)).toThrow(TypeError);
        }
    });
});

describe('decodeLeafIndex', () => {
    it('reads a SCALE u32; absent is null', () => {
        expect(decodeLeafIndex('0x00000000')).toBe(0);
        expect(decodeLeafIndex('0x05010000')).toBe(261);
        expect(decodeLeafIndex(null)).toBeNull();
    });

    it('anything else throws: a malformed answer is never "not paid"', () => {
        for (const bad of ['0x', '0x0500', '0x0500000000', 'nope', undefined, 5]) {
            expect(() => decodeLeafIndex(bad as never)).toThrow();
        }
    });
});

describe('PrivacyModule.getFinalizedLeafIndex', () => {
    const FINALIZED = '0x' + 'fa'.repeat(32);
    const module = (answers: Record<string, unknown>) => {
        const request = vi.fn(async (method: string) => answers[method]);
        return { request, privacy: new PrivacyModule({ request } as never) };
    };

    it('reads the map at the finalized head, not the best block', async () => {
        const { request, privacy } = module({
            chain_getFinalizedHead: FINALIZED,
            state_getStorage: '0x07000000',
        });
        expect(await privacy.getFinalizedLeafIndex(SAMPLE_LEAF)).toBe(7);
        expect(request).toHaveBeenCalledWith('state_getStorage', [
            commitmentLeafIndexKey(SAMPLE_LEAF),
            FINALIZED,
        ]);
    });

    it('an absent entry is null', async () => {
        const { privacy } = module({ chain_getFinalizedHead: FINALIZED, state_getStorage: null });
        expect(await privacy.getFinalizedLeafIndex(SAMPLE_LEAF)).toBeNull();
    });

    it('a malformed finalized head throws, and storage is never read', async () => {
        const { request, privacy } = module({
            chain_getFinalizedHead: '0x1234',
            state_getStorage: '0x07000000',
        });
        await expect(privacy.getFinalizedLeafIndex(SAMPLE_LEAF)).rejects.toThrow(/finalized head/);
        expect(request).not.toHaveBeenCalledWith('state_getStorage', expect.anything());
    });
});

describe('commitmentMemoKey', () => {
    it('the prefix is twox128("ShieldedPool") ++ twox128("CommitmentMemos")', () => {
        expect(COMMITMENT_MEMOS_PREFIX).toBe(
            `0x${twox128('ShieldedPool')}${twox128('CommitmentMemos')}`
        );
    });

    it('appends Blake2_128Concat of the commitment, and refuses anything else', () => {
        const c = fromHex(SAMPLE_LEAF);
        expect(commitmentMemoKey(SAMPLE_LEAF)).toBe(
            COMMITMENT_MEMOS_PREFIX +
                toHex(blake2b(c, { dkLen: 16 })).slice(2) +
                SAMPLE_LEAF.slice(2)
        );
        expect(() => commitmentMemoKey('0x00')).toThrow(TypeError);
    });
});

describe('encodeCommitmentMemo / decodeCommitmentMemo', () => {
    const memo180 = '0x' + 'ab'.repeat(180);

    it('a SCALE Vec<u8>: one-byte length under 64 bytes, two-byte length above', () => {
        expect(encodeCommitmentMemo('0x0102')).toBe('0x080102');
        expect(encodeCommitmentMemo(memo180)).toBe('0xd102' + 'ab'.repeat(180));
        expect(decodeCommitmentMemo(encodeCommitmentMemo(memo180))).toBe(memo180);
        expect(decodeCommitmentMemo('0x00')).toBe('0x');
        expect(decodeCommitmentMemo(null)).toBeNull();
    });

    it('anything else throws: a wrong length, a non-canonical prefix, junk', () => {
        for (const bad of [
            '0x',
            '0x0c0102',
            '0x080102ff',
            '0x0100',
            '0x' + '05' + '00'.repeat(64),
            '0x03',
            'nope',
            5,
            undefined,
        ]) {
            expect(() => decodeCommitmentMemo(bad as never), String(bad)).toThrow(/malformed memo/);
        }
        expect(() => encodeCommitmentMemo('0x' + '00'.repeat(1 << 14))).toThrow(RangeError);
    });
});

describe('PrivacyModule.getCommitmentMemo', () => {
    const FINALIZED = '0x' + 'fa'.repeat(32);
    const module = (answers: Record<string, unknown>) => {
        const request = vi.fn(async (method: string) => answers[method]);
        return { request, privacy: new PrivacyModule({ request } as never) };
    };

    it('reads the memo at the finalized head by default, the best block on request', async () => {
        const { request, privacy } = module({
            chain_getFinalizedHead: FINALIZED,
            state_getStorage: '0x080102',
        });
        expect(await privacy.getCommitmentMemo(SAMPLE_LEAF)).toBe('0x0102');
        expect(request).toHaveBeenCalledWith('state_getStorage', [
            commitmentMemoKey(SAMPLE_LEAF),
            FINALIZED,
        ]);
        request.mockClear();
        expect(await privacy.getCommitmentMemo(SAMPLE_LEAF, 'best')).toBe('0x0102');
        expect(request).toHaveBeenCalledWith('state_getStorage', [commitmentMemoKey(SAMPLE_LEAF)]);
        expect(request).not.toHaveBeenCalledWith('chain_getFinalizedHead', expect.anything());
    });

    it('an absent memo is null; a malformed head throws before reading storage', async () => {
        expect(
            await module({
                chain_getFinalizedHead: FINALIZED,
                state_getStorage: null,
            }).privacy.getCommitmentMemo(SAMPLE_LEAF)
        ).toBeNull();
        const { request, privacy } = module({
            chain_getFinalizedHead: '0x12',
            state_getStorage: '0x00',
        });
        await expect(privacy.getCommitmentMemo(SAMPLE_LEAF)).rejects.toThrow(/finalized head/);
        expect(request).not.toHaveBeenCalledWith('state_getStorage', expect.anything());
    });
});
