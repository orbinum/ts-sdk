import type { SubstrateClient } from '../../../substrate/client';
import { u128FromNode } from '../../shared/answers';
import { shieldedPoolReads } from './shielded-pool-reads';

/**
 * What one `SpendFeeBytes` (1 KiB) of a spend's permanent state costs now, in planck: the
 * schedule's storage weight at the current fee multiplier (`ShieldedPoolRuntimeApi.storage_price`).
 */
export async function readStoragePrice(substrate: SubstrateClient): Promise<bigint> {
    return u128FromNode(
        await shieldedPoolReads(substrate).apis.ShieldedPoolRuntimeApi.storage_price({
            at: 'best',
        }),
        'readStoragePrice'
    );
}
