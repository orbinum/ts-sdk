import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { digestWords, wordsDigest } from '../../../src/foundation';
import { hashPair, MERKLE_DEPTH, verifyPath, zeroHash } from '../../../src/protocol';

/**
 * Merkle paths over the pallet's tree (Poseidon2 KoalaBear, digests as
 * `0x` 48-byte hex). `referenceTree` is an independent reference: the whole tree level
 * by level, as the pallet's frontier builds it. `twin` is the malleability attack: the
 * same field element with `p` added to its first word, a different byte string that
 * reduces to the same value; every entry point must refuse it.
 */
const P = 0x7f00_0001;
const ZERO = '0x' + '00'.repeat(48);

function referenceTree(leaves: string[]) {
    const layers: string[][] = [leaves.slice()];
    for (let l = 0; l < MERKLE_DEPTH; l++) {
        const cur = layers[l]!;
        const next: string[] = [];
        for (let i = 0; i < cur.length; i += 2)
            next.push(hashPair(cur[i]!, cur[i + 1] ?? zeroHash(l)));
        layers.push(next);
    }
    const root = layers[MERKLE_DEPTH]![0] ?? zeroHash(MERKLE_DEPTH);
    const path = (local: number) =>
        Array.from({ length: MERKLE_DEPTH }, (_, l) => layers[l]![(local >> l) ^ 1] ?? zeroHash(l));
    return { root, path };
}

const leavesOf = (n: number, seed = 1) =>
    Array.from({ length: n }, (_, i) => wordsDigest([seed, i, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]));

const bump = (digest: string) => {
    const words = digestWords(digest);
    words[0] = (words[0]! + 1) % P;
    return wordsDigest(words);
};

const twin = (digest: string) => {
    const bytes = Buffer.from(digest.slice(2), 'hex');
    bytes.writeUInt32LE(bytes.readUInt32LE(0) + P, 0);
    return '0x' + bytes.toString('hex');
};

const vectors = JSON.parse(
    readFileSync(new URL('../../fixtures/pq_primitives_vectors.json', import.meta.url), 'utf8')
) as { compress: { left: number[]; right: number[]; output: number[] }[] };

describe('the pallet hash and empty subtrees', () => {
    it('is Poseidon2 KoalaBear compression, with the Rust known answers', () => {
        for (const v of vectors.compress) {
            expect(hashPair(wordsDigest(v.left), wordsDigest(v.right))).toBe(wordsDigest(v.output));
        }
    });

    it('builds the zero ladder from the zero digest', () => {
        expect(zeroHash(0)).toBe(ZERO);
        for (let l = 1; l <= MERKLE_DEPTH; l++)
            expect(zeroHash(l)).toBe(hashPair(zeroHash(l - 1), zeroHash(l - 1)));
        expect(() => zeroHash(21)).toThrow(RangeError);
    });

    it('reads upper and lower case alike', () => {
        const [a, b] = leavesOf(2);
        expect(hashPair(a!.toUpperCase().replace('0X', '0x'), b!)).toBe(hashPair(a!, b!));
    });
});

describe('verifyPath', () => {
    it('refuses a malformed leaf index', () => {
        const leaves = leavesOf(70);
        const ref = referenceTree(leaves);
        for (const leafIndex of [-1, 1.5, Number.NaN, 2 ** 32, Number.POSITIVE_INFINITY]) {
            expect(verifyPath(leaves[65]!, leafIndex, ref.path(65), ref.root)).toBe(false);
        }
    });

    it('rejects a wrong length or a wrong sibling', () => {
        const leaves = leavesOf(70);
        const ref = referenceTree(leaves);
        const path = ref.path(65);
        expect(verifyPath(leaves[65]!, 65, path.slice(0, 19), ref.root)).toBe(false);
        const bad = path.slice();
        bad[7] = bump(bad[7]!);
        expect(verifyPath(leaves[65]!, 65, bad, ref.root)).toBe(false);
    });

    it('refuses a twin (n + p) leaf, sibling or root, and anything not a digest', () => {
        const leaves = leavesOf(70);
        const ref = referenceTree(leaves);
        const path = ref.path(65);
        expect(verifyPath(leaves[65]!, 65, path, ref.root)).toBe(true);
        expect(verifyPath(twin(leaves[65]!), 65, path, ref.root)).toBe(false);
        expect(verifyPath(leaves[65]!, 65, path, twin(ref.root))).toBe(false);
        expect(verifyPath(leaves[65]!, 65, path, '0x12')).toBe(false);
        const shifted = path.slice();
        shifted[3] = twin(shifted[3]!);
        expect(verifyPath(leaves[65]!, 65, shifted, ref.root)).toBe(false);
        const holed = path.slice() as unknown[];
        holed[4] = 42;
        expect(verifyPath(leaves[65]!, 65, holed as string[], ref.root)).toBe(false);
    });
});
