import type { StakingConfig } from '../types';

/**
 * The eras whose rewards `payoutStakers` can still pay: from the oldest staking keeps
 * (`plannedEra - historyDepth`) to the last closed one (`activeEra - 1`). Null before
 * an era closed.
 */
export function claimableEras(
    config: Pick<StakingConfig, 'activeEra' | 'plannedEra' | 'historyDepth'>
): { from: number; to: number } | null {
    const { activeEra, historyDepth } = config;
    if (activeEra === null || activeEra === 0) return null;
    const planned = config.plannedEra ?? activeEra;
    return { from: Math.max(0, planned - historyDepth), to: activeEra - 1 };
}
