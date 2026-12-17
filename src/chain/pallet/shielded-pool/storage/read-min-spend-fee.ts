import type { SubstrateClient } from '../../../substrate/client';
import { shieldedPoolReads } from './shielded-pool-reads';

/** The runtime's floor on a spend's fee, in planck (`ShieldedPool.MinSpendFee`); it changes only with a runtime upgrade, `MIN_SPEND_FEE` being its current value. */
export async function readMinSpendFee(substrate: SubstrateClient): Promise<bigint> {
    return BigInt(await shieldedPoolReads(substrate).constants.ShieldedPool.MinSpendFee());
}
