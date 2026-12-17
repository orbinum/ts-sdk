import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import type { PoolState } from '../../types';
import { setStateCallArgs } from '../args';
import { submitPoolsCall } from '../submit-pools-call';

/** Opens, blocks or starts destroying pool `id` (root or bouncer). */
export function setState(
    substrate: SubstrateClient,
    id: number,
    state: PoolState,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    return submitPoolsCall(substrate, 'set_state', setStateCallArgs(id, state), signer, options);
}
