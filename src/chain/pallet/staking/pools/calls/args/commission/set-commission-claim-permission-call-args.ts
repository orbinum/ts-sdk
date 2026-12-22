import { toSs58 } from '../../../../../shared';
import type { CommissionClaimPermission } from '../../../types';
import { poolIdArg } from '../shared';

/** `set_commission_claim_permission`'s arguments: `Option<CommissionClaimPermission>`, anyone, one account, or none for the root only. */
export function setCommissionClaimPermissionCallArgs(
    id: number,
    permission: CommissionClaimPermission | null
) {
    const pool_id = poolIdArg(id, 'setCommissionClaimPermission');
    if (permission === null) return { pool_id, permission: undefined };
    switch (permission?.type) {
        case 'Permissionless':
            return {
                pool_id,
                permission: { type: 'Permissionless', value: undefined },
            };
        case 'Account': {
            const value = toSs58(permission.account, 'setCommissionClaimPermission.account');
            return { pool_id, permission: { type: 'Account', value } };
        }
        default:
            throw new Error('setCommissionClaimPermission: not Permissionless, Account or null');
    }
}
