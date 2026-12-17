import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import type { RewardDestination } from '../../types';
import { payeeArg } from '../args';
import { submitStakingCall } from '../submit-staking-call';

/** Sets where the stash's rewards go. */
export function setPayee(
    substrate: SubstrateClient,
    payee: RewardDestination,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    return submitStakingCall(
        substrate,
        'Staking',
        'set_payee',
        { payee: payeeArg(payee) },
        signer,
        options
    );
}
