import type { RawRpcV2PoolAssetBalance } from './raw-pool-asset-balance';

/**
 * Pool statistics as the node sends them; `u128` amounts travel as decimal strings.
 * `request<T>()` asserts this shape and validates nothing: `getPoolStats` checks it.
 */
export type RawRpcV2PoolStats = {
    merkle_root: string;
    commitment_count: number;
    nullifier_count: number;
    total_balance: string;
    asset_balances: RawRpcV2PoolAssetBalance[];
    tree_depth: number;
};
