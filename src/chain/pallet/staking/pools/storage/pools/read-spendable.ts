import type { SubstrateClient } from '../../../../../substrate/client';
import { poolsReads } from '../pools-reads';

/** What `account` can move: free less frozen (the reward account freezes its minimum balance). */
export async function readSpendable(substrate: SubstrateClient, account: string): Promise<bigint> {
    const { data } = await poolsReads(substrate).query.System.Account.getValue(account, {
        at: 'best',
    });
    const free = BigInt(data.free);
    const frozen = BigInt(data.frozen);
    return free > frozen ? free - frozen : 0n;
}
