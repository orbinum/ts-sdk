/**
 * Chain-wide pool parameters and counters. Limits are null when uncapped;
 * `globalMaxCommission` is in `Perbill` parts; `totalValueLocked` is what every pool
 * bonds together, in planck.
 */
export interface PoolsConfig {
    minJoinBond: bigint;
    minCreateBond: bigint;
    maxPools: number | null;
    maxPoolMembers: number | null;
    maxPoolMembersPerPool: number | null;
    globalMaxCommission: number | null;
    poolCount: number;
    memberCount: number;
    lastPoolId: number;
    totalValueLocked: bigint;
}
