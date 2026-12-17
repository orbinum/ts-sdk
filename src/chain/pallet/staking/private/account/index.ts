/**
 * A pool's private member `m_P`: the keyless account that holds every private member's
 * stake, `PalletId(*b"orb/pstk").into_sub_account_truncating(pool_id)`, i.e.
 * `"modl" ‖ "orb/pstk" ‖ u32_le(pool_id)` zero-padded to 32 bytes. It is a bound spend's
 * recipient, so the proof names it.
 */
export { PRIVATE_STAKING_PALLET_ID } from './private-staking-pallet-id';
export { privateMemberAccountId } from './private-member-account-id';
export { privateMemberAddress } from './private-member-address';
export { privateMemberPoolId } from './private-member-pool-id';
export { privateShareAssetMetadata } from './private-share-asset-metadata';
