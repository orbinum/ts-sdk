/** A commitment a transaction inserted in the tree (lowercase `0x` hex) and the leaf it took. */
export type TxLeaf = {
    commitment: string;
    leafIndex: number;
};
