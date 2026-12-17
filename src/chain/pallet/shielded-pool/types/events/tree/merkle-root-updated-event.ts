/**
 * `MerkleRootUpdated { old_root, new_root, tree_size }`, after every tree update.
 * `treeSize` is the total leaves ever inserted, GLOBAL across the forest, never the
 * current tree's size: dense and monotonic, as indexer chunking and scan cursors rely
 * on; the per-tree size is `treeSize % LEAVES_PER_TREE`.
 */
export type MerkleRootUpdatedEvent = {
    oldRoot: string;
    newRoot: string;
    treeSize: number;
};
