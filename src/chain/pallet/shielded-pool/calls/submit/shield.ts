import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../client/types';
import type { SubstrateClient } from '../../../../substrate/client';
import type { SubmitOptions } from '../../../../tx';
import type { ShieldParams } from '../../types';
import { shieldCallArgs } from '../args';
import { poolTx } from './pool-tx';

/**
 * Deposits into the shielded pool (`shieldedPool.shield`). Always a signed, public
 * transaction: the caller's address appears on chain as the depositor. There is no
 * proof: the pool computes the note's commitment from `hiddenOwner` and the amount and
 * asset it receives.
 */
export async function shield(
    substrate: SubstrateClient,
    params: ShieldParams,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    const tx = poolTx(substrate, 'shield', shieldCallArgs(params));
    return substrate.submitSigned(tx, signer, options);
}
