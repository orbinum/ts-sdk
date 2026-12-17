import { toSs58 } from '../../../../../shared';
import type { RewardDestination } from '../../../types';

/**
 * `RewardDestination` as PAPI encodes it; `Controller` is deprecated and refused by
 * staking, and anything else is not a payee.
 */
export function payeeArg(payee: RewardDestination, where = 'payee') {
    switch (payee?.type) {
        case 'Account':
            return {
                type: 'Account',
                value: toSs58(payee.account, `${where}.account`),
            };
        case 'Staked':
        case 'Stash':
        case 'None':
            return { type: payee.type, value: undefined };
        default:
            throw new Error(`${where}: not a reward destination`);
    }
}
