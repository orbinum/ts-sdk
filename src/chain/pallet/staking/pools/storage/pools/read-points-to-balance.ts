import type { SubstrateClient } from '../../../../../substrate/client';
import { assertU32 } from '../../../../shared';
import { poolsReads } from '../pools-reads';

/** What `points` of pool `id` are worth now (`NominationPoolsApi.points_to_balance`). */
export async function readPointsToBalance(
    substrate: SubstrateClient,
    id: number,
    points: bigint
): Promise<bigint> {
    assertU32(id, 'pools.pointsToBalance.poolId');
    return BigInt(
        await poolsReads(substrate).apis.NominationPoolsApi.points_to_balance(id, points, {
            at: 'best',
        })
    );
}
