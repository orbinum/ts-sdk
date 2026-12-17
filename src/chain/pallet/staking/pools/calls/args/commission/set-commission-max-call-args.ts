import { perbillArg, poolIdArg } from '../shared';

/** `set_commission_max`'s arguments: the pool and a `Perbill` max. */
export function setCommissionMaxCallArgs(id: number, max: number) {
    return {
        pool_id: poolIdArg(id, 'setCommissionMax'),
        max_commission: perbillArg(max, 'setCommissionMax.max'),
    };
}
