import { palletSubAccountSeed } from '../../../shared';
import { PRIVATE_STAKING_PALLET_ID } from './private-staking-pallet-id';

/**
 * The pool whose private member `account` (SS58 or AccountId32 hex) is, or null for any
 * other account. Pool ids start at 1: the seedless account is the pallet's own.
 */
export function privateMemberPoolId(
    account: string | null | undefined,
    palletId: string | Uint8Array = PRIVATE_STAKING_PALLET_ID
): number | null {
    if (!account) return null;
    const seed = palletSubAccountSeed(palletId, account, 4);
    if (!seed) return null;
    const poolId = new DataView(seed.buffer, seed.byteOffset).getUint32(0, true);
    return poolId > 0 ? poolId : null;
}
