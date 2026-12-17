/**
 * Why the chain would refuse a commission call, by its error name: not the root (or not
 * allowed to claim), above the global or the pool's max, a max above the current one, a
 * looser change rate, an increase the change rate throttles, or nothing to claim.
 */
export type CommissionRefusal =
    | 'DoesNotHavePermission'
    | 'CommissionExceedsGlobalMaximum'
    | 'CommissionExceedsMaximum'
    | 'MaxCommissionRestricted'
    | 'CommissionChangeRateNotAllowed'
    | 'CommissionChangeThrottled'
    | 'NoPendingCommission'
    | 'NoCommissionCurrentSet';
