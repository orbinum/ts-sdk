import type { SubstrateClient } from '../../../../../substrate/client';
import { privateStakingReads } from '../private-staking-reads';

/**
 * The most eras an entry waits for its shares (`PrivateStaking.MaxEntryWait`): one not
 * settled by then is refunded as an `EntryRefunded` note.
 */
export async function readMaxEntryWait(substrate: SubstrateClient): Promise<number> {
    return Number(await privateStakingReads(substrate).constants.PrivateStaking.MaxEntryWait());
}
