/** A leaf window as the node sends it, unchecked. */
export type RawRpcV2LeafWindow = {
    window: number;
    start: number;
    total_leaves: number;
    leaves: string[];
};
