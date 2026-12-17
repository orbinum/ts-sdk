/**
 * How a pool's commission may rise: by at most `maxIncrease` (`Perbill` parts) per
 * change, at least `minDelay` blocks apart. Decreases are never throttled.
 */
export interface CommissionChangeRate {
    maxIncrease: number;
    minDelay: number;
}
