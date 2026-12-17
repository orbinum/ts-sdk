import { toSs58 } from '../../../shared';
import type { AutoPayoutStatus } from '../types';

/**
 * Whether the chain will pay `validator`'s pending reward of `era` on its own:
 * automatic payment is on, the era is not within `ExpiryMargin` eras of leaving
 * staking's history (`safeFrom`, where the chain may drop it before reaching it), and
 * it is queued, or being paid and the cursor has not passed the validator yet. A
 * validator the cursor passed with a reward still pending was skipped (staking refused
 * a page) and needs a claim, as does an era neither queued nor being paid. Without
 * `validator`, answers for the era.
 */
export function paidAutomatically(
    era: number,
    status: AutoPayoutStatus,
    validator?: string
): boolean {
    if (status.paused || era < status.safeFrom) return false;
    if (status.queued.includes(era)) return true;
    const paying = status.paying;
    if (paying?.era !== era) return false;
    if (validator === undefined) return true;
    const at = paying.validators.indexOf(toSs58(validator, 'paidAutomatically'));
    return at >= paying.next.validator;
}
