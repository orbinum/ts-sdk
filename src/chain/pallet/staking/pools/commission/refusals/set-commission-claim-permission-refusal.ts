import type { CommissionRefusal } from '../../types';
import type { CommissionContext } from '../commission-context';
import { isRoot } from './is-root';

/** Why `setCommissionClaimPermission` by `who` would fail, or null. */
export function setCommissionClaimPermissionRefusal(
    ctx: CommissionContext,
    who: string | null
): CommissionRefusal | null {
    return isRoot(ctx, who) ? null : 'DoesNotHavePermission';
}
