import type { BlockInfo, RawBlockHeader } from '../../types';
import { auraSlot, authorFromSlot, readSessionValidators } from './author';
import type { BlockSource } from './block-source';
import { resolveBlockHash } from './resolve-block-hash';
import { readTimestamp, timestampFromExtrinsics } from './time';

/**
 * A block by hash or number with its time and author, or null when not found. Read
 * with `chain_getBlock`, which serves every non-pruned block (PAPI's chainHead pins
 * only recent ones). The time is `Timestamp.Now`, falling back to the `timestamp.set`
 * argument; the author is the session validator the block's Aura slot points to.
 */
export async function getBlock(
    node: BlockSource,
    hashOrNumber: string | number
): Promise<BlockInfo | null> {
    try {
        const blockHash = await resolveBlockHash(node, hashOrNumber);
        if (!blockHash) return null;

        const raw = await node.request<{
            block: { header: RawBlockHeader; extrinsics: string[] };
        }>('chain_getBlock', [blockHash]);
        if (!raw?.block) return null;
        const { header, extrinsics } = raw.block;

        const builder = await node.getDynamicBuilder().catch(() => null);
        const timestampMs =
            (builder && (await readTimestamp(node, builder, blockHash))) ||
            timestampFromExtrinsics(extrinsics);
        const slot = auraSlot(header.digest.logs);
        const author =
            builder && slot !== null
                ? authorFromSlot(slot, await readSessionValidators(node, builder, blockHash))
                : null;

        return { header, extrinsics, timestampMs, author };
    } catch {
        return null;
    }
}
