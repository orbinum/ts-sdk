import { toSs58 } from '../../../../../shared';
import type { CommissionClaimPermission } from '../../../types';
import { poolIdArg } from '../shared';

/** `set_commission_claim_permission`'s arguments: `Option<CommissionClaimPermission>`, anyone, one account, or none for the root only. */
export function setCommissionClaimPermissionCallArgs(
    id: number,
    permission: CommissionClaimPermission | null
) {
    const pool_id = poolIdArg(id, 'setCommissionClaimPermission');
    switch (permission === null ? null : permission?.type) {
        case null:
            return { pool_id, permission: undefined };
        case 'Permissionless':
            return {
                pool_id,
                permission: { type: 'Permissionless', value: undefined },
            };
        case 'Account': {
            const { account } = permission as { account: string };
            const value = toSs58(account, 'setCommissionClaimPermission.account');
            return { pool_id, permission: { type: 'Account', value } };
        }
        default:
            throw new Error('setCommissionClaimPermission: not Permissionless, Account or null');
    }
}
