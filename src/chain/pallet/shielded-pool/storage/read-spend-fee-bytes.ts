import type { SubstrateClient } from '../../../substrate/client';
import { shieldedPoolReads } from './shielded-pool-reads';

/** The bytes of permanent state one storage unit covers (`ShieldedPool.SpendFeeBytes`), `SPEND_FEE_BYTES` being its current value. */
export async function readSpendFeeBytes(substrate: SubstrateClient): Promise<number> {
    return Number(await shieldedPoolReads(substrate).constants.ShieldedPool.SpendFeeBytes());
}
