/** Points a member unbonds, withdrawable from `era` (`withdrawUnbonded`). */
export interface PoolUnbondingChunk {
    era: number;
    points: bigint;
}
