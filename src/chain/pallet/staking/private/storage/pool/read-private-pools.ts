import type { SubstrateClient } from '../../../../../substrate/client';
import type { PrivatePool } from '../../types';
import { privateStakingReads } from '../private-staking-reads';
import { toPrivatePool } from '../to-private-pool';

/** Every pool ever opened to private members, by pool id. */
export async function readPrivatePools(substrate: SubstrateClient): Promise<PrivatePool[]> {
    const entries = await privateStakingReads(substrate).query.PrivateStaking.Pools.getEntries({
        at: 'best',
    });
    return entries
        .filter((e) => e.value !== undefined)
        .map((e) => toPrivatePool(e.keyArgs[0], e.value!))
        .toSorted((a, b) => a.poolId - b.poolId);
}
