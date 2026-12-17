import type { SubstrateClient } from '../../../../../substrate/client';
import { toSs58 } from '../../../../shared';
import { poolsReads } from '../pools-reads';

/** Rewards `account` could claim now (`NominationPoolsApi.pending_rewards`); 0 outside a pool. */
export async function readPoolPendingRewards(
    substrate: SubstrateClient,
    account: string
): Promise<bigint> {
    const who = toSs58(account, 'pools.pendingRewards');
    return BigInt(
        await poolsReads(substrate).apis.NominationPoolsApi.pending_rewards(who, {
            at: 'best',
        })
    );
}
