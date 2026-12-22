import { describe, it, expect } from 'vitest';
import {
    boundaryFeeOf,
    TRANSFER_SHAPES,
    isTransferShape,
    NATIVE_ASSET_ID,
    isNativeAsset,
    SPEND_FEE_BYTES,
} from '../../../../src/chain/pallet/shielded-pool/constants';

/**
 * Runtime parameters the chain enforces: values a wallet cannot derive and must not choose.
 * Fees are quoted by the chain; `boundaryFeeOf` only repeats its boundary fee arithmetic.
 */
const ORB = 10n ** 18n;
const SCHEDULE = {
    storageWeight: 12_800_000_000n,
    boundaryFee: 2_500,
    boundaryFeeCap: 1_000n * ORB,
};

describe('SPEND_FEE_BYTES', () => {
    it('is the kilobyte the storage fee is charged by', () => {
        expect(SPEND_FEE_BYTES).toBe(1024);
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

describe('boundaryFeeOf', () => {
    it('is the rate rounded up, as the runtime counts it', () => {
        expect(boundaryFeeOf(SCHEDULE, 10n * ORB)).toBe(ORB / 40n);
        expect(boundaryFeeOf(SCHEDULE, 1n)).toBe(1n);
        expect(boundaryFeeOf(SCHEDULE, 0n)).toBe(0n);
    });

    it('stops at the cap', () => {
        expect(boundaryFeeOf(SCHEDULE, 1_000_000n * ORB)).toBe(1_000n * ORB);
    });

    it('charges nothing without a rate or for another asset', () => {
        expect(boundaryFeeOf({ ...SCHEDULE, boundaryFee: 0 }, 10n * ORB)).toBe(0n);
        expect(boundaryFeeOf(SCHEDULE, 10n * ORB, 1)).toBe(0n);
    });

    it('refuses a negative amount or a rate that is not parts per million', () => {
        expect(() => boundaryFeeOf(SCHEDULE, -1n)).toThrow(/amount/);
        expect(() => boundaryFeeOf({ ...SCHEDULE, boundaryFee: 0.5 }, 1n)).toThrow(/parts/);
    });
});
