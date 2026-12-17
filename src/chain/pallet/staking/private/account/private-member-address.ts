import { accountIdHexToSs58 } from '../../../../../foundation';
import { privateMemberAccountId } from './private-member-account-id';
import { PRIVATE_STAKING_PALLET_ID } from './private-staking-pallet-id';

/** `m_P` of `poolId` in SS58. */
export function privateMemberAddress(
    poolId: number,
    palletId: string | Uint8Array = PRIVATE_STAKING_PALLET_ID
): string {
    return accountIdHexToSs58(privateMemberAccountId(poolId, palletId))!;
}
