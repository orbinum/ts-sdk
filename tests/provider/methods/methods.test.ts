import { describe, expect, it } from 'vitest';
import {
    isEip1193ReadMethod,
    isOrbinumEip1193Method,
    isOrbinumMethod,
    ORBINUM_EIP1193_METHODS,
    ORBINUM_METHODS,
} from '../../../src/provider';

/**
 * The method allow-lists a wallet dispatches on: only listed methods are answered, only
 * `reads` reach the node, and anything else (unknown names, non-strings, inherited
 * object keys) is refused rather than forwarded.
 */
describe('isOrbinumMethod', () => {
    it('accepts every listed method', () => {
        for (const method of ORBINUM_METHODS) expect(isOrbinumMethod(method)).toBe(true);
    });

    it('refuses unknown names, other types and inherited keys', () => {
        for (const value of [
            'orbinum_unknown',
            'eth_accounts',
            'ORBINUM_ACCOUNTS',
            ' orbinum_accounts',
            '',
            'toString',
            '__proto__',
            'constructor',
            null,
            undefined,
            42,
            {},
            ['orbinum_accounts'],
        ]) {
            expect(isOrbinumMethod(value)).toBe(false);
        }
    });
});

describe('isOrbinumEip1193Method', () => {
    it('accepts every method of every group', () => {
        for (const method of Object.values(ORBINUM_EIP1193_METHODS).flat()) {
            expect(isOrbinumEip1193Method(method)).toBe(true);
        }
    });

    it('refuses methods the wallet must never answer or forward', () => {
        for (const value of [
            'eth_sign',
            'eth_signTransaction',
            'eth_sendRawTransaction',
            'personal_unlockAccount',
            'admin_peers',
            'debug_traceTransaction',
            'wallet_addEthereumChain',
            'toString',
            '__proto__',
            null,
            1,
        ]) {
            expect(isOrbinumEip1193Method(value)).toBe(false);
        }
    });
});

describe('isEip1193ReadMethod', () => {
    it('accepts only the public reads', () => {
        for (const method of ORBINUM_EIP1193_METHODS.reads) {
            expect(isEip1193ReadMethod(method)).toBe(true);
        }
    });

    it('never treats an account, signing or transaction method as a read', () => {
        const notReads = [
            ...ORBINUM_EIP1193_METHODS.accounts,
            ...ORBINUM_EIP1193_METHODS.chain,
            ...ORBINUM_EIP1193_METHODS.transactions,
            ...ORBINUM_EIP1193_METHODS.signing,
            ...ORBINUM_EIP1193_METHODS.wallet,
            'eth_sendRawTransaction',
            'toString',
            undefined,
        ];
        for (const value of notReads) expect(isEip1193ReadMethod(value)).toBe(false);
    });

    it('keeps the groups disjoint', () => {
        const all = Object.values(ORBINUM_EIP1193_METHODS).flat();
        expect(new Set(all).size).toBe(all.length);
    });
});
