import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import { setCommissionClaimPermissionRefusal } from '../../commission';
import type { CommissionClaimPermission } from '../../types';
import { setCommissionClaimPermissionCallArgs } from '../args';
import { checkPoolCall } from '../check-pool-call';
import { submitPoolsCall } from '../submit-pools-call';

/** Lets anyone, or one account, claim pool `id`'s commission besides the root; `null` for the root only. */
export async function setCommissionClaimPermission(
    substrate: SubstrateClient,
    id: number,
    permission: CommissionClaimPermission | null,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    const args = setCommissionClaimPermissionCallArgs(id, permission);
    await checkPoolCall(substrate, 'setCommissionClaimPermission', id, signer, (ctx, who) =>
        setCommissionClaimPermissionRefusal(ctx, who)
    );
    return submitPoolsCall(substrate, 'set_commission_claim_permission', args, signer, options);
}
