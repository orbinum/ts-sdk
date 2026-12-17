import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import { submitStakingCall } from '../submit-staking-call';

/** Leaves the validator allowlist (`validatorSet.deregisterValidator`); staking chills it. */
export function deregisterValidator(
    substrate: SubstrateClient,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    return submitStakingCall(
        substrate,
        'ValidatorSet',
        'deregister_validator',
        {},
        signer,
        options
    );
}
