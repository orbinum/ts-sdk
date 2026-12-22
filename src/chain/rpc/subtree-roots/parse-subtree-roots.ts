import { isCanonicalDigestHex } from '../../../foundation';
import { LEAVES_PER_BLOCK, LEAVES_PER_TREE, SUBTREE_LEVEL } from '../../../protocol';
import type { RpcV2SubtreeRoots } from '../types';
import type { RawRpcV2SubtreeRoots } from '../types/raw';
import { InvalidSubtreeRootsError } from './invalid-subtree-roots-error';
import { MAX_SUBTREE_ROOTS_PER_CALL } from './max-subtree-roots-per-call';

/**
 * `raw`, mapped, once it is shown to answer `treeId`, `start` and `count`. The node is
 * not trusted: a wrong root can never make a spend steal (the chain verifies the
 * proof), but an unchecked one can make a wallet build a path that fails on chain
 * after a proof was paid for, or hold memory the response did not justify. So: the
 * level is the one subtree roots live at; tree and start are the ones asked for; the
 * tree holds at most `LEAVES_PER_TREE` leaves; there are no more roots than asked
 * for, than one call serves, or than the tree has blocks past `start`; and every
 * root, the anchoring one too, is a canonical 48-byte digest. Anything off
 * throws `InvalidSubtreeRootsError`.
 */
const isU32 = (n: unknown): n is number =>
    typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < 2 ** 32;

export function parseSubtreeRoots(
    raw: RawRpcV2SubtreeRoots,
    treeId: number,
    start: number,
    count: number
): RpcV2SubtreeRoots {
    const fail = (reason: string): never => {
        throw new InvalidSubtreeRootsError(reason);
    };
    if (!raw || typeof raw !== 'object') fail('not an object');
    if (raw.level !== SUBTREE_LEVEL) fail(`level ${raw.level}, expected ${SUBTREE_LEVEL}`);
    if (raw.tree_id !== treeId) fail(`tree ${raw.tree_id}, asked for ${treeId}`);
    if (raw.start !== start) fail(`start ${raw.start}, asked for ${start}`);
    if (!isU32(raw.tree_leaves) || raw.tree_leaves > LEAVES_PER_TREE) {
        fail(`tree_leaves ${raw.tree_leaves} is not a tree's size`);
    }
    if (typeof raw.sealed !== 'boolean') fail('sealed is not a boolean');
    if (!Array.isArray(raw.roots)) fail('roots is not an array');
    const blocksLeft = Math.max(0, Math.ceil(raw.tree_leaves / LEAVES_PER_BLOCK) - start);
    const limit = Math.min(count, MAX_SUBTREE_ROOTS_PER_CALL, blocksLeft);
    if (raw.roots.length > limit) fail(`${raw.roots.length} roots, at most ${limit} possible`);
    raw.roots.forEach((root, i) => {
        if (!isCanonicalDigestHex(root)) fail(`roots[${i}] is not a canonical 48-byte digest`);
    });
    if (!isCanonicalDigestHex(raw.root)) fail('root is not a canonical 48-byte digest');

    return {
        treeId: raw.tree_id,
        level: raw.level,
        treeLeaves: raw.tree_leaves,
        sealed: raw.sealed,
        root: raw.root,
        start: raw.start,
        roots: raw.roots,
    };
}
