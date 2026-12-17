/**
 * The commitments of one leaf window (`privacy_getLeafWindow`), read at one block: `start` is
 * the global index of `leaves[0]`, `totalLeaves` the leaves the pool held then. Lowercase `0x`
 * hex, in leaf order; the whole window, or the newest one up to its last leaf.
 */
export type RpcV2LeafWindow = {
    window: number;
    start: number;
    totalLeaves: number;
    leaves: string[];
};
