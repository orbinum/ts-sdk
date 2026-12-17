import type { SubstrateClient } from '../../../../../substrate/client';
import { assertU32 } from '../../../../shared';
import { privateStakingReads } from '../private-staking-reads';

/**
 * Whether pool `poolId`'s private member still holds the BN254 shares' stake being swept
 * (`PrivateStaking.Sweeps`): until it is gone the pool cannot be opened or closed to
 * private members.
 */
export async function readPoolSweeping(
    substrate: SubstrateClient,
    poolId: number
): Promise<boolean> {
    assertU32(poolId, 'privateStaking.poolId');
    const sweep = await privateStakingReads(substrate).query.PrivateStaking.Sweeps.getValue(
        poolId,
        { at: 'best' }
    );
    return sweep !== undefined && sweep !== null;
}
