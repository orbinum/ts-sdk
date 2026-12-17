import type { SubstrateClient } from '../../../substrate/client';
import { shieldedPoolReads } from './shielded-pool-reads';

/** The bytes of permanent state one `MinSpendFee` covers (`ShieldedPool.SpendFeeBytes`), `SPEND_FEE_BYTES` being its current value. */
export async function readSpendFeeBytes(substrate: SubstrateClient): Promise<number> {
    return Number(await shieldedPoolReads(substrate).constants.ShieldedPool.SpendFeeBytes());
}
