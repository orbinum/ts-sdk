import type { SubstrateClient } from '../../../../../substrate/client';
import { readPointsToBalance } from '../../../pools/storage';
import { privateMemberAddress } from '../../account';
import type { PrivatePoolQuote } from '../../types';
import { readPrivatePool } from '../pool';
import { privateStakingReads } from '../private-staking-reads';
import { readUncompounded } from './read-uncompounded';

/** What prices pool `poolId`'s shares now, or null if it is not private. */
export async function readPrivateQuote(
    substrate: SubstrateClient,
    poolId: number
): Promise<PrivatePoolQuote | null> {
    const api = privateStakingReads(substrate);
    const best = { at: 'best' } as const;
    const memberAddress = privateMemberAddress(poolId);
    const [pool, member, pending, offset] = await Promise.all([
        readPrivatePool(substrate, poolId),
        api.query.NominationPools.PoolMembers.getValue(memberAddress, best),
        api.query.PrivateStaking.EntryPoints.getValue(poolId, best),
        api.constants.PrivateStaking.VirtualOffset(),
    ]);
    if (!pool) return null;
    const points = member ? BigInt(member.points) : 0n;
    const minted = points > BigInt(pending) ? points - BigInt(pending) : 0n;
    const [netValue, uncompounded] = await Promise.all([
        minted > 0n ? readPointsToBalance(substrate, poolId, minted) : 0n,
        pool.windDown
            ? 0n
            : readUncompounded(substrate, poolId, memberAddress, member !== undefined),
    ]);
    return {
        poolId,
        assetId: pool.assetId,
        supply: pool.supply,
        netValue,
        uncompounded,
        virtualOffset: BigInt(offset),
        windDown: pool.windDown,
    };
}
