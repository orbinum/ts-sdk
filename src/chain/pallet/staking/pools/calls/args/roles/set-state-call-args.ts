import type { PoolState } from '../../../types';
import { poolIdArg, unitVariant } from '../shared';

const POOL_STATES: readonly PoolState[] = ['Open', 'Blocked', 'Destroying'];

/** `set_state`'s arguments: the pool and its new state. */
export function setStateCallArgs(id: number, state: PoolState) {
    return {
        pool_id: poolIdArg(id, 'setState'),
        state: unitVariant(state, POOL_STATES, 'setState.state'),
    };
}
