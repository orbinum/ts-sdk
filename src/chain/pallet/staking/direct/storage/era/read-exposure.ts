import type { SubstrateClient } from '../../../../../substrate/client';
import { toSs58 } from '../../../../shared';
import type { ExposureOverview } from '../../types';
import { stakingReads } from '../staking-reads';

/** `stash`'s exposure in `era`, or null when it was not elected. */
export async function readExposure(
    substrate: SubstrateClient,
    era: number,
    account: string
): Promise<ExposureOverview | null> {
    const stash = toSs58(account, 'staking.exposure');
    const o = await stakingReads(substrate).query.Staking.ErasStakersOverview.getValue(era, stash);
    return o
        ? {
              total: BigInt(o.total),
              own: BigInt(o.own),
              nominatorCount: o.nominator_count,
              pageCount: o.page_count,
          }
        : null;
}
