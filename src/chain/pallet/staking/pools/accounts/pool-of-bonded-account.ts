import { palletSubAccountSeed } from '../../../shared';
import { POOLS_PALLET_ID } from './pools-pallet-id';

/** The pool whose bonded account `account` is, or null for any other account. */
export function poolOfBondedAccount(
    account: string,
    palletId: string | Uint8Array = POOLS_PALLET_ID
): number | null {
    const bytes = palletSubAccountSeed(palletId, account, 5);
    if (!bytes || bytes[0] !== 0) return null;
    return new DataView(bytes.buffer, bytes.byteOffset).getUint32(1, true);
}
