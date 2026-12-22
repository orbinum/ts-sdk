import type { ClaimPermission } from '../../../types';
import { unitVariant } from '../shared';

/** `set_claim_permission`'s argument, one of the claim permissions. */
const CLAIM_PERMISSIONS: readonly ClaimPermission[] = [
    'Permissioned',
    'PermissionlessCompound',
    'PermissionlessWithdraw',
    'PermissionlessAll',
];

export function setClaimPermissionCallArgs(permission: ClaimPermission) {
    return {
        permission: unitVariant(permission, CLAIM_PERMISSIONS, 'setClaimPermission.permission'),
    };
}
