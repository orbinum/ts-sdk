import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../client/types';
import type { SubstrateClient } from '../../../../substrate/client';
import { callUnsafeTx, resolveTx } from '../../../../tx';
import type { SubmitOptions } from '../../../../tx';

/** Signs and submits `NominationPools.call` with `args`, tracked by the client. */
export function submitPoolsCall(
    substrate: SubstrateClient,
    call: string,
    args: Record<string, unknown>,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    const tx = callUnsafeTx(resolveTx(substrate.unsafe, 'NominationPools', call), args);
    return substrate.submitSigned(tx, signer, options);
}
