import { toSs58 } from '../../../../../shared';

/** `claim_payout_other`'s argument: the member. */
export function claimPayoutOtherCallArgs(member: string) {
    return { other: toSs58(member, 'claimPayoutOther.member') };
}
