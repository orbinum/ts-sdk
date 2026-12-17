import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import { submitStakingCall } from '../submit-staking-call';

const WITHDRAW_UNBONDED_ARGS = { num_slashing_spans: 0 } as const;

/** Frees the chunks whose unbonding era has come; the call's only argument is ignored by staking-async. */
export function withdrawUnbonded(
    substrate: SubstrateClient,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    return submitStakingCall(
        substrate,
        'Staking',
        'withdraw_unbonded',
        WITHDRAW_UNBONDED_ARGS,
        signer,
        options
    );
}
