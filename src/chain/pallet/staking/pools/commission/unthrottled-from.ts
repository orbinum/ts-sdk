import type { PoolCommission } from '../types';
import { isThrottled } from './is-throttled';

/**
 * The first block from which `to` is not throttled, or null when no wait helps (the
 * increase is larger than `maxIncrease`).
 */
export function unthrottledFrom(
    commission: PoolCommission,
    to: number,
    block: number
): number | null {
    if (!isThrottled(commission, to, block)) return block;
    const rate = commission.changeRate;
    const current = commission.current?.rate ?? 0;
    if (!rate || to - current > rate.maxIncrease || commission.throttleFrom === null) return null;
    return commission.throttleFrom + rate.minDelay;
}
