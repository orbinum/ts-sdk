import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../client/types';
import type { SubstrateClient } from '../../../../substrate/client';
import type { SubmitOptions } from '../../../../tx';
import type { ClaimFeesParams } from '../../types';
import { claimFeesCallArgs } from '../args';
import { poolTx } from './pool-tx';

/**
 * Pays the signer's own pending spend fees out of the pool to the signer, publicly
 * (`shieldedPool.claim_fees`): bounded by `pendingFees(signer, assetId)`, no proof, no
 * note. Claiming more fails with `InsufficientPendingFees`.
 */
export async function claimFees(
    substrate: SubstrateClient,
    params: ClaimFeesParams,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    const tx = poolTx(substrate, 'claim_fees', claimFeesCallArgs(params));
    return substrate.submitSigned(tx, signer, options);
}
