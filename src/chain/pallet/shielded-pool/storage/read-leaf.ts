import type { SubstrateClient } from '../../../substrate/client';
import { assertU32 } from '../calls/validation';
import { shieldedPoolReads } from './shielded-pool-reads';

/** The commitment at leaf `index` (lowercase `0x` hex), or null when the tree has no such leaf (beyond its size, or in a pruned tree). */
export async function readLeaf(substrate: SubstrateClient, index: number): Promise<string | null> {
    assertU32(index, 'leaf.index');
    const leaf = await shieldedPoolReads(substrate).query.ShieldedPool.MerkleLeaves.getValue(index);
    if (leaf === undefined) return null;
    return (typeof leaf === 'string' ? leaf : leaf.asHex()).toLowerCase();
}
