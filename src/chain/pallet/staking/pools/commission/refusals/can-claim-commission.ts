import type { CommissionContext } from '../commission-context';

/** Whether `who` may claim: the root always, anyone when permissionless, or the named account. */
export function canClaimCommission(ctx: CommissionContext, who: string): boolean {
    const permission = ctx.commission.claimPermission;
    if (ctx.roles.root === who || permission?.type === 'Permissionless') return true;
    return permission?.type === 'Account' && permission.account === who;
}
