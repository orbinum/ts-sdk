import type { SubstrateClient } from '../../../../../substrate/client';
import { toSs58 } from '../../../../shared';
import type { Backer } from '../../types';
import { stakingReads } from '../staking-reads';

/** The nominators backing `stash` in `era`, every exposure page. */
export async function readBackers(
    substrate: SubstrateClient,
    era: number,
    account: string,
    pageCount: number
): Promise<Backer[]> {
    const stash = toSs58(account, 'staking.backers');
    const { ErasStakersPaged } = stakingReads(substrate).query.Staking;
    const pages = await Promise.all(
        Array.from({ length: pageCount }, (_, page) => ErasStakersPaged.getValue(era, stash, page))
    );
    return pages.flatMap((p) =>
        (p?.others ?? []).map((o) => ({ who: o.who, value: BigInt(o.value) }))
    );
}
