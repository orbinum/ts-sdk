import { assertAmount } from '../../../../../shared';
import type { PoolBondExtra } from '../../../types';

/** `BondExtra` as PAPI encodes it. */
export function bondExtraArg(extra: PoolBondExtra, where: string) {
    switch (extra?.type) {
        case 'FreeBalance':
            assertAmount(extra.amount, `${where}.amount`);
            return { type: 'FreeBalance', value: extra.amount };
        case 'Rewards':
            return { type: 'Rewards', value: undefined };
        default:
            throw new Error(`${where}: not FreeBalance or Rewards`);
    }
}
