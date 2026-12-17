import type { PoolBondExtra } from '../../../types';
import { bondExtraArg } from '../shared';

/** `bond_extra`'s argument: free balance or the pending rewards. */
export function bondExtraCallArgs(extra: PoolBondExtra) {
    return { extra: bondExtraArg(extra, 'bondExtra.extra') };
}
