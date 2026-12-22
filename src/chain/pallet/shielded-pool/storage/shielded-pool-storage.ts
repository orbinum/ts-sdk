/** The slice of PAPI's untyped API the shielded-pool reads use, so a renamed storage item fails here rather than at every call site. */
type At = { at: 'best' };
type Quote = bigint | number | string | undefined;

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
    apis: {
        ShieldedPoolRuntimeApi: {
            fee_parameters(at: At): Promise<{
                storage_weight: bigint | number | string;
                boundary_fee: number;
                boundary_fee_cap: bigint | number | string;
            }>;
            storage_price(at: At): Promise<bigint | number | string>;
            transfer_fee(asset: number, memoLens: number[], at: At): Promise<Quote>;
            unshield_fee(asset: number, changeMemoLen: number | undefined, at: At): Promise<Quote>;
            bound_spend_fee(
                asset: number,
                changeMemoLen: number | undefined,
                action: Uint8Array,
                at: At
            ): Promise<Quote>;
            boundary_fee(asset: number, amount: bigint, at: At): Promise<bigint | number | string>;
        };
    };
    constants: {
        ShieldedPool: {
            SpendWorkBits(): Promise<number>;
            SpendFeeBytes(): Promise<number>;
        };
    };
};
