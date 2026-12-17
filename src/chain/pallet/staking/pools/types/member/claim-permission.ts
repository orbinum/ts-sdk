/**
 * Who besides the member may act on its rewards: `claimPayoutOther` needs
 * `PermissionlessWithdraw`, `bondExtraOther` needs `PermissionlessCompound`, and
 * `PermissionlessAll` allows both.
 */
export type ClaimPermission =
    | 'Permissioned'
    | 'PermissionlessCompound'
    | 'PermissionlessWithdraw'
    | 'PermissionlessAll';
