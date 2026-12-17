import { assertU32 } from '../../../../shared';
import { payoutStakersCallArgs } from './payout-stakers-call-args';

/** `payout_stakers_by_page`' arguments: `payoutStakersCallArgs` and a u32 page. */
export function payoutStakersByPageCallArgs(validator: string, era: number, page: number) {
    assertU32(page, 'payoutStakersByPage.page');
    return { ...payoutStakersCallArgs(validator, era), page };
}
