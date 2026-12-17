/** A page of subtree roots as the node sends it, unchecked. */
export type RawRpcV2SubtreeRoots = {
    tree_id: number;
    level: number;
    tree_leaves: number;
    sealed: boolean;
    root: string;
    start: number;
    roots: string[];
};
