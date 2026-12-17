import { assertU32 } from '../../../../../shared';
import type { CommissionChangeRate } from '../../../types';
import { perbillArg, poolIdArg } from '../shared';

/** `set_commission_change_rate`'s arguments: the pool, a `Perbill` max increase and a u32 min delay. */
export function setCommissionChangeRateCallArgs(id: number, rate: CommissionChangeRate) {
    const pool_id = poolIdArg(id, 'setCommissionChangeRate');
    if (typeof rate !== 'object' || rate === null) {
        throw new Error('setCommissionChangeRate: not a change rate');
    }
    assertU32(rate.minDelay, 'setCommissionChangeRate.minDelay');
    return {
        pool_id,
        change_rate: {
            max_increase: perbillArg(rate.maxIncrease, 'setCommissionChangeRate.maxIncrease'),
            min_delay: rate.minDelay,
        },
    };
}
