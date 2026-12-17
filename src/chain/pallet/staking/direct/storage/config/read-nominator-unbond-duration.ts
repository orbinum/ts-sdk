import type { SubstrateClient } from '../../../../../substrate/client';
import { stakingReads } from '../staking-reads';
import { fastUnbondOf } from './fast-unbond-of';

/**
 * Eras a nominator's or pool member's unbonded stake stays locked: the full bonding
 * duration while nominators are slashable, or while an era a slash can still reach had
 * them slashable; the fast unbond otherwise.
 */
export async function readNominatorUnbondDuration(substrate: SubstrateClient): Promise<number> {
    const { query, constants } = stakingReads(substrate);
    const best = { at: 'best' } as const;
    const [slashable, bonding, era, fast] = await Promise.all([
        query.Staking.AreNominatorsSlashable.getValue(best),
        constants.Staking.BondingDuration(),
        query.Staking.ActiveEra.getValue(best),
        query.EraPruning.FastUnbond.getValue(best),
    ]);
    return slashable ? bonding : fastUnbondOf(fast, era?.index ?? 0, bonding);
}
