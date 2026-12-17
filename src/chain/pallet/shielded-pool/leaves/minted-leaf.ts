/** A note the chain minted itself (`NoteMinted`), as plain data; the commitment as lowercase `0x` hex. */
export interface MintedLeaf {
    commitment: string;
    assetId: number;
    value: bigint;
    leafIndex: number;
}
