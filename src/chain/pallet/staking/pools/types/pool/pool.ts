import type { PoolSummary } from './pool-summary';

/**
 * A pool read in full: `bondedAccount`, the keyless account staking bonds (a virtual
 * staker: members' funds stay with them); `rewardAccount`, where rewards are paid until
 * members claim them; `balance`, the bonded balance backing the points; `nominations`,
 * its validators, or null while it does not nominate; and its reward totals, where
 * `commissionPending` is the commission recorded as pending and `commissionClaimable`
 * what `claimCommission` would pay now (the pending commission plus the share of
 * rewards not yet recorded).
 */
export interface Pool extends PoolSummary {
    bondedAccount: string;
    rewardAccount: string;
    balance: bigint;
    nominations: string[] | null;
    rewards: {
        totalClaimed: bigint;
        commissionPending: bigint;
        commissionClaimable: bigint;
        commissionClaimed: bigint;
    };
}
