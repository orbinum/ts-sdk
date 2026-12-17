import type { SubstrateClient } from '../../../../../substrate/client';
import { privateStakingReads } from '../private-staking-reads';

/** `NominationPools.MaxPointsToBalance`: a pool slashed to this points-per-planck takes no one. */
export async function readMaxPointsToBalance(substrate: SubstrateClient): Promise<number> {
    return privateStakingReads(substrate).constants.NominationPools.MaxPointsToBalance();
}
