import type { SubstrateClient } from '../../../../../substrate/client';
import { toSs58 } from '../../../../shared';
import { stakingReads } from '../staking-reads';

/** Whether `account` stakes directly (has a ledger) at the best block. */
export async function readIsStaker(substrate: SubstrateClient, account: string): Promise<boolean> {
    const stash = toSs58(account, 'staking.account');
    return (
        (await stakingReads(substrate).query.Staking.Ledger.getValue(stash, {
            at: 'best',
        })) !== undefined
    );
}
