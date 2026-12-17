import type { SubstrateClient } from '../../../../../substrate/client';
import { assertU32 } from '../../../../shared';
import { privateStakingReads } from '../private-staking-reads';

/** The pool a share asset belongs to, or null for any other asset. */
export async function readPrivatePoolOfAsset(
    substrate: SubstrateClient,
    assetId: number
): Promise<number | null> {
    assertU32(assetId, 'privateStaking.assetId');
    return (
        (await privateStakingReads(substrate).query.PrivateStaking.AssetPool.getValue(assetId, {
            at: 'best',
        })) ?? null
    );
}
