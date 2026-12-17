/**
 * `TreeSealed { tree_id, final_root, first_leaf_index, leaf_count }`: a tree filled and
 * the forest moved to the next. `finalRoot` is a permanent spend anchor; `leafCount` is
 * always the tree's capacity.
 */
export type TreeSealedEvent = {
    treeId: number;
    finalRoot: string;
    firstLeafIndex: number;
    leafCount: number;
};
