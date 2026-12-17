import { NO_SLASHING_SPANS, poolIdArg } from '../shared';

/** `pool_withdraw_unbonded`'s argument: the pool. */
export function poolWithdrawUnbondedCallArgs(id: number) {
    return {
        pool_id: poolIdArg(id, 'poolWithdrawUnbonded'),
        num_slashing_spans: NO_SLASHING_SPANS,
    };
}
