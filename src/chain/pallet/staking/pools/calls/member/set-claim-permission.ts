import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import type { ClaimPermission } from '../../types';
import { setClaimPermissionCallArgs } from '../args';
import { submitPoolsCall } from '../submit-pools-call';

/** Who besides the signer may claim or restake its rewards. */
export function setClaimPermission(
    substrate: SubstrateClient,
    permission: ClaimPermission,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    const args = setClaimPermissionCallArgs(permission);
    return submitPoolsCall(substrate, 'set_claim_permission', args, signer, options);
}
