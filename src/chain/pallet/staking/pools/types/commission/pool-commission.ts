import type { CommissionChangeRate } from './commission-change-rate';
import type { CommissionClaimPermission } from './commission-claim-permission';

/**
 * A pool's commission on its members' rewards. `current` is the rate in `Perbill` parts
 * and the account paid, null when the pool takes none; `max` can only be lowered once
 * set, `changeRate` only made stricter; `throttleFrom` is the block the change rate
 * counts `minDelay` from (the last change); `claimPermission` who besides the root may
 * claim it, null for the root only.
 */
export interface PoolCommission {
    current: { rate: number; payee: string } | null;
    max: number | null;
    changeRate: CommissionChangeRate | null;
    throttleFrom: number | null;
    claimPermission: CommissionClaimPermission | null;
}
