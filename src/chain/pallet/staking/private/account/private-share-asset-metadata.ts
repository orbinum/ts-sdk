/**
 * The share asset the runtime registers for pool `poolId` when its root opens it
 * (`issue_asset`): `Private stake in pool #N`, symbol `sN`, 18 decimals.
 */
export function privateShareAssetMetadata(poolId: number): {
    name: string;
    symbol: string;
    decimals: number;
} {
    return {
        name: `Private stake in pool #${poolId}`,
        symbol: `s${poolId}`,
        decimals: 18,
    };
}
