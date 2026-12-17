import { accountIdHexToSs58 } from '../../../../../foundation';
import { assertU32, palletSubAccountId } from '../../../shared';
import { POOLS_PALLET_ID } from './pools-pallet-id';

const seed = (type: 0 | 1, poolId: number) => {
    assertU32(poolId, 'pools.poolId');
    const bytes = new Uint8Array(5);
    bytes[0] = type;
    new DataView(bytes.buffer).setUint32(1, poolId, true);
    return bytes;
};

/** Pool `poolId`'s bonded and reward accounts, in SS58. */
export function poolAccounts(
    poolId: number,
    palletId: string | Uint8Array = POOLS_PALLET_ID
): { bonded: string; reward: string } {
    return {
        bonded: accountIdHexToSs58(palletSubAccountId(palletId, seed(0, poolId)))!,
        reward: accountIdHexToSs58(palletSubAccountId(palletId, seed(1, poolId)))!,
    };
}
