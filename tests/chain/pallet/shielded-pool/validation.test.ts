import { describe, it, expect } from 'vitest';
import {
    assertClaimFeesParams,
    assertShieldParams,
} from '../../../../src/chain/pallet/shielded-pool/calls/index';
import { taggedMemo } from '../../../helpers/memo';

/**
 * Tests for the shielded pool's parameter checks, `assertClaimFeesParams` and
 * `assertShieldParams`: what each accepts across its valid range and what it refuses.
 */
describe('assertClaimFeesParams', () => {
    it('accepts the full valid range', () => {
        for (const params of [
            { assetId: 0, amount: 1n },
            { assetId: 0xffff_ffff, amount: (1n << 128n) - 1n },
        ]) {
            expect(() => assertClaimFeesParams(params, 'claim')).not.toThrow();
        }
    });

    it('refuses an amount that is not positive or does not fit u128', () => {
        for (const amount of [0n, -1n, 1n << 128n]) {
            expect(() => assertClaimFeesParams({ assetId: 0, amount }, 'claim')).toThrow(
                'claim.amount'
            );
        }
    });

    it('refuses an asset id that is not a u32', () => {
        for (const assetId of [-1, 2 ** 32, 1.5, Number.NaN]) {
            expect(() => assertClaimFeesParams({ assetId, amount: 1n }, 'claim')).toThrow(
                'claim.assetId'
            );
        }
    });
});

describe('assertShieldParams', () => {
    const valid = {
        assetId: 0,
        amount: 1n,
        hiddenOwner: '0x' + '11'.repeat(48),
        encryptedMemo: taggedMemo(),
    };

    it('accepts a deposit with a hidden owner and a memo', () => {
        expect(() => assertShieldParams(valid, 'shield')).not.toThrow();
    });

    it.each([
        ['amount', { amount: 0n }],
        ['amount', { amount: 1n << 128n }],
        ['assetId', { assetId: 2 ** 32 }],
        ['hiddenOwner', { hiddenOwner: '0x' + '11'.repeat(31) }],
        ['hiddenOwner', { hiddenOwner: '11'.repeat(48) }],
        ['hiddenOwner', { hiddenOwner: '0x' + '00'.repeat(48) }],
        ['hiddenOwner', { hiddenOwner: '0x' + '01000000' + 'ff'.repeat(28) }],
        ['hiddenOwner', { hiddenOwner: '0x' + '0100007f' + '00'.repeat(44) }],
        ['encryptedMemo', { encryptedMemo: new Uint8Array(10) }],
    ])('refuses a bad %s', (field, over) => {
        expect(() => assertShieldParams({ ...valid, ...over }, 'shield')).toThrow(
            `shield.${field}`
        );
    });
});
