import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
    digestWords,
    poseidon1Compress,
    poseidon1Permute,
    wordsDigest,
} from '../../../src/foundation/crypto/poseidon1';

/**
 * Poseidon1 KoalaBear (width 24) against `orbinum/crypto`'s vectors (`vectors/primitives.json`,
 * copied as `tests/fixtures/pq_primitives_vectors.json`): the permutation and the
 * compression must agree with the Rust that the runtime and the AIRs run, element for
 * element.
 */
const vectors = JSON.parse(
    readFileSync(new URL('../../fixtures/pq_primitives_vectors.json', import.meta.url), 'utf8')
) as {
    version: number;
    field: { modulus: number };
    permute: { input: number[]; output: number[] }[];
    compress: { left: number[]; right: number[]; output: number[] }[];
};

describe('Poseidon1 KoalaBear', () => {
    it('is over the modulus and the version the vectors name', () => {
        expect(vectors.field.modulus).toBe(0x7f00_0001);
        expect(vectors.version).toBe(2);
    });

    it.each(vectors.permute.map((v, i) => [i, v] as const))('permutes vector %i', (_, v) => {
        expect(poseidon1Permute(v.input)).toEqual(v.output);
    });

    it.each(vectors.compress.map((v, i) => [i, v] as const))('compresses vector %i', (_, v) => {
        expect(poseidon1Compress(v.left, v.right)).toEqual(v.output);
    });

    it('refuses a non-canonical or malformed state', () => {
        const zero = new Array(24).fill(0);
        expect(() => poseidon1Permute([...zero.slice(1), 0x7f00_0001])).toThrow(/canonical/);
        expect(() => poseidon1Permute([...zero.slice(1), -1])).toThrow(/canonical/);
        expect(() => poseidon1Permute([...zero.slice(1), 1.5])).toThrow(/canonical/);
        expect(() => poseidon1Permute(zero.slice(1))).toThrow(/24 elements/);
        expect(() => poseidon1Compress([1], new Array(12).fill(0))).toThrow(/12 elements/);
    });

    it('reads and writes digests as little-endian words, refusing n + p', () => {
        const words = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0x7f00_0000];
        expect(digestWords(wordsDigest(words))).toEqual(words);
        expect(wordsDigest([0x04030201, ...new Array(11).fill(0)])).toBe(
            '0x01020304' + '00'.repeat(44)
        );
        expect(() => digestWords('0x' + '0100007f' + '00'.repeat(44))).toThrow(/canonical/);
        expect(() => digestWords('0x12')).toThrow(/48 bytes/);
    });
});
