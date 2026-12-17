import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import { submitPoolsCall } from '../submit-pools-call';

/** Pays the signer's pending rewards to its free balance. */
export function claimPayout(
    substrate: SubstrateClient,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    return submitPoolsCall(substrate, 'claim_payout', {}, signer, options);
}
