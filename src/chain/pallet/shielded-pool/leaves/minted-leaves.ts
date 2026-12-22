import { mapEventData } from '../../../substrate/extrinsic';
import type { EventRecord } from '../../../substrate/types';
import { digestHex, integerOf } from '../../shared';
import { leafIndexOf } from './leaf-index-of';
import type { MintedLeaf } from './minted-leaf';

/**
 * Every note the shielded-pool events mint (`NoteMinted`); a malformed one is skipped.
 *
 * SAFETY: `data` is checked to be an object first, and `mapEventData` only reads it by key
 * or position, which any object answers (undefined when absent), so an `EventData` read as
 * a record cannot read out of shape.
 */
export function mintedLeaves(events: readonly EventRecord[]): MintedLeaf[] {
    const minted: MintedLeaf[] = [];
    for (const record of events) {
        const { section, method, data } = record.event ?? {};
        if (typeof section !== 'string' || section.toLowerCase() !== 'shieldedpool') continue;
        if (typeof method !== 'string' || method.toLowerCase() !== 'noteminted') continue;
        if (!data || typeof data !== 'object') continue;
        const mapped = mapEventData(method, data as unknown as Record<string, unknown>, section);
        const commitment = digestHex(mapped['commitment']);
        const leafIndex = leafIndexOf(mapped['index']);
        const assetId = integerOf(mapped['asset_id']);
        const value = integerOf(mapped['value']);
        if (commitment === null || leafIndex === null || assetId === null || value === null) {
            continue;
        }
        if (assetId < 0n || assetId > 0xffff_ffffn || value < 0n) continue;
        minted.push({ commitment, assetId: Number(assetId), value, leafIndex });
    }
    return minted;
}
