import { poolIdArg } from '../shared';

/** `adjust_pool_deposit`'s argument: the pool. */
export function adjustPoolDepositCallArgs(id: number) {
    return { pool_id: poolIdArg(id, 'adjustPoolDeposit') };
}
