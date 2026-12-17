import type { CommissionRefusal } from '../../types';
import type { CommissionContext } from '../commission-context';
import { aboveGlobal } from './above-global';
import { isRoot } from './is-root';

/** Why `setCommissionMax(max)` by `who` would fail, or null: a max only goes down. */
export function setCommissionMaxRefusal(
    ctx: CommissionContext,
    who: string | null,
    max: number
): CommissionRefusal | null {
    if (!isRoot(ctx, who)) return 'DoesNotHavePermission';
    if (aboveGlobal(ctx, max)) return 'CommissionExceedsGlobalMaximum';
    const current = ctx.commission.max;
    if (current !== null && max > current) return 'MaxCommissionRestricted';
    return null;
}
