import type { Admission, StakingAccount, StakingConfig } from '../../types';
import { isBanned } from '../is-banned';
import { minSelfBond } from '../min-self-bond';
import type { CandidacyCheck } from './candidacy-check';

/**
 * Every condition for `validate({ commission })`, in the order the runtime checks
 * them; the first that fails is the code it rejects with. `NotApproved` passes while
 * admission is open. `TooManyCandidates` depends on the candidate list, not the
 * account, so it is not listed: the runtime checks it last.
 */
export function candidacyChecklist(
    account: StakingAccount,
    admission: Admission,
    config: Pick<StakingConfig, 'minValidatorBond' | 'maxCommission'>,
    commission: number
): CandidacyCheck[] {
    const active = account.ledger?.active ?? 0n;
    return [
        { reason: 'NotBonded', ok: account.ledger !== null },
        { reason: 'Banned', ok: !isBanned(admission) },
        {
            reason: 'NotApproved',
            ok: admission.mode === 'Open' || admission.approved,
        },
        { reason: 'NoSessionKeys', ok: account.sessionKeys !== null },
        {
            reason: 'InsufficientSelfBond',
            ok: active >= minSelfBond(admission.mode, config.minValidatorBond, admission.openFloor),
        },
        { reason: 'CommissionTooHigh', ok: commission <= config.maxCommission },
    ];
}
