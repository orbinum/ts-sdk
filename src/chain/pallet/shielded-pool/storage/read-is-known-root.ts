import { isHexOfLength } from '../../../../foundation';
import type { SubstrateClient } from '../../../substrate/client';
import { assertU32 } from '../calls/validation';
import { shieldedPoolReads } from './shielded-pool-reads';

/**
 * Whether the runtime accepts `root` (`0x` hex, as a proof carries it) as a spend's
 * anchor, as `is_known_root` decides it: the active root; a historic root whose
 * retention window (`RootRetentionBlocks`, so a wallet may prove against the tree at an
 * earlier size) still covers `minBlocksLeft` more blocks; or a sealed tree's final
 * root. A margin keeps a root that expires while the proof is being built from passing
 * here and failing at submit.
 */
export async function readIsKnownRoot(
    substrate: SubstrateClient,
    root: string,
    minBlocksLeft = 0
): Promise<boolean> {
    if (!isHexOfLength(root, 48)) throw new Error('isKnownRoot.root: not a 48-byte 0x hex');
    assertU32(minBlocksLeft, 'isKnownRoot.minBlocksLeft');
    const key = root.toLowerCase();
    const { ShieldedPool, System } = shieldedPoolReads(substrate).query;
    const [active, expiresAt, sealed, now] = await Promise.all([
        ShieldedPool.PoseidonRoot.getValue(),
        ShieldedPool.HistoricPoseidonRoots.getValue(key),
        ShieldedPool.SealedRootIndex.getValue(key),
        System.Number.getValue(),
    ]);
    if (String(active).toLowerCase() === key || sealed !== undefined) return true;
    return expiresAt !== undefined && Number(expiresAt) >= Number(now) + minBlocksLeft;
}
