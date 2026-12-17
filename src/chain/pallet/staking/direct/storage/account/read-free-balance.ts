import type { SubstrateClient } from '../../../../../substrate/client';
import { toSs58 } from '../../../../shared';
import { stakingReads } from '../staking-reads';

/** `account`'s free balance at the best block: with no deposit, all staking can bond. */
export async function readFreeBalance(
    substrate: SubstrateClient,
    account: string
): Promise<bigint> {
    const who = toSs58(account, 'staking.freeBalance');
    const { data } = await stakingReads(substrate).query.System.Account.getValue(who, {
        at: 'best',
    });
    return BigInt(data.free);
}
