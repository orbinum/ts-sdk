import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import { adjustPoolDepositCallArgs } from '../args';
import { submitPoolsCall } from '../submit-pools-call';

/** Tops pool `id`'s reward account up to the existential deposit, or returns the excess. Anyone may call it. */
export function adjustPoolDeposit(
    substrate: SubstrateClient,
    id: number,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    return submitPoolsCall(
        substrate,
        'adjust_pool_deposit',
        adjustPoolDepositCallArgs(id),
        signer,
        options
    );
}
