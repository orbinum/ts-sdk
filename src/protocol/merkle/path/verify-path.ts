import { isCanonicalDigestHex } from '../../../foundation/crypto';
import { isValidLeafIndex, LEAVES_PER_TREE } from '../../forest';
import { MERKLE_DEPTH } from '../geometry';
import { hashPair } from '../hash';

/**
 * Whether `path` takes `leaf` at `leafIndex` to `root`. Every value must be a canonical
 * digest: a word reduced mod p would hash like another value, so a path, leaf or root
 * spelled out of range would pass as one the chain never stored. False, never a throw,
 * for anything malformed.
 */
export function verifyPath(
    leaf: string,
    leafIndex: number,
    path: readonly string[],
    root: string
): boolean {
    if (!Array.isArray(path) || path.length !== MERKLE_DEPTH || !isValidLeafIndex(leafIndex)) {
        return false;
    }
    if (!isCanonicalDigestHex(leaf) || !isCanonicalDigestHex(root)) return false;
    for (let level = 0; level < MERKLE_DEPTH; level++) {
        if (!isCanonicalDigestHex(path[level])) return false;
    }
    const local = leafIndex % LEAVES_PER_TREE;
    let cur = leaf;
    for (let level = 0; level < MERKLE_DEPTH; level++) {
        cur = (local >> level) & 1 ? hashPair(path[level]!, cur) : hashPair(cur, path[level]!);
    }
    return cur === root.toLowerCase();
}
