import { poolIdArg } from '../shared';

/** `claim_commission`'s argument: the pool. */
export function claimCommissionCallArgs(id: number) {
    return { pool_id: poolIdArg(id, 'claimCommission') };
}
