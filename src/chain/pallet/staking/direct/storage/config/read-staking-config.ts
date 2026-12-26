import type { SubstrateClient } from '../../../../../substrate/client';
import type { StakingConfig } from '../../types';
import { stakingReads } from '../staking-reads';
import { readMaxCommission } from './read-max-commission';
import { readNominatorUnbondDuration } from './read-nominator-unbond-duration';

/**
 * Era, minimum bonds, the commission floor and ceiling, and the era constants. The
 * nominators' unbonding is read on its own, all at the best block: matched against the
 * finalized era here, it would read as the full bonding duration at every era change.
 */
export async function readStakingConfig(substrate: SubstrateClient): Promise<StakingConfig> {
    const { query, constants } = stakingReads(substrate);
    const [
        era,
        planned,
        minNominatorBond,
        minValidatorBond,
        minCommission,
        maxCommission,
        bonding,
        nominatorsSlashable,
        nominatorUnbondDuration,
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
        query.Staking.AreNominatorsSlashable.getValue({ at: 'best' }),
        readNominatorUnbondDuration(substrate),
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
        nominatorUnbondDuration,
        nominatorsSlashable,
        historyDepth: history,
        sessionsPerEra: sessions,
    };
}
