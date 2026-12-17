import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import { claimCommissionRefusal } from '../../commission';
import { readPool } from '../../storage';
import { claimCommissionCallArgs } from '../args';
import { checkPoolCall } from '../check-pool-call';
import { submitPoolsCall } from '../submit-pools-call';

/**
 * Pays pool `id`'s pending commission to its payee, whoever claims. Refused before
 * signing when the claim permission does not allow the signer or nothing is pending.
 */
export async function claimCommission(
    substrate: SubstrateClient,
    id: number,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    const args = claimCommissionCallArgs(id);
    const pool = await readPool(substrate, id);
    const claimable = pool?.rewards.commissionClaimable ?? 0n;
    await checkPoolCall(substrate, 'claimCommission', id, signer, (ctx, who) =>
        claimCommissionRefusal(ctx, who, claimable)
    );
    return submitPoolsCall(substrate, 'claim_commission', args, signer, options);
}
