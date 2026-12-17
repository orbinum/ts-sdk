import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import { amountCallArgs } from '../args';
import { refuseUnbondBelowRole } from '../guards';
import { submitStakingCall } from '../submit-staking-call';

/**
 * Starts unlocking `value`; it is withdrawable `nominatorUnbondDuration` eras later for a
 * nominator, `bondingDuration` for a validator or anyone who validated within it.
 * Unbonding everything also chills the stash (it stops nominating or validating).
 * Refused before signing when it would leave a nominator or validator bonded below its
 * role's minimum (`InsufficientBond`, after the fee): unbond everything, or chill first.
 */
export function unbond(
    substrate: SubstrateClient,
    value: bigint,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    const args = amountCallArgs(value, 'unbond');
    return refuseUnbondBelowRole(substrate, value, signer).then(() =>
        submitStakingCall(substrate, 'Staking', 'unbond', args, signer, options)
    );
}
