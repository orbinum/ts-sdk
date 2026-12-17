import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import { submitStakingCall } from '../submit-staking-call';

/** Stops nominating or validating from the next era; the bond stays. */
export function chill(
    substrate: SubstrateClient,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    return submitStakingCall(substrate, 'Staking', 'chill', {}, signer, options);
}
