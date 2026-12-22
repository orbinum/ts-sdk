import type { RpcRequester } from '../../../rpc';
import { withBusyRetry } from '../../../rpc/busy';

const CHUNK_BLOCKS = 1000;
const MAX_BLOCKS = 100_000;

const isBlock = (n: number): boolean => Number.isSafeInteger(n) && n >= 0 && n < 2 ** 32;

/**
 * ISMP events in the block range `[from, to]`, keyed by block hash: a map, not an array,
 * with blocks without ISMP activity present as empty arrays, so the keys describe the
 * range scanned and not the blocks that matched. Asked in spans of at most 1000 blocks
 * (the node's default `--ismp-max-event-blocks`; it refuses a wider one), a busy node
 * retried. `from` and `to` are block numbers, `from <= to`, at most 100,000 blocks apart;
 * an answer that is not a map of arrays throws.
 */
export async function ismpEvents(
    node: RpcRequester,
    from: number,
    to: number
): Promise<Record<string, unknown[]>> {
    if (!isBlock(from) || !isBlock(to) || to < from || to - from >= MAX_BLOCKS) {
        throw new RangeError(`ismpEvents: invalid block range ${from}..${to}`);
    }
    const events: Record<string, unknown[]> = Object.create(null);
    for (let start = from; start <= to; start += CHUNK_BLOCKS) {
        const end = Math.min(start + CHUNK_BLOCKS - 1, to);
        const page = await withBusyRetry(() =>
            node.request<unknown>('ismp_queryEvents', [start, end])
        );
        if (!page || typeof page !== 'object' || Array.isArray(page)) {
            throw new Error('ismpEvents: the node returned no event map');
        }
        for (const [hash, list] of Object.entries(page as Record<string, unknown>)) {
            if (!Array.isArray(list))
                throw new Error('ismpEvents: the node returned a malformed map');
            events[hash] = list;
        }
    }
    return events;
}
