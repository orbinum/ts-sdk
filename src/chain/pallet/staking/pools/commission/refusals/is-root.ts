import type { CommissionContext } from '../commission-context';

/** Whether `who` is the pool's root; null (an unknown signer) skips the role check. */
export const isRoot = (ctx: CommissionContext, who: string | null) =>
    who === null || ctx.roles.root === who;
