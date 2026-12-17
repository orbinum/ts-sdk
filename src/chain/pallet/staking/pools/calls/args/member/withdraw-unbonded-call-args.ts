import { toSs58 } from '../../../../../shared';
import { NO_SLASHING_SPANS } from '../shared';

/** `withdraw_unbonded`'s arguments: the member. */
export function withdrawUnbondedCallArgs(member: string) {
    return {
        member_account: toSs58(member, 'withdrawUnbonded.member'),
        num_slashing_spans: NO_SLASHING_SPANS,
    };
}
