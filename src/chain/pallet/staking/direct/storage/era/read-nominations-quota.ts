import type { SubstrateClient } from '../../../../../substrate/client';
import { stakingReads } from '../staking-reads';

/** How many validators a nominator bonding `balance` may back (`StakingApi.nominations_quota`). */
export async function readNominationsQuota(
    substrate: SubstrateClient,
    balance: bigint
): Promise<number> {
    return Number(await stakingReads(substrate).apis.StakingApi.nominations_quota(balance));
}
