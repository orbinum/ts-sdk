import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import type { PoolBondExtra } from '../../types';
import { bondExtraCallArgs } from '../args';
import { submitPoolsCall } from '../submit-pools-call';

/** Bonds more into the signer's pool: from the free balance, or its pending rewards. */
export function bondExtra(
    substrate: SubstrateClient,
    extra: PoolBondExtra,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    return submitPoolsCall(substrate, 'bond_extra', bondExtraCallArgs(extra), signer, options);
}
