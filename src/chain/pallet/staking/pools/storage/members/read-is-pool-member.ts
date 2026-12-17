import type { SubstrateClient } from '../../../../../substrate/client';
import { toSs58 } from '../../../../shared';
import { poolsReads } from '../pools-reads';

/** Whether `account` is in a pool at the best block. */
export async function readIsPoolMember(
    substrate: SubstrateClient,
    account: string
): Promise<boolean> {
    const who = toSs58(account, 'pools.member');
    return (
        (await poolsReads(substrate).query.NominationPools.PoolMembers.getValue(who, {
            at: 'best',
        })) != null
    );
}
