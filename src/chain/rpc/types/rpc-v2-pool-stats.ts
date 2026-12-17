import type { RpcV2PoolAssetBalance } from './rpc-v2-pool-asset-balance';

/** The shielded pool's aggregate: root, counts, balances and tree depth. */
export type RpcV2PoolStats = {
    merkleRoot: string;
    commitmentCount: number;
    nullifierCount: number;
    totalBalance: string;
    assetBalances: RpcV2PoolAssetBalance[];
    treeDepth: number;
};
