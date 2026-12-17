import type { SubstrateClient } from '../../../substrate/client';
import { shieldedPoolReads } from './shielded-pool-reads';

/** The leading zero bits a spend's work must reach (`ShieldedPool.SpendWorkBits`). */
export async function readSpendWorkBits(substrate: SubstrateClient): Promise<number> {
    return Number(await shieldedPoolReads(substrate).constants.ShieldedPool.SpendWorkBits());
}
