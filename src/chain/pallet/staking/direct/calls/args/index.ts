/**
 * The call arguments of direct staking's extrinsics: bonding, nominating, validating,
 * kicking, setting session keys, and payouts.
 */
export { amountCallArgs, bondCallArgs, bondExtraCallArgs, payeeArg } from './bonding';
export { kickCallArgs } from './kick-call-args';
export { nominateCallArgs } from './nominate-call-args';
export { payoutStakersByPageCallArgs } from './payout-stakers-by-page-call-args';
export { payoutStakersCallArgs } from './payout-stakers-call-args';
export { setKeysCallArgs } from './set-keys-call-args';
export { validateCallArgs } from './validate-call-args';
