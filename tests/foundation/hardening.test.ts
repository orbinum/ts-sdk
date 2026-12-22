import { describe, expect, it } from 'vitest';
import {
    formatAmountPlain,
    formatBalance,
    hexToBigint,
    implicitSubstrateToEvm,
    isImplicitEvmAccount,
    isUnifiedAddress,
    substrateSs58ToAccountIdHex,
    substrateToEvm,
} from '../../src/foundation';
import { verifyPath } from '../../src/protocol/merkle';

/** Inputs a page, contract or node can shape: decimals no token declares, hex where SS58 belongs, an oversized quantity, a sparse path. */
const ACCOUNT_HEX = '0x' + 'ab'.repeat(20) + '00'.repeat(12);

describe('decimals', () => {
    it('renders zero for decimals or precision outside 0 to 255, without scaling', () => {
        expect(formatBalance(1n, { decimals: 10_000_000 })).toBe('0 ORB');
        expect(formatBalance(1n, { decimals: -1 })).toBe('0 ORB');
        expect(formatBalance(10n ** 18n, { precision: 1e9 })).toBe('0 ORB');
        expect(formatBalance(10n ** 18n, { decimals: 18 })).toBe('1 ORB');
    });

    it('throws in formatAmountPlain for decimals outside 0 to 255', () => {
        expect(() => formatAmountPlain(1n, 256)).toThrow(RangeError);
        expect(formatAmountPlain(15n, 1)).toBe('1.5');
    });
});

describe('SS58 readers', () => {
    it('refuse hex instead of passing it through unchecked', () => {
        expect(substrateSs58ToAccountIdHex(ACCOUNT_HEX, 42)).toBeNull();
        expect(isUnifiedAddress(ACCOUNT_HEX, 42)).toBe(false);
        expect(substrateToEvm(ACCOUNT_HEX, 42)).toBeNull();
    });
});

describe('implicit EVM accounts', () => {
    it('need 32 bytes of hex', () => {
        expect(isImplicitEvmAccount(ACCOUNT_HEX)).toBe(true);
        const junk = '0x' + 'zz'.repeat(20) + '00'.repeat(12);
        expect(isImplicitEvmAccount(junk)).toBe(false);
        expect(() => implicitSubstrateToEvm(junk)).toThrow();
    });
});

describe('hexToBigint', () => {
    it('takes at most 256 bits and quotes at most 80 characters of what it refuses', () => {
        expect(hexToBigint('0x' + 'f'.repeat(64))).toBe(2n ** 256n - 1n);
        let message = '';
        try {
            hexToBigint('0x' + 'f'.repeat(65));
        } catch (e) {
            message = (e as Error).message;
        }
        expect(message).toMatch(/Invalid hex quantity/);
        expect(message.length).toBeLessThan(120);
    });
});

describe('verifyPath', () => {
    it('answers false, never throws, for a sparse path', () => {
        const sparse: string[] = [];
        sparse.length = 20;
        const digest = '0x' + '00'.repeat(48);
        expect(verifyPath(digest, 0, sparse, digest)).toBe(false);
    });
});
