import { toSs58 } from '../../../../../shared';

/** `bond_extra_other`'s arguments: another member's rewards only, as the chain refuses free balance from anyone but the member. */
export function bondExtraOtherCallArgs(member: string) {
    return {
        member: toSs58(member, 'bondExtraOther.member'),
        extra: { type: 'Rewards', value: undefined },
    };
}
