import type { PoolCommission } from '../types';

/**
 * Whether the change rate refuses moving the commission to `to` at `block`: an increase
 * larger than `maxIncrease`, or sooner than `minDelay` blocks after the last change.
 */
export function isThrottled(commission: PoolCommission, to: number, block: number): boolean {
    const rate = commission.changeRate;
    if (!rate) return false;
    const current = commission.current?.rate ?? 0;
    if (to <= current) return false;
    if (to - current > rate.maxIncrease) return true;
    if (commission.throttleFrom === null) return true;
    return rate.minDelay !== 0 && block - commission.throttleFrom < rate.minDelay;
}
