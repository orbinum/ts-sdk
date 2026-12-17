import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
    evmToImplicitSubstrate,
    fromHex,
    ML_DSA_44,
    pqAccountId,
    pqAddress,
    toHex,
} from '../../../src/foundation';

/**
 * Post-quantum addresses and accounts against `orbinum/crypto`'s `vectors/account.json`: the
 * address and account of each key are the ones the Rust side derives, and the account is
 * the runtime's EVM account of the address.
 */
const vectors = JSON.parse(
    readFileSync(new URL('../../fixtures/pq_account_vectors.json', import.meta.url), 'utf8')
) as { scheme_byte: number; cases: { public_key: string; address: string; account_id: string }[] };

describe('pqAddress', () => {
    it('derives the address the Rust side pins for every key', () => {
        expect(vectors.scheme_byte).toBe(ML_DSA_44.scheme);
        for (const c of vectors.cases) {
            expect(toHex(pqAddress(fromHex(c.public_key)))).toBe(`0x${c.address}`);
        }
    });

    it('gives another address for another scheme', () => {
        const key = fromHex(vectors.cases[0]!.public_key);
        expect(pqAddress(key, 0x02)).not.toEqual(pqAddress(key));
    });

    it('refuses an ML-DSA-44 key of the wrong length', () => {
        expect(() => pqAddress(new Uint8Array(32))).toThrow(/1312-byte/);
    });
});

describe('pqAccountId', () => {
    it('derives the account the Rust side pins for every key', () => {
        for (const c of vectors.cases) {
            expect(toHex(pqAccountId(fromHex(c.public_key)))).toBe(`0x${c.account_id}`);
        }
    });

    it('is the EVM account of the key address', () => {
        const key = fromHex(vectors.cases[0]!.public_key);
        expect(toHex(pqAccountId(key))).toBe(evmToImplicitSubstrate(toHex(pqAddress(key))));
    });

    it('refuses an ML-DSA-44 key of the wrong length', () => {
        expect(() => pqAccountId(new Uint8Array(32))).toThrow(/1312-byte/);
    });
});
