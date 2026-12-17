import type { SubstrateClient } from '../../../../../substrate/client';
import { privateStakingReads } from '../private-staking-reads';

/**
 * Whether pool `poolId` takes no more entries in era `era`: every one of its `MaxPages`
 * entry pages holds `MaxQueue` entries.
 */
export async function readEntryQueueFull(
    substrate: SubstrateClient,
    poolId: number,
    era: number
): Promise<boolean> {
    const { query, constants } = privateStakingReads(substrate);
    const [pages, maxQueue, maxPages] = await Promise.all([
        query.PrivateStaking.Entries.getEntries(poolId, { at: 'best' }),
        constants.PrivateStaking.MaxQueue(),
        constants.PrivateStaking.MaxPages(),
    ]);
    const full = pages.filter(
        ({ keyArgs: [, [e]], value }) => e === era && value.length >= maxQueue
    );
    return full.length >= maxPages;
}
