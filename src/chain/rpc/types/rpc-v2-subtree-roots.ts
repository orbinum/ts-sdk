/**
 * One page of a tree's level-6 subtree roots (`privacy_getSubtreeRoots`), with the
 * root the tree anchors to at the same state. Hex values are canonical 48-byte digests. `treeLeaves` is the leaves in the tree (its capacity once sealed)
 * and `start` the index of `roots[0]` within the level.
 */
export type RpcV2SubtreeRoots = {
    treeId: number;
    level: number;
    treeLeaves: number;
    sealed: boolean;
    root: string;
    start: number;
    roots: string[];
};
