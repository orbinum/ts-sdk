/** Who besides the root may claim a pool's commission: anyone, or one account. */
export type CommissionClaimPermission =
    | { type: 'Permissionless' }
    | { type: 'Account'; account: string };
