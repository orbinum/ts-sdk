/** A note's Merkle path, its leaf index, the tree's depth and the tree it is in. */
export type RpcV2MerkleProof = {
    path: string[];
    leafIndex: number;
    treeDepth: number;
    treeId: number;
};
