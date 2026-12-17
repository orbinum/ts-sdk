import { toSs58 } from '../../../../../shared';
import type { NewPoolCommission } from '../../../types';
import { perbillArg, poolIdArg } from '../shared';

/** `set_commission`'s arguments: `Option<(Perbill, AccountId)>`, the rate and its payee, or none to remove the commission. */
export function setCommissionCallArgs(id: number, next: NewPoolCommission | null) {
    const pool_id = poolIdArg(id, 'setCommission');
    if (next === null) return { pool_id, new_commission: undefined };
    if (typeof next !== 'object') throw new Error('setCommission: not a commission or null');
    return {
        pool_id,
        new_commission: [
            perbillArg(next.commission, 'setCommission.commission'),
            toSs58(next.payee, 'setCommission.payee'),
        ],
    };
}
