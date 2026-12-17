import { assertAmount } from '../../../../../shared';
import { poolIdArg } from '../shared';

/** `join`'s arguments: a positive amount and the pool. */
export function joinCallArgs(amount: bigint, id: number) {
    assertAmount(amount, 'join.amount');
    return { amount, pool_id: poolIdArg(id, 'join') };
}
