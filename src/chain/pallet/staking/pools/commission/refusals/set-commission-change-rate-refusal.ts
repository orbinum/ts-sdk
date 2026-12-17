import type { CommissionChangeRate, CommissionRefusal } from '../../types';
import type { CommissionContext } from '../commission-context';
import { isRoot } from './is-root';

/** Why `setCommissionChangeRate(rate)` by `who` would fail, or null: a rate only gets stricter. */
export function setCommissionChangeRateRefusal(
    ctx: CommissionContext,
    who: string | null,
    rate: CommissionChangeRate
): CommissionRefusal | null {
    if (!isRoot(ctx, who)) return 'DoesNotHavePermission';
    const current = ctx.commission.changeRate;
    if (current && (rate.maxIncrease > current.maxIncrease || rate.minDelay < current.minDelay)) {
        return 'CommissionChangeRateNotAllowed';
    }
    return null;
}
