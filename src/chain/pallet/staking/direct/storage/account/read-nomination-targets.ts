import type { SubstrateClient } from '../../../../../substrate/client';
import { toSs58 } from '../../../../shared';
import { stakingReads } from '../staking-reads';

/** `account`'s current nomination targets at the best block; none when it does not nominate. */
export async function readNominationTargets(
    substrate: SubstrateClient,
    account: string
): Promise<string[]> {
    const who = toSs58(account, 'staking.account');
    return (
        (
            await stakingReads(substrate).query.Staking.Nominators.getValue(who, {
                at: 'best',
            })
        )?.targets ?? []
    );
}
