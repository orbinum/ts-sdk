import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import type { TxResult } from '../../../../../client/types';
import { ProtocolRefusal } from '../../../../../refusal';
import type { SubstrateClient } from '../../../../../substrate/client';
import type { SubmitOptions } from '../../../../../tx';
import { readPool, readPoolsConfig } from '../../storage';
import type { CreatePoolParams } from '../../types';
import { createWithPoolIdCallArgs } from '../args';
import { submitPoolsCall } from '../submit-pools-call';

/**
 * Creates a pool under `id`, an id a destroyed pool freed (at most `LastPoolId`); the
 * signer is its depositor. Refused before signing when pool `id` exists or was never
 * issued.
 */
export async function createWithPoolId(
    substrate: SubstrateClient,
    params: CreatePoolParams,
    id: number,
    signer: SubstrateSigner,
    options?: SubmitOptions
): Promise<TxResult> {
    const args = createWithPoolIdCallArgs(params, id);
    const [pool, config] = await Promise.all([readPool(substrate, id), readPoolsConfig(substrate)]);
    if (pool) {
        throw new ProtocolRefusal(
            'createWithPoolId',
            'PoolIdInUse',
            'createWithPoolId: PoolIdInUse',
            {
                poolId: id,
            }
        );
    }
    if (id > config.lastPoolId) {
        throw new ProtocolRefusal(
            'createWithPoolId',
            'InvalidPoolId',
            'createWithPoolId: InvalidPoolId',
            { poolId: id }
        );
    }
    return submitPoolsCall(substrate, 'create_with_pool_id', args, signer, options);
}
