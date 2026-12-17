import type { PoolCommission } from '../types';

/** The rate bounded by `globalMax`: what the pool takes from rewards now. */
export function effectiveCommission(commission: PoolCommission, globalMax: number | null): number {
    const rate = commission.current?.rate ?? 0;
    return globalMax === null ? rate : Math.min(rate, globalMax);
}
