import { assertU32, toSs58 } from '../../../../shared';

/** `payout_stakers`' arguments: the validator and a u32 era. */
export function payoutStakersCallArgs(validator: string, era: number) {
    assertU32(era, 'payoutStakers.era');
    return { validator_stash: toSs58(validator, 'payoutStakers.validator'), era };
}
