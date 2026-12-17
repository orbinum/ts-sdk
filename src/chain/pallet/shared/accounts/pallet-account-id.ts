import { palletSubAccountId } from './pallet-sub-account-id';

/** The pallet's own account, as `PalletId::into_account_truncating`: no seed. */
export function palletAccountId(palletId: string | Uint8Array): string {
    return palletSubAccountId(palletId, new Uint8Array());
}
