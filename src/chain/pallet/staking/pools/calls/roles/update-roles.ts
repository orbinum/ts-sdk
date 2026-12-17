import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import type { PoolRolesUpdate } from '../../types';
import { updateRolesCallArgs } from '../args';
import { checkPoolCall } from '../check-pool-call';
import { submitPoolsCall } from '../submit-pools-call';

/**
 * Changes pool `id`'s roles (root only); see `PoolRolesUpdate`. Refused before signing
 * when the signer is not the root or there is no such pool. EVM and Solana roots can
 * sign it from runtime spec 22; spec 21 refuses it as text.
 */
export async function updateRoles(
    substrate: SubstrateClient,
    id: number,
    roles: PoolRolesUpdate,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    const args = updateRolesCallArgs(id, roles);
    await checkPoolCall(substrate, 'updateRoles', id, signer, (ctx, who) =>
        who === null || ctx.roles.root === who ? null : 'DoesNotHavePermission'
    );
    return submitPoolsCall(substrate, 'update_roles', args, signer, options);
}
