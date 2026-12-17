import type { SubstrateClient } from '../../../../../substrate/client';
import type { PoolsConfig } from '../../types';
import { optionalNumber } from '../parse';
import { poolsReads } from '../pools-reads';

/** Minimum bonds, limits, the commission cap and the counters. */
export async function readPoolsConfig(substrate: SubstrateClient): Promise<PoolsConfig> {
    const q = poolsReads(substrate).query.NominationPools;
    const [
        minJoinBond,
        minCreateBond,
        maxPools,
        maxPoolMembers,
        maxPoolMembersPerPool,
        globalMaxCommission,
        poolCount,
        memberCount,
        lastPoolId,
        totalValueLocked,
    ] = await Promise.all([
        q.MinJoinBond.getValue(),
        q.MinCreateBond.getValue(),
        q.MaxPools.getValue(),
        q.MaxPoolMembers.getValue(),
        q.MaxPoolMembersPerPool.getValue(),
        q.GlobalMaxCommission.getValue(),
        q.CounterForBondedPools.getValue(),
        q.CounterForPoolMembers.getValue(),
        q.LastPoolId.getValue(),
        q.TotalValueLocked.getValue(),
    ]);
    return {
        minJoinBond: BigInt(minJoinBond),
        minCreateBond: BigInt(minCreateBond),
        maxPools: optionalNumber(maxPools),
        maxPoolMembers: optionalNumber(maxPoolMembers),
        maxPoolMembersPerPool: optionalNumber(maxPoolMembersPerPool),
        globalMaxCommission: optionalNumber(globalMaxCommission),
        poolCount,
        memberCount,
        lastPoolId,
        totalValueLocked: BigInt(totalValueLocked),
    };
}
