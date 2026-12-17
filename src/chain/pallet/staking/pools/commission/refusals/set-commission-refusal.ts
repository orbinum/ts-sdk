import type { CommissionRefusal, NewPoolCommission } from '../../types';
import type { CommissionContext } from '../commission-context';
import { isThrottled } from '../is-throttled';
import { aboveGlobal } from './above-global';
import { isRoot } from './is-root';

/** Why `setCommission(next)` by `who` would fail, or null. `who` null skips the role check. */
export function setCommissionRefusal(
    ctx: CommissionContext,
    who: string | null,
    next: NewPoolCommission | null
): CommissionRefusal | null {
    if (!isRoot(ctx, who)) return 'DoesNotHavePermission';
    if (next === null) return null;
    if (isThrottled(ctx.commission, next.commission, ctx.block)) {
        return 'CommissionChangeThrottled';
    }
    if (aboveGlobal(ctx, next.commission)) return 'CommissionExceedsGlobalMaximum';
    const max = ctx.commission.max;
    if (max !== null && next.commission > max) return 'CommissionExceedsMaximum';
    return null;
}
