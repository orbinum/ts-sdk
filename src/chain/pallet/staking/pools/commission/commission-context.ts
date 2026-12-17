import type { PoolCommission, PoolRoles } from '../types';

/**
 * What the commission rules read of the chain: the pool's roles and commission,
 * `GlobalMaxCommission` in `Perbill` parts (null when governance set none), and
 * `block`, the earliest block the transaction can land in (the best block's successor).
 */
export interface CommissionContext {
    roles: PoolRoles;
    commission: PoolCommission;
    globalMax: number | null;
    block: number;
}
