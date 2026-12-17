import type { SubstrateClient } from '../../../../../substrate/client';
import { toSs58 } from '../../../../shared';
import { stakingReads } from '../staking-reads';

/** Era points `stash` earned in `era`, and the era's total. */
export async function readEraPoints(
    substrate: SubstrateClient,
    era: number,
    account: string
): Promise<{ points: number; total: number }> {
    const stash = toSs58(account, 'staking.eraPoints');
    const { total, individual } =
        await stakingReads(substrate).query.Staking.ErasRewardPoints.getValue(era);
    return { points: individual.find(([who]) => who === stash)?.[1] ?? 0, total };
}
