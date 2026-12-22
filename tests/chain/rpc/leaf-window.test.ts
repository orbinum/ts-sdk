import { describe, it, expect } from 'vitest';
import { parseLeafWindow, InvalidLeafWindowError, LEAF_WINDOW_SIZE } from '../../../src/chain/rpc';
import { wordsDigest } from '../../../src/foundation';
import type { RawRpcV2LeafWindow } from '../../../src/chain/rpc/types/raw';

/**
 * Tests for parseLeafWindow.
 *
 * `WORD_AT_P`: a digest whose first little-endian word is the KoalaBear prime, never
 * canonical.
 */
const WORD_AT_P = '0x' + '0100007f' + '00'.repeat(44);
const hex = (n: number) => wordsDigest([n, ...new Array(11).fill(0)]);
const leaves = (n: number) => Array.from({ length: n }, (_, i) => hex(i + 1));
const good = (): RawRpcV2LeafWindow => ({
    window: 1,
    start: LEAF_WINDOW_SIZE,
    total_leaves: LEAF_WINDOW_SIZE + 3,
    leaves: leaves(3),
});

const reason = (raw: unknown, window = 1) => {
    try {
        parseLeafWindow(raw as RawRpcV2LeafWindow, window);
        return null;
    } catch (e) {
        expect(e).toBeInstanceOf(InvalidLeafWindowError);
        return (e as Error).message;
    }
};

describe('parseLeafWindow', () => {
    it('maps the newest window, up to the last leaf', () => {
        expect(parseLeafWindow(good(), 1)).toEqual({
            window: 1,
            start: LEAF_WINDOW_SIZE,
            totalLeaves: LEAF_WINDOW_SIZE + 3,
            leaves: leaves(3),
        });
    });

    it('maps a full window, whatever the pool holds past it', () => {
        const raw = {
            window: 0,
            start: 0,
            total_leaves: 5000,
            leaves: leaves(LEAF_WINDOW_SIZE),
        };
        expect(parseLeafWindow(raw, 0).leaves).toHaveLength(LEAF_WINDOW_SIZE);
    });

    it('returns leaves lowercase', () => {
        const upper = '0x' + hex(7).slice(2).toUpperCase();
        expect(parseLeafWindow({ ...good(), leaves: [upper, hex(2), hex(3)] }, 1).leaves[0]).toBe(
            hex(7)
        );
    });

    it('refuses an answer to another window', () => {
        expect(reason(good(), 2)).toMatch(/window 1, asked for 2/);
        expect(reason({ ...good(), start: 0 })).toMatch(/start 0/);
    });

    it('refuses a pool size that holds no leaf of the window', () => {
        for (const total_leaves of [LEAF_WINDOW_SIZE, 0, -1, 1.5, 2 ** 32, Number.NaN, '2000']) {
            expect(reason({ ...good(), total_leaves })).toMatch(/total_leaves/);
        }
    });

    it('refuses more or fewer leaves than the window holds', () => {
        expect(reason({ ...good(), leaves: leaves(2) })).toMatch(/2 leaves, expected 3/);
        expect(reason({ ...good(), leaves: leaves(4) })).toMatch(/4 leaves, expected 3/);
        const full = { window: 0, start: 0, total_leaves: 5000 };
        expect(reason({ ...full, leaves: leaves(LEAF_WINDOW_SIZE + 1) }, 0)).toMatch(
            /expected 1024/
        );
        expect(reason({ ...good(), leaves: 'none' })).toMatch(/not an array/);
    });

    it('refuses a leaf that is not a canonical digest', () => {
        for (const bad of [WORD_AT_P, '0x00', hex(1).slice(0, -2) + 'zz', 7]) {
            expect(reason({ ...good(), leaves: [hex(1), bad, hex(3)] })).toMatch(/leaves\[1\]/);
        }
    });

    it('refuses what is not an object', () => {
        for (const raw of [null, 'x', 3]) expect(reason(raw)).toMatch(/not an object/);
    });
});
