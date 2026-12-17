import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { wordsDigest } from '../../../src/foundation/crypto/poseidon1';
import { verifyPath, zeroHash, hashPair } from '../../../src/protocol/merkle';
import {
    noteHeader,
    pqCommitmentFromHidden,
    pqHiddenOwner,
    pqNoteCommitment,
    valueLimbs,
} from '../../../src/protocol/pq-note';

/**
 * Notes and the pool tree against `orbinum/crypto`'s vectors: hidden owner, commitment
 * (both ways), value limbs, and Merkle paths of the first, a
 * middle and the last leaf of a tree, as the runtime and the AIRs compute them.
 */
type Words = number[];
const vectors = JSON.parse(
    readFileSync(new URL('../../fixtures/pq_primitives_vectors.json', import.meta.url), 'utf8')
) as {
    tags: { owner: number; note: number; nullifier: number };
    notes: {
        sk: Words;
        owner: Words;
        blinding: Words;
        hidden_owner: Words;
        value: string;
        value_limbs: number[];
        asset: number;
        commitment: Words;
        commitment_hex: string;
        nullifier: Words;
        nullifier_hex: string;
    }[];
    merkle: {
        cases: { index: number; leaf: Words; siblings: Words[]; root: Words; root_hex: string }[];
    };
};
const hex = wordsDigest;

describe('pq notes', () => {
    it.each(vectors.notes.map((n, i) => [i, n] as const))('matches note vector %i', (_, n) => {
        const owner = hex(n.owner);
        expect(valueLimbs(BigInt(n.value))).toEqual(n.value_limbs);
        const hidden = pqHiddenOwner(owner, hex(n.blinding));
        expect(hidden).toBe(hex(n.hidden_owner));
        const cm = pqNoteCommitment(BigInt(n.value), n.asset, owner, hex(n.blinding));
        expect(cm).toBe('0x' + n.commitment_hex);
        expect(pqCommitmentFromHidden(BigInt(n.value), n.asset, hidden)).toBe(cm);
    });

    it('binds value and asset: one more unit or another asset is another commitment', () => {
        const n = vectors.notes[1]!;
        const hidden = hex(n.hidden_owner);
        const cm = pqCommitmentFromHidden(BigInt(n.value), n.asset, hidden);
        expect(pqCommitmentFromHidden(BigInt(n.value) + 1n, n.asset, hidden)).not.toBe(cm);
        expect(pqCommitmentFromHidden(BigInt(n.value), n.asset + 1, hidden)).not.toBe(cm);
    });

    it('uses the tags the vectors name', () => {
        expect(noteHeader(0n, 0)[0]).toBe(vectors.tags.note);
    });

    it('refuses values and assets the AIR could not range-check', () => {
        expect(() => valueLimbs(-1n)).toThrow(/2\^128/);
        expect(() => valueLimbs(1n << 128n)).toThrow(/2\^128/);
        expect(valueLimbs((1n << 128n) - 1n)).toEqual([
            2 ** 26 - 1,
            2 ** 26 - 1,
            2 ** 26 - 1,
            2 ** 26 - 1,
            2 ** 24 - 1,
        ]);
        expect(() => noteHeader(1n, 0x7f00_0001)).toThrow(/asset/);
        expect(() => noteHeader(1n, -1)).toThrow(/asset/);
    });

    it('refuses a non-canonical owner or blinding', () => {
        const bad = '0x' + '0100007f' + '00'.repeat(44);
        const ok = hex(vectors.notes[0]!.owner);
        expect(() => pqHiddenOwner(bad, ok)).toThrow(/canonical/);
        expect(() => pqHiddenOwner(ok, bad)).toThrow(/canonical/);
    });
});

describe('pool tree', () => {
    it.each(vectors.merkle.cases.map((c) => [c.index, c] as const))(
        'verifies the path of leaf %i',
        (index, c) => {
            const path = c.siblings.map(hex);
            expect(hex(c.root)).toBe('0x' + c.root_hex);
            expect(verifyPath(hex(c.leaf), index, path, hex(c.root))).toBe(true);
            expect(verifyPath(hex(c.leaf), index ^ 1, path, hex(c.root))).toBe(false);
            const tampered = [...path];
            tampered[7] = hashPair(path[7]!, path[7]!);
            expect(verifyPath(hex(c.leaf), index, tampered, hex(c.root))).toBe(false);
        }
    );

    it('starts from the zero digest, as the pallet', () => {
        expect(zeroHash(0)).toBe('0x' + '00'.repeat(48));
        expect(zeroHash(1)).toBe(hashPair(zeroHash(0), zeroHash(0)));
    });

    it('refuses a path with a non-canonical sibling, leaf or root', () => {
        const c = vectors.merkle.cases[0]!;
        const bad = '0x' + '0100007f' + '00'.repeat(44);
        const path = c.siblings.map(hex);
        expect(verifyPath(bad, c.index, path, hex(c.root))).toBe(false);
        expect(verifyPath(hex(c.leaf), c.index, path, bad)).toBe(false);
        expect(verifyPath(hex(c.leaf), c.index, [bad, ...path.slice(1)], hex(c.root))).toBe(false);
    });
});
