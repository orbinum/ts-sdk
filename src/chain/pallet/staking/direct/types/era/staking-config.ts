/**
 * Chain-wide staking parameters. `activeEraStartMs` is the active era's start in unix
 * ms, null until the era's first block sets it; `plannedEra` is `CurrentEra`, the latest
 * era staking planned, ahead of `activeEra` once the next era's election started (whose
 * snapshot a change may already miss). `maxCommission` is set by governance, `PERBILL`
 * (100 %) when there is no ceiling. `bondingDuration` is the eras a validator's unbonded
 * stake stays locked (also anyone who validated within it), `nominatorUnbondDuration` a
 * nominator's or pool member's; `nominatorsSlashable` whether nominators (and pool
 * members) share their validators' slashes.
 */
export interface StakingConfig {
    activeEra: number | null;
    activeEraStartMs: number | null;
    plannedEra: number | null;
    minNominatorBond: bigint;
    minValidatorBond: bigint;
    minCommission: number;
    maxCommission: number;
    bondingDuration: number;
    nominatorUnbondDuration: number;
    nominatorsSlashable: boolean;
    historyDepth: number;
    sessionsPerEra: number;
}
