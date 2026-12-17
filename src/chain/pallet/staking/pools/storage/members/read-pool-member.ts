import type { SubstrateClient } from '../../../../../substrate/client';
import { toSs58 } from '../../../../shared';
import type { PoolMember } from '../../types';
import { poolsReads } from '../pools-reads';

/** `account`'s membership, or null when it is in no pool. */
export async function readPoolMember(
    substrate: SubstrateClient,
    account: string
): Promise<PoolMember | null> {
    const who = toSs58(account, 'pools.member');
    const { query, apis } = poolsReads(substrate);
    const q = query.NominationPools;
    const best = { at: 'best' } as const;
    const [member, permission, total, pending] = await Promise.all([
        q.PoolMembers.getValue(who, best),
        q.ClaimPermissions.getValue(who, best),
        apis.NominationPoolsApi.member_total_balance(who, best),
        apis.NominationPoolsApi.pending_rewards(who, best),
    ]);
    if (!member) return null;
    const points = BigInt(member.points);
    const active = points
        ? await apis.NominationPoolsApi.points_to_balance(member.pool_id, points, best)
        : 0n;
    return {
        account: who,
        poolId: member.pool_id,
        points,
        active: BigInt(active),
        total: BigInt(total),
        unbonding: member.unbonding_eras.map(([era, p]) => ({
            era,
            points: BigInt(p),
        })),
        pendingRewards: BigInt(pending),
        claimPermission: permission.type,
    };
}
