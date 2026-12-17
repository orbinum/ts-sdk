import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import type { CreatePoolParams } from '../../types';
import { createCallArgs } from '../args';
import { submitPoolsCall } from '../submit-pools-call';

/** Creates a pool bonding `amount` (at least `MinCreateBond`); the signer is its depositor. */
export function create(
    substrate: SubstrateClient,
    params: CreatePoolParams,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    return submitPoolsCall(substrate, 'create', createCallArgs(params), signer, options);
}
