import type { SubstrateClient } from '../../../../../substrate/client';
import { privateStakingReads } from '../private-staking-reads';

/** The active era, or 0 before the first. */
export async function readActiveEra(substrate: SubstrateClient): Promise<number> {
    return (
        (
            await privateStakingReads(substrate).query.Staking.ActiveEra.getValue({
                at: 'best',
            })
        )?.index ?? 0
    );
}
