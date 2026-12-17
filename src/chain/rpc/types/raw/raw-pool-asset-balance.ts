/** One asset's pool balance as the node sends it: a `u128` as a decimal string. */
export type RawRpcV2PoolAssetBalance = {
    asset_id: number;
    balance: string;
};
