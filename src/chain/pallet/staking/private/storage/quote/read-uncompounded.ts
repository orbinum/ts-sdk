import type { SubstrateClient } from '../../../../../substrate/client';
import { readPoolPendingRewards } from '../../../pools/storage';
import { privateStakingReads } from '../private-staking-reads';

/**
 * The private member's rewards not compounded yet (`uncompounded`): pending in the
 * pool, plus its free balance above its existential deposit and what it holds for
 * outputs (`Escrow`) and unsettled entries (`EntryEscrow`).
 */
export async function readUncompounded(
    substrate: SubstrateClient,
    poolId: number,
    memberAddress: string,
    isMember: boolean
): Promise<bigint> {
    const { query, constants } = privateStakingReads(substrate);
    const best = { at: 'best' } as const;
    const [pending, account, ed, escrow, entryEscrow] = await Promise.all([
        isMember ? readPoolPendingRewards(substrate, memberAddress) : 0n,
        query.System.Account.getValue(memberAddress, best),
        constants.Balances.ExistentialDeposit(),
        query.PrivateStaking.Escrow.getValue(poolId, best),
        query.PrivateStaking.EntryEscrow.getValue(poolId, best),
    ]);
    const held = BigInt(ed) + BigInt(escrow) + BigInt(entryEscrow);
    const free = BigInt(account.data.free);
    return pending + (free > held ? free - held : 0n);
}
