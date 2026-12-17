/** A pool's reward totals as `NominationPools.RewardPools` stores them. */
export type RawRewardPool = {
    last_recorded_total_payouts: bigint | number | string;
    total_rewards_claimed: bigint | number | string;
    total_commission_pending: bigint | number | string;
    total_commission_claimed: bigint | number | string;
};
