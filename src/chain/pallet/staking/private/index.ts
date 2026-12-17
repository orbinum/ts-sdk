/**
 * Private staking (runtime spec 22): nomination pools joined with shielded notes. A
 * pool's root opens it (`setPrivate`); the pallet then holds one membership in it and
 * issues a share asset whose notes are shares of that membership. Entering and leaving
 * are unsigned bound spends the wallet builds; this reads what they need, prices and
 * admits them, and signs the root's switch.
 */
export {
    PRIVATE_STAKING_PALLET_ID,
    privateMemberAccountId,
    privateMemberAddress,
    privateMemberPoolId,
    privateShareAssetMetadata,
} from './account';
export {
    privateMinFeeShares,
    privateOwnedValue,
    privatePartOf,
    privateShareValue,
    privateSharesFor,
} from './pricing';
export { PrivateStakingModule } from './private-staking-module';
export { privateExitRefusal, privateExitValue } from './redeem';
export type {
    PrivateEntryRefusal,
    PrivateExitRefusal,
    PrivateExitState,
    PrivatePool,
    PrivatePoolQuote,
    PrivateWindDown,
} from './types';
