import { fromHex } from '../../../../foundation';
import type { RpcRequester } from '../../../rpc';
import type { DynamicBuilder } from '../../decoders';
import type { EventRecord } from '../../types';
import { toEventRecords } from './to-event-records';

/**
 * Every event of the block at `blockHash`, read from `System.Events` and decoded with
 * the block's own runtime; null when unavailable.
 */
export async function queryBlockEvents(
    node: RpcRequester & {
        getDynamicBuilder(blockHash?: string): Promise<DynamicBuilder>;
    },
    blockHash: string
): Promise<EventRecord[] | null> {
    try {
        const builder = await node.getDynamicBuilder(blockHash);
        const { keys, value } = builder.buildStorage('System', 'Events');
        const raw = await node.request<string | null>('state_getStorage', [keys.enc(), blockHash]);
        if (!raw) return null;
        const decoded: unknown[] = value.dec(fromHex(raw));
        return toEventRecords(decoded);
    } catch {
        return null;
    }
}
