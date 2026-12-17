import type { SubstrateClient } from '../../../substrate/client';
import { shieldedPoolReads } from './shielded-pool-reads';

/** How many leaves the commitment tree holds, over every tree (`ShieldedPool.MerkleTreeSize`). */
export async function readTreeSize(substrate: SubstrateClient): Promise<number> {
    return Number(await shieldedPoolReads(substrate).query.ShieldedPool.MerkleTreeSize.getValue());
}
