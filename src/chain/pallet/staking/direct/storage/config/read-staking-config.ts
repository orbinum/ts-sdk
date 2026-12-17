import type { SubstrateClient } from '../../../../../substrate/client';
import type { StakingConfig } from '../../types';
import { stakingReads } from '../staking-reads';
import { fastUnbondOf } from './fast-unbond-of';
import { readMaxCommission } from './read-max-commission';

/** Era, minimum bonds, the commission floor and ceiling, and the era constants. */
export async function readStakingConfig(substrate: SubstrateClient): Promise<StakingConfig> {
    const { query, constants } = stakingReads(substrate);
    const best = { at: 'best' } as const;
    const [
        era,
        planned,
        minNominatorBond,
        minValidatorBond,
        minCommission,
        maxCommission,
        bonding,
        nominatorsSlashable,
        fastUnbond,
        history,
        sessions,
    ] = await Promise.all([
        query.Staking.ActiveEra.getValue(),
        query.Staking.CurrentEra.getValue(),
        query.Staking.MinNominatorBond.getValue(),
        query.Staking.MinValidatorBond.getValue(),
        query.Staking.MinCommission.getValue(),
        readMaxCommission(substrate),
        constants.Staking.BondingDuration(),
        query.Staking.AreNominatorsSlashable.getValue(best),
        query.EraPruning.FastUnbond.getValue(best),
        constants.Staking.HistoryDepth(),
        constants.Staking.SessionsPerEra(),
    ]);
    return {
        activeEra: era ? era.index : null,
        activeEraStartMs: era?.start != null ? Number(era.start) : null,
        plannedEra: planned ?? null,
        minNominatorBond: BigInt(minNominatorBond),
        minValidatorBond: BigInt(minValidatorBond),
        minCommission,
        maxCommission,
        bondingDuration: bonding,
        nominatorUnbondDuration: nominatorsSlashable
            ? bonding
            : fastUnbondOf(fastUnbond, era?.index ?? 0, bonding),
        nominatorsSlashable,
        historyDepth: history,
        sessionsPerEra: sessions,
    };
}
