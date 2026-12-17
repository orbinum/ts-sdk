import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import { chillCallArgs } from '../args';
import { submitPoolsCall } from '../submit-pools-call';

/** Stops pool `id` nominating (root or nominator); its bond stays. */
export function chill(
    substrate: SubstrateClient,
    id: number,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    return submitPoolsCall(substrate, 'chill', chillCallArgs(id), signer, options);
}
