/**
 * A nomination pool's keyless accounts, as the pools pallet derives them:
 * `PalletId::into_sub_account_truncating((AccountType, pool_id))`, `AccountType` one
 * byte (bonded 0, reward 1) and the pool id a little-endian u32. `palletId` defaults to
 * the runtime's `PoolsPalletId`; pass the `NominationPools.PalletId` constant to follow
 * it.
 */
export { poolAccounts } from './pool-accounts';
export { poolOfBondedAccount } from './pool-of-bonded-account';
export { POOLS_PALLET_ID } from './pools-pallet-id';
