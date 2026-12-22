import { mapEventData } from '../../../substrate/extrinsic';
import type { EventRecord } from '../../../substrate/types';
import { digestHex, plain } from '../../shared';
import { leafIndexOf } from './leaf-index-of';

/**
 * Every commitment the shielded-pool events insert, by lowercase hex, with its leaf;
 * a transfer's commitments and indices are paired by position, as the pallet emits them.
 * A malformed record (no method name, no data) is skipped rather than thrown on.
 *
 * SAFETY: `data` is checked to be an object first, and `mapEventData` only reads it by key
 * or position, which any object answers (undefined when absent), so an `EventData` read as
 * a record cannot read out of shape.
 */
export function insertedLeaves(events: readonly EventRecord[]): Map<string, number> {
    const leaves = new Map<string, number>();
    const put = (commitment: unknown, leaf: unknown) => {
        const key = digestHex(commitment);
        const at = leafIndexOf(leaf);
        if (key !== null && at !== null && !leaves.has(key)) leaves.set(key, at);
    };
    for (const record of events) {
        const { section, method, data } = record.event ?? {};
        if (typeof section !== 'string' || section.toLowerCase() !== 'shieldedpool') continue;
        if (typeof method !== 'string' || !data || typeof data !== 'object') continue;
        const mapped = mapEventData(method, data as unknown as Record<string, unknown>, section);
        switch (method.toLowerCase()) {
            case 'shielded':
            case 'noteminted':
                put(mapped['commitment'], mapped['index']);
                break;
            case 'commitmentsinserted': {
                const commitments = plain(mapped['commitments']);
                const indices = plain(mapped['indices']);
                if (!Array.isArray(commitments) || !Array.isArray(indices)) break;
                commitments.forEach((c, i) => put(c, indices[i]));
                break;
            }
            case 'unshielded':
            case 'boundspent':
                put(mapped['change_commitment'], mapped['change_index']);
                break;
        }
    }
    return leaves;
}
