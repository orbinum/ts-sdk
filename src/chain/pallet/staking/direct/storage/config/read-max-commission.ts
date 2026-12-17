import type { SubstrateClient } from '../../../../../substrate/client';
import { stakingReads } from '../staking-reads';

/** Staking's commission ceiling (`MaxCommission`) at the best block, in `Perbill` parts. */
export function readMaxCommission(substrate: SubstrateClient): Promise<number> {
    return stakingReads(substrate).query.Staking.MaxCommission.getValue({
        at: 'best',
    });
}
