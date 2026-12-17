import { describe, it, expect } from 'vitest';
import { decodePrecompileCalldata, PRECOMPILE_ADDR } from '../../../../src/chain/evm';

/**
 * `decodePrecompileCalldata` over the one Orbinum precompile left, Balances (`0x0802`).
 * The retired shielded pool's address (`0x0801`) decodes as nothing: a call to it fails
 * on chain.
 */
const BALANCES = PRECOMPILE_ADDR.BALANCES;
const RETIRED_SHIELDED_POOL = '0x0000000000000000000000000000000000000801';
const dest = 'cd'.repeat(32);
const amount = (10n ** 18n).toString(16).padStart(64, '0');
const transfer = `0x6a467394${dest}${amount}`;

describe('decodePrecompileCalldata — null cases', () => {
    it('returns null for an unknown address', () => {
        expect(decodePrecompileCalldata('0xdeadbeef', '0x12345678')).toBeNull();
    });

    it('returns null for empty input', () => {
        expect(decodePrecompileCalldata(BALANCES, '')).toBeNull();
    });

    it('returns null for input shorter than 10 chars', () => {
        expect(decodePrecompileCalldata(BALANCES, '0x1234')).toBeNull();
    });

    it('returns null when selector is not registered', () => {
        expect(
            decodePrecompileCalldata(BALANCES, '0x' + 'ff'.repeat(4) + '00'.repeat(32))
        ).toBeNull();
    });

    it('is case-insensitive on address', () => {
        expect(decodePrecompileCalldata(BALANCES.toUpperCase(), transfer)?.method).toBe('transfer');
    });

    it('decodes nothing at the retired shielded pool', () => {
        expect(
            decodePrecompileCalldata(RETIRED_SHIELDED_POOL, '0x804ec4aa' + '00'.repeat(96))
        ).toBeNull();
    });
});

describe('decodePrecompileCalldata — Balances transfers', () => {
    it('reads the recipient and the amount of transfer and transferKeepAlive', () => {
        for (const [selector, method] of [
            ['6a467394', 'transfer'],
            ['ac6ac4c4', 'transferKeepAlive'],
        ] as const) {
            expect(decodePrecompileCalldata(BALANCES, `0x${selector}${dest}${amount}`)).toEqual({
                fnSig: expect.stringContaining('(bytes32,uint256)'),
                method,
                args: { recipient: `0x${dest}`, amount: 10n ** 18n },
            });
        }
    });

    it('leaves the args empty when the calldata is cut short', () => {
        expect(decodePrecompileCalldata(BALANCES, `0x6a467394${dest}`)?.args).toEqual({});
    });
});
