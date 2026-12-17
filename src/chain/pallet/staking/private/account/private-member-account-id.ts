import { assertU32 } from '../../../shared';
import { palletSubAccountId } from '../../../shared';
import { PRIVATE_STAKING_PALLET_ID } from './private-staking-pallet-id';

const u32le = (n: number) => {
    const bytes = new Uint8Array(4);
    new DataView(bytes.buffer).setUint32(0, n, true);
    return bytes;
};

/**
 * `m_P` of `poolId` as `0x` AccountId32 hex. `palletId` defaults to the runtime's
 * `PrivateStakingId`; pass the `PrivateStaking.PrivateStakingId` constant to follow it.
 */
export function privateMemberAccountId(
    poolId: number,
    palletId: string | Uint8Array = PRIVATE_STAKING_PALLET_ID
): string {
    assertU32(poolId, 'privateStaking.poolId');
    return palletSubAccountId(palletId, u32le(poolId));
}
