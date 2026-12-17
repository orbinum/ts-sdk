import type { SubstrateClient } from '../../../../../substrate/client';
import { toSs58 } from '../../../../shared';
import { stakingReads } from '../staking-reads';

/** Whether `validator` has an unclaimed reward page in `era` (`StakingApi.pending_rewards`). */
export function readPendingRewards(
    substrate: SubstrateClient,
    era: number,
    validator: string
): Promise<boolean> {
    return stakingReads(substrate).apis.StakingApi.pending_rewards(
        era,
        toSs58(validator, 'staking.pendingRewards'),
        { at: 'best' }
    );
}
