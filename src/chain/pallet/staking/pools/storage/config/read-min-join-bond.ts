import type { SubstrateClient } from '../../../../../substrate/client';
import { poolsReads } from '../pools-reads';

/** The least a member may join with (`MinJoinBond`), in planck. */
export async function readMinJoinBond(substrate: SubstrateClient): Promise<bigint> {
    return BigInt(
        await poolsReads(substrate).query.NominationPools.MinJoinBond.getValue({
            at: 'best',
        })
    );
}
