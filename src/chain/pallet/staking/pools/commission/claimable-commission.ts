import { PERBILL } from '../../direct/constants';

/**
 * What `claimCommission` would pay now: the recorded pending commission plus the
 * commission's share of rewards paid since the last record, as the chain's
 * `RewardPool::update_records` computes it (rounded down).
 */
export function claimableCommission(
    reward: {
        rewardBalance: bigint;
        totalRewardsClaimed: bigint;
        totalCommissionClaimed: bigint;
        totalCommissionPending: bigint;
        lastRecordedTotalPayouts: bigint;
    },
    rate: number
): bigint {
    const total = reward.rewardBalance + reward.totalRewardsClaimed + reward.totalCommissionClaimed;
    const unrecorded =
        total > reward.lastRecordedTotalPayouts ? total - reward.lastRecordedTotalPayouts : 0n;
    return reward.totalCommissionPending + (BigInt(rate) * unrecorded) / BigInt(PERBILL);
}
