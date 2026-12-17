import { describe, it, expect } from 'vitest';
import {
    assertNotSignedSpend,
    isOrWrapsUnsignedOnlyCall,
} from '../../../../src/chain/pallet/shielded-pool/calls/index';

/** Tests for isOrWrapsUnsignedOnlyCall and assertNotSignedSpend. */
const call = (pallet: string, name: string, value: unknown = {}) => ({
    type: pallet,
    value: { type: name, value },
});

describe('isOrWrapsUnsignedOnlyCall', () => {
    it('matches private_transfer, unshield and bound_spend', () => {
        expect(isOrWrapsUnsignedOnlyCall(call('ShieldedPool', 'private_transfer'))).toBe(true);
        expect(isOrWrapsUnsignedOnlyCall(call('ShieldedPool', 'unshield'))).toBe(true);
        expect(isOrWrapsUnsignedOnlyCall(call('ShieldedPool', 'bound_spend'))).toBe(true);
    });

    it('refuses a call nested too deep to inspect, and passes a shallow harmless one', () => {
        let deep: unknown = call('Balances', 'transfer');
        for (let i = 0; i < 20; i++) deep = call('Utility', 'batch', { calls: [deep] });
        expect(isOrWrapsUnsignedOnlyCall(deep)).toBe(true);
        expect(
            isOrWrapsUnsignedOnlyCall(
                call('Utility', 'batch', { calls: [call('Balances', 'transfer')] })
            )
        ).toBe(false);
    });

    it('matches a spend nested in a batch or a proxy', () => {
        const batch = call('Utility', 'batch_all', {
            calls: [call('Balances', 'transfer'), call('ShieldedPool', 'unshield')],
        });
        expect(isOrWrapsUnsignedOnlyCall(batch)).toBe(true);
        expect(isOrWrapsUnsignedOnlyCall(call('Proxy', 'proxy', { call: batch }))).toBe(true);
    });

    it('leaves signed shielded-pool calls and other pallets alone', () => {
        for (const name of ['shield', 'claim_fees']) {
            expect(isOrWrapsUnsignedOnlyCall(call('ShieldedPool', name))).toBe(false);
        }
        expect(isOrWrapsUnsignedOnlyCall(call('Other', 'unshield'))).toBe(false);
        expect(isOrWrapsUnsignedOnlyCall(undefined)).toBe(false);
    });

    it('does not walk into byte arrays', () => {
        const proof = new Uint8Array(4096);
        expect(isOrWrapsUnsignedOnlyCall(call('ShieldedPool', 'shield', { proof }))).toBe(false);
    });
});

describe('assertNotSignedSpend', () => {
    it('throws for a spend and passes anything else', () => {
        expect(() =>
            assertNotSignedSpend({ decodedCall: call('ShieldedPool', 'unshield') })
        ).toThrow(/submitted unsigned/);
        expect(() =>
            assertNotSignedSpend({ decodedCall: call('ShieldedPool', 'claim_fees') })
        ).not.toThrow();
    });
});
