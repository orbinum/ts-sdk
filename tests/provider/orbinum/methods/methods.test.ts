import { describe, expect, it } from 'vitest';
import { isOrbinumMethod, ORBINUM_METHODS } from '../../../../src/provider';

/**
 * The allow-list of `window.orbinum`'s methods a wallet dispatches on: every listed
 * method is accepted, and anything else (unknown or EIP-1193 names, other casings,
 * non-strings, inherited object keys) is refused.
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
