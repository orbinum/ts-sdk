import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../client/types';
import { ProtocolRefusal } from '../../../../refusal';
import type { SubstrateClient } from '../../../../substrate/client';
import { callUnsafeTx, resolveTx } from '../../../../tx';
import type { SubmitOptions } from '../../../../tx';
import { readPool } from '../../pools/storage';
import { signerAccount } from '../../../shared';
import { assertU32 } from '../../../shared';
import { readPoolSweeping, readPrivatePool } from '../storage';

/**
 * Opens pool `poolId` to new private entries, or closes it (exits never close). Root
 * only; the first opening issues the pool's share asset. Refused before signing when
 * the signer is not the root, the pool's BN254 stake is still being swept, the pool is
 * destroying or its private side wound down
 * (opening: a wound-down side only pays out until the chain forgets it), or it was
 * never opened (closing). EVM and Solana roots sign it as text from runtime spec 22.
 */
export async function setPrivate(
    substrate: SubstrateClient,
    poolId: number,
    enabled: boolean,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    assertU32(poolId, 'privateStaking.setPrivate.poolId');
    if (typeof enabled !== 'boolean') throw new Error('setPrivate: enabled must be a boolean');
    const [pool, privatePool, sweeping] = await Promise.all([
        readPool(substrate, poolId),
        readPrivatePool(substrate, poolId),
        readPoolSweeping(substrate, poolId),
    ]);
    if (!pool) {
        throw new ProtocolRefusal('setPrivate', 'NoSuchPool', `setPrivate: no pool ${poolId}`, {
            poolId,
        });
    }
    const who = signerAccount(signer);
    if (who !== null && pool.roles.root !== who) {
        throw new ProtocolRefusal('setPrivate', 'NotRoot', 'setPrivate: NotRoot', {
            poolId,
        });
    }
    if (sweeping || (enabled && (pool.state === 'Destroying' || privatePool?.windDown))) {
        throw new ProtocolRefusal('setPrivate', 'PoolNotOpen', 'setPrivate: PoolNotOpen', {
            poolId,
        });
    }
    if (!enabled && !privatePool) {
        throw new ProtocolRefusal('setPrivate', 'NotPrivate', 'setPrivate: NotPrivate', {
            poolId,
        });
    }
    const entry = resolveTx(substrate.unsafe, 'PrivateStaking', 'set_private');
    const tx = callUnsafeTx(entry, { pool_id: poolId, enabled });
    return substrate.submitSigned(tx, signer, options);
}
