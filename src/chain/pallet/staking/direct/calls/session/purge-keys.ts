import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import { submitStakingCall } from '../submit-staking-call';

/** Removes the stash's session keys (`session.purgeKeys`). */
export function purgeKeys(
    substrate: SubstrateClient,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    return submitStakingCall(substrate, 'Session', 'purge_keys', {}, signer, options);
}
