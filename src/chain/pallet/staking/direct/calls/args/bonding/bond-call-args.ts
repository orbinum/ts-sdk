import { assertAmount } from '../../../../../shared';
import type { RewardDestination } from '../../../types';
import { payeeArg } from './payee-arg';

/** `staking.bond`'s arguments: a positive amount and a reward destination. */
export function bondCallArgs(value: bigint, payee: RewardDestination) {
    assertAmount(value, 'bond.value');
    return { value, payee: payeeArg(payee, 'bond.payee') };
}
