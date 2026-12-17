import { fromHex, toHex } from '../../../../../../foundation';
import type { SubstrateClient } from '../../../../../substrate/client';
import { toSs58 } from '../../../../shared';
import type { RewardDestination, StakingAccount } from '../../types';
import { stakingReads } from '../staking-reads';
import { readIsValidator } from './read-is-validator';

const hexOf = (b: string | { asHex(): string }): string => (typeof b === 'string' ? b : b.asHex());

const rewardDestination = (payee: {
    type: 'Staked' | 'Stash' | 'Controller' | 'Account' | 'None';
    value: string | undefined;
}): RewardDestination => {
    if (payee.type === 'Account') return { type: 'Account', account: String(payee.value) };
    if (payee.type === 'Controller') return { type: 'Stash' };
    return { type: payee.type };
};

/**
 * Ledger, payee, nominations, validator prefs and session keys of `stash`. A legacy
 * `Controller` payee pays the stash (the controller is the stash); the registered
 * session keys are the concatenation of `{ aura, grandpa }`.
 */
export async function readStakingAccount(
    substrate: SubstrateClient,
    account: string
): Promise<StakingAccount> {
    const stash = toSs58(account, 'staking.account');
    const { Staking, Session } = stakingReads(substrate).query;
    const best = { at: 'best' } as const;
    const [ledger, payee, nominations, validating, prefs, keys] = await Promise.all([
        Staking.Ledger.getValue(stash, best),
        Staking.Payee.getValue(stash, best),
        Staking.Nominators.getValue(stash, best),
        readIsValidator(substrate, stash),
        Staking.Validators.getValue(stash, best),
        Session.NextKeys.getValue(stash, best),
    ]);
    return {
        stash,
        ledger: ledger
            ? {
                  total: BigInt(ledger.total),
                  active: BigInt(ledger.active),
                  unlocking: ledger.unlocking.map((c) => ({
                      value: BigInt(c.value),
                      era: c.era,
                  })),
              }
            : null,
        payee: payee ? rewardDestination(payee) : null,
        nominations: nominations
            ? { targets: nominations.targets, submittedIn: nominations.submitted_in }
            : null,
        validatorPrefs: validating
            ? { commission: prefs.commission, blocked: prefs.blocked }
            : null,
        sessionKeys: keys
            ? toHex(
                  new Uint8Array([keys.aura, keys.grandpa].flatMap((k) => [...fromHex(hexOf(k))]))
              )
            : null,
    };
}
