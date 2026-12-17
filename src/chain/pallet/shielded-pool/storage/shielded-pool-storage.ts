/** The slice of PAPI's untyped API the shielded-pool reads use, so a renamed storage item fails here rather than at every call site. */
export type ShieldedPoolStorage = {
    query: {
        ShieldedPool: {
            PendingFees: {
                getValue(account: string, assetId: number): Promise<bigint | number | string>;
            };
            PoseidonRoot: { getValue(): Promise<string> };
            HistoricPoseidonRoots: {
                getValue(root: string): Promise<number | undefined>;
            };
            SealedRootIndex: { getValue(root: string): Promise<number | undefined> };
            MerkleTreeSize: { getValue(): Promise<bigint | number> };
            TaggedMemosFromLeaf: { getValue(): Promise<unknown> };
            MerkleLeaves: {
                getValue(index: number): Promise<string | { asHex(): string } | undefined>;
            };
        };
        System: { Number: { getValue(): Promise<number> } };
    };
    constants: {
        ShieldedPool: {
            MinSpendFee(): Promise<bigint | number | string>;
            SpendWorkBits(): Promise<number>;
            SpendFeeBytes(): Promise<number>;
        };
    };
};
