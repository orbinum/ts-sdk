import { isCanonicalDigestHex } from '../../../foundation';
import type { RpcV2LeafWindow } from '../types';
import type { RawRpcV2LeafWindow } from '../types/raw';
import { InvalidLeafWindowError } from './invalid-leaf-window-error';
import { LEAF_WINDOW_SIZE } from './leaf-window-size';

/**
 * `raw`, mapped, once it is shown to answer `window`. The node is not trusted: a wrong leaf can
 * never make a spend steal (the path built from it must fold to the root the chain anchors), but
 * an unchecked one can make a wallet hold memory the answer did not justify or prove against a
 * window it did not ask for. So: the window and its first leaf are the ones asked for; the pool
 * holds a leaf there; there are exactly as many leaves as the window has up to the pool's last
 * (never more than `LEAF_WINDOW_SIZE`); and each is a canonical 48-byte digest. Leaves come back
 * lowercase. Anything off throws `InvalidLeafWindowError`.
 */
const isU32 = (n: unknown): n is number =>
    typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < 2 ** 32;

export function parseLeafWindow(raw: RawRpcV2LeafWindow, window: number): RpcV2LeafWindow {
    const fail = (reason: string): never => {
        throw new InvalidLeafWindowError(reason);
    };
    if (!raw || typeof raw !== 'object') fail('not an object');
    if (raw.window !== window) fail(`window ${raw.window}, asked for ${window}`);
    const start = window * LEAF_WINDOW_SIZE;
    if (raw.start !== start) fail(`start ${raw.start}, expected ${start}`);
    if (!isU32(raw.total_leaves) || raw.total_leaves <= start) {
        fail(`total_leaves ${raw.total_leaves} holds no leaf of window ${window}`);
    }
    if (!Array.isArray(raw.leaves)) fail('leaves is not an array');
    const expected = Math.min(LEAF_WINDOW_SIZE, raw.total_leaves - start);
    if (raw.leaves.length !== expected) fail(`${raw.leaves.length} leaves, expected ${expected}`);
    raw.leaves.forEach((leaf, i) => {
        if (!isCanonicalDigestHex(leaf)) fail(`leaves[${i}] is not a canonical 48-byte digest`);
    });
    return {
        window: raw.window,
        start: raw.start,
        totalLeaves: raw.total_leaves,
        leaves: raw.leaves.map((leaf) => leaf.toLowerCase()),
    };
}
