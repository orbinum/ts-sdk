import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import type { PoolProfile } from '../../metadata';
import { setMetadataCallArgs } from '../args';
import { checkPoolCall } from '../check-pool-call';
import { submitPoolsCall } from '../submit-pools-call';

/**
 * Sets pool `id`'s name and its one link (root or bouncer), as `name\nurl` in its
 * metadata; an empty profile clears it. Refused before signing when the profile cannot
 * be written (an unsafe name, a link that is not `https`, over 256 bytes), the signer is
 * neither the root nor the bouncer, or there is no such pool. EVM and Solana accounts
 * sign it from runtime spec 22: the text shows the name's length and fingerprint, so
 * show the profile itself beside the signing prompt.
 */
export async function setMetadata(
    substrate: SubstrateClient,
    id: number,
    profile: PoolProfile,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    const args = setMetadataCallArgs(id, profile);
    await checkPoolCall(substrate, 'setMetadata', id, signer, (ctx, who) =>
        who === null || ctx.roles.root === who || ctx.roles.bouncer === who
            ? null
            : 'DoesNotHavePermission'
    );
    return submitPoolsCall(substrate, 'set_metadata', args, signer, options);
}
