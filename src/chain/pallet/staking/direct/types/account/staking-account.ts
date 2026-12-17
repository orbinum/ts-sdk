import type { RewardDestination } from './reward-destination';
import type { UnlockChunk } from './unlock-chunk';
import type { ValidatorPrefs } from './validator-prefs';

/**
 * One account's staking state, read in one go. `ledger` is null when it never bonded;
 * `nominations` is set while it nominates, `validatorPrefs` while it offers to validate
 * (`staking.validate`); `sessionKeys` are `0x` hex (aura ++ grandpa), or null when none
 * are registered.
 */
export interface StakingAccount {
    stash: string;
    ledger: { total: bigint; active: bigint; unlocking: UnlockChunk[] } | null;
    payee: RewardDestination | null;
    nominations: { targets: string[]; submittedIn: number } | null;
    validatorPrefs: ValidatorPrefs | null;
    sessionKeys: string | null;
}
