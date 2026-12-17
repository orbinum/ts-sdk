import type { SubstrateClient } from '../../../../../substrate/client';
import { assertU32 } from '../../../../shared';
import { poolAccounts } from '../../accounts';
import { claimableCommission, effectiveCommission } from '../../commission';
import type { Pool } from '../../types';
import { optionalNumber, toPoolSummary } from '../parse';
import { poolsReads } from '../pools-reads';
import { readSpendable } from './read-spendable';

/**
 * Pool `id` in full, or null when there is none. Its accounts are derived, not asked
 * for, so every read goes out at once.
 */
export async function readPool(substrate: SubstrateClient, id: number): Promise<Pool | null> {
    assertU32(id, 'pools.pool.poolId');
    const { query, apis } = poolsReads(substrate);
    const q = query.NominationPools;
    const best = { at: 'best' } as const;
    const { bonded: bondedAccount, reward: rewardAccount } = poolAccounts(id);
    const [bonded, reward, metadata, balance, nominations, rewardBalance, globalMax] =
        await Promise.all([
            q.BondedPools.getValue(id, best),
            q.RewardPools.getValue(id, best),
            q.Metadata.getValue(id, best),
            apis.NominationPoolsApi.pool_balance(id, best),
            query.Staking.Nominators.getValue(bondedAccount, best),
            readSpendable(substrate, rewardAccount),
            q.GlobalMaxCommission.getValue(best),
        ]);
    if (!bonded) return null;
    const pool = toPoolSummary(id, bonded, metadata);
    const totals = {
        rewardBalance,
        totalRewardsClaimed: BigInt(reward?.total_rewards_claimed ?? 0),
        totalCommissionClaimed: BigInt(reward?.total_commission_claimed ?? 0),
        totalCommissionPending: BigInt(reward?.total_commission_pending ?? 0),
        lastRecordedTotalPayouts: BigInt(reward?.last_recorded_total_payouts ?? 0),
    };
    const rate = effectiveCommission(pool.commission, optionalNumber(globalMax));
    return {
        ...pool,
        bondedAccount,
        rewardAccount,
        balance: BigInt(balance),
        nominations: nominations ? [...nominations.targets] : null,
        rewards: {
            totalClaimed: totals.totalRewardsClaimed,
            commissionPending: totals.totalCommissionPending,
            commissionClaimable: claimableCommission(totals, rate),
            commissionClaimed: totals.totalCommissionClaimed,
        },
    };
}
