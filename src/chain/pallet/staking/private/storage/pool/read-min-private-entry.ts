import type { SubstrateClient } from '../../../../../substrate/client';
import { privateStakingReads } from '../private-staking-reads';

/** The smallest private entry, in planck. */
export async function readMinPrivateEntry(substrate: SubstrateClient): Promise<bigint> {
    return BigInt(
        await privateStakingReads(substrate).query.PrivateStaking.MinEntry.getValue({ at: 'best' })
    );
}
