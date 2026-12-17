import { assertAmount } from '../../../../../shared';

/** `staking.bond_extra`'s argument: a positive amount. */
export function bondExtraCallArgs(value: bigint) {
    assertAmount(value, 'bondExtra.value');
    return { max_additional: value };
}
