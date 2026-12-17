import type { SubstrateClient } from '../../../../../substrate/client';
import { assertU32 } from '../../../../shared';
import type { PrivatePool } from '../../types';
import { privateStakingReads } from '../private-staking-reads';
import { toPrivatePool } from '../to-private-pool';

/** Pool `poolId`'s private side, or null if its root never opened it. */
export async function readPrivatePool(
    substrate: SubstrateClient,
    poolId: number
): Promise<PrivatePool | null> {
    assertU32(poolId, 'privateStaking.poolId');
    const raw = await privateStakingReads(substrate).query.PrivateStaking.Pools.getValue(poolId, {
        at: 'best',
    });
    return raw ? toPrivatePool(poolId, raw) : null;
}
