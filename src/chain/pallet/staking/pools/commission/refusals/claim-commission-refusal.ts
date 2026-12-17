import type { CommissionRefusal } from '../../types';
import type { CommissionContext } from '../commission-context';
import { canClaimCommission } from './can-claim-commission';

/**
 * Why `claimCommission` by `who` would fail, or null. `claimable` is what it would pay
 * (`Pool.rewards.commissionClaimable`).
 */
export function claimCommissionRefusal(
    ctx: CommissionContext,
    who: string | null,
    claimable: bigint
): CommissionRefusal | null {
    if (who !== null && !canClaimCommission(ctx, who)) return 'DoesNotHavePermission';
    if (claimable === 0n) return 'NoPendingCommission';
    if (ctx.commission.current === null) return 'NoCommissionCurrentSet';
    return null;
}
