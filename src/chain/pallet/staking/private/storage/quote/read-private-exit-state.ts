import type { SubstrateClient } from '../../../../../substrate/client';
import { readMinJoinBond, readPointsToBalance, readPool } from '../../../pools/storage';
import { readStoragePrice } from '../../../../shielded-pool/storage';
import { privateMemberAddress } from '../../account';
import type { PrivateExitState } from '../../types';
import { privateStakingReads } from '../private-staking-reads';
import { readExitUnbondingEras } from './read-exit-unbonding-eras';
import { readPrivateQuote } from './read-private-quote';

/**
 * What decides whether an exit from pool `poolId` is admitted (`privateExitRefusal`), or
 * null if the pool is not private or no longer exists.
 */
export async function readPrivateExitState(
    substrate: SubstrateClient,
    poolId: number
): Promise<PrivateExitState | null> {
    const { query, constants } = privateStakingReads(substrate);
    const best = { at: 'best' } as const;
    const [quote, pool, member, pending, minJoinBond, minNominatorBond, storagePrice] =
        await Promise.all([
            readPrivateQuote(substrate, poolId),
            readPool(substrate, poolId),
            query.NominationPools.PoolMembers.getValue(privateMemberAddress(poolId), best),
            query.PrivateStaking.EntryPoints.getValue(poolId, best),
            readMinJoinBond(substrate),
            query.Staking.MinNominatorBond.getValue(best),
            readStoragePrice(substrate),
        ]);
    if (!quote || !pool) return null;
    const [memberValue, maxUnbonding, era, unbonding] = await Promise.all([
        member ? readPointsToBalance(substrate, poolId, BigInt(member.points)) : 0n,
        constants.NominationPools.MaxUnbonding(),
        query.Staking.ActiveEra.getValue(best),
        readExitUnbondingEras(substrate),
    ]);
    return {
        quote,
        memberValue,
        pendingEntryPoints: BigInt(pending),
        poolStake: pool.balance,
        nominating: pool.nominations !== null,
        minJoinBond,
        minNominatorBond: BigInt(minNominatorBond),
        storagePrice,
        unbondingEras: (member?.unbonding_eras ?? []).map(([e]) => e),
        maxUnbonding,
        unlockEra: (era?.index ?? 0) + unbonding,
    };
}
