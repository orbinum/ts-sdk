import { describe, it, expect } from 'vitest';
import {
    MIN_SPEND_FEE,
    TRANSFER_SHAPES,
    isTransferShape,
    NATIVE_ASSET_ID,
    isNativeAsset,
    SPEND_FEE_BYTES,
    spendFeeFloor,
} from '../../../../src/chain/pallet/shielded-pool/constants';

/**
 * Runtime parameters the chain enforces.
 *
 * These are values a wallet cannot derive and must not choose. `MIN_SPEND_FEE`
 * in particular is what `planTransfer`/`planUnshield` need for their required
 * `fee` argument — without it a host recovers the number from a rejected
 * extrinsic, which is a poor way to learn a consensus rule.
 */
describe('MIN_SPEND_FEE', () => {
    it('is 0.001 ORB in planck, matching the runtime MinSpendFee', () => {
        expect(MIN_SPEND_FEE).toBe(1_000_000_000_000_000n);
        expect(MIN_SPEND_FEE).toBe(10n ** 18n / 1000n);
    });

    it('is a bigint — planck exceeds what a number holds exactly', () => {
        expect(typeof MIN_SPEND_FEE).toBe('bigint');
    });
});

describe('transfer shapes', () => {
    it('are 2 → 2, 4 → 4 and 8 → 8, as the runtime verifies them', () => {
        expect(TRANSFER_SHAPES).toEqual([2, 4, 8]);
        for (const n of [2, 4, 8]) expect(isTransferShape(n)).toBe(true);
        for (const n of [0, 1, 3, 5, 6, 7, 9, 16]) expect(isTransferShape(n)).toBe(false);
    });
});

describe('isNativeAsset', () => {
    it('recognises the native id in every form a record carries it', () => {
        expect(isNativeAsset(0n)).toBe(true);
        expect(isNativeAsset(0)).toBe(true);
        expect(isNativeAsset('0')).toBe(true);
        expect(isNativeAsset(NATIVE_ASSET_ID)).toBe(true);
    });

    it('does not read an empty or padded string as the native id', () => {
        expect(isNativeAsset('')).toBe(false);
        expect(isNativeAsset(' 0 ')).toBe(false);
    });

    it('rejects any other asset', () => {
        expect(isNativeAsset(1n)).toBe(false);
        expect(isNativeAsset('2')).toBe(false);
        expect(isNativeAsset(999)).toBe(false);
    });

    it('does not fold an unparseable id into the native total', () => {
        expect(isNativeAsset('not-a-number')).toBe(false);
        expect(isNativeAsset('0x')).toBe(false);
    });

    it('accepts hex, which some records store', () => {
        expect(isNativeAsset('0x0')).toBe(true);
        expect(isNativeAsset('0x1')).toBe(false);
    });
});

describe('spendFeeFloor', () => {
    const tagged = new Uint8Array(101);
    const handshake = new Uint8Array(1317);

    it('is one MIN_SPEND_FEE per SPEND_FEE_BYTES of stored state, as the runtime counts it', () => {
        expect(SPEND_FEE_BYTES).toBe(1024);
        expect(spendFeeFloor({ nullifiers: 2, memos: [tagged, tagged] })).toBe(MIN_SPEND_FEE);
        expect(spendFeeFloor({ nullifiers: 1, memos: [handshake, tagged] })).toBe(
            2n * MIN_SPEND_FEE
        );
        expect(
            spendFeeFloor({ nullifiers: 8, memos: Array.from({ length: 8 }, () => handshake) })
        ).toBe(12n * MIN_SPEND_FEE);
        expect(
            spendFeeFloor({ nullifiers: 8, memos: Array.from({ length: 8 }, () => tagged) })
        ).toBe(2n * MIN_SPEND_FEE);
    });

    it('charges one floor at least, in the asset floor it is given', () => {
        expect(spendFeeFloor({ nullifiers: 1, memos: [] })).toBe(MIN_SPEND_FEE);
        expect(spendFeeFloor({ nullifiers: 1, memos: [] }, 7n)).toBe(7n);
        expect(spendFeeFloor({ nullifiers: 1, memos: [handshake] }, 7n, 100)).toBe(7n * 15n);
    });

    it('refuses a count or slice that is not one', () => {
        expect(() => spendFeeFloor({ nullifiers: -1, memos: [] })).toThrow(/count/);
        expect(() => spendFeeFloor({ nullifiers: 1, memos: [] }, 1n, 0)).toThrow(/positive/);
    });
});
