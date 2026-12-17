import type { SubstrateClient } from '../../../../../substrate/client';
import { readNominatorUnbondDuration } from '../../../direct/storage';

/**
 * Eras an exit (or a refunded entry) waits before its ORB is minted: the nominator
 * unbonding the pallet gets (`nominator_bonding_duration`), the fast unbond while
 * nominators are not slashable, the full bonding duration otherwise.
 */
export function readExitUnbondingEras(substrate: SubstrateClient): Promise<number> {
    return readNominatorUnbondDuration(substrate);
}
