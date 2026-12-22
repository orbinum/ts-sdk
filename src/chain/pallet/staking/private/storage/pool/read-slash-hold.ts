import type { SubstrateClient } from '../../../../../substrate/client';
import { assertU32 } from '../../../../shared';
import { privateStakingReads } from '../private-staking-reads';

/**
 * The era from which pool `poolId` takes entries again after a deferred slash named it
 * (`PrivateStaking.SlashHolds`: the era after the slash applies), or null when no slash
 * ever held it. The hold is over once the active era reaches it.
 */
export async function readSlashHold(
    substrate: SubstrateClient,
    poolId: number
): Promise<number | null> {
    assertU32(poolId, 'privateStaking.slashHold.poolId');
    const until = await privateStakingReads(substrate).query.PrivateStaking.SlashHolds.getValue(
        poolId,
        { at: 'best' }
    );
    if (until === undefined) return null;
    assertU32(until, 'privateStaking.slashHold');
    return until;
}
