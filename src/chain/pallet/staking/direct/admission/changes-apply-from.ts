import type { StakingConfig } from '../types';

/**
 * The first era a nomination or bond change made now can count in: the era after the
 * latest planned one (`plannedEra + 1`; one era later than `activeEra + 1` once the next
 * election started, whose snapshot it may miss). Null before staking has an era. A
 * commission change can land one era earlier: staking reads it when it fetches the
 * election's result, not in the snapshot.
 */
export function changesApplyFrom(
    config: Pick<StakingConfig, 'activeEra' | 'plannedEra'>
): number | null {
    const latest = config.plannedEra ?? config.activeEra;
    return latest === null ? null : latest + 1;
}
