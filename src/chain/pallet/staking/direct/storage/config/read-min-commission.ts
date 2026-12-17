import type { SubstrateClient } from '../../../../../substrate/client';
import { stakingReads } from '../staking-reads';

/** Staking's commission floor (`MinCommission`), in `Perbill` parts. */
export function readMinCommission(substrate: SubstrateClient): Promise<number> {
    return stakingReads(substrate).query.Staking.MinCommission.getValue();
}
