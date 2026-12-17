/** Where a staker's rewards go (`RewardDestination`; `Controller` is deprecated and refused). */
export type RewardDestination =
    | { type: 'Staked' }
    | { type: 'Stash' }
    | { type: 'Account'; account: string }
    | { type: 'None' };
