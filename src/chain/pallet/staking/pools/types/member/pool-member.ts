import type { ClaimPermission } from './claim-permission';
import type { PoolUnbondingChunk } from './pool-unbonding-chunk';

/**
 * One member's position in its pool: `points` still bonded, `active` what they are
 * worth now, `total` bonded plus unbonding (`member_total_balance`), and
 * `pendingRewards` what `claimPayout` would pay now, all in planck.
 */
export interface PoolMember {
    account: string;
    poolId: number;
    points: bigint;
    active: bigint;
    total: bigint;
    unbonding: PoolUnbondingChunk[];
    pendingRewards: bigint;
    claimPermission: ClaimPermission;
}
