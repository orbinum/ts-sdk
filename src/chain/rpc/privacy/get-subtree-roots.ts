import { withBusyRetry } from '../busy';
import { parseSubtreeRoots } from '../subtree-roots';
import type { RpcRequester, RpcV2SubtreeRoots } from '../types';
import type { RawRpcV2SubtreeRoots } from '../types/raw';

/**
 * Up to `count` (at most 4096 per call) level-6 subtree roots of tree `treeId` from
 * `start`, with the tree's anchoring root, read at one block. Asking for a tree's
 * roots reveals nothing about which note a wallet holds (see `protocol/merkle`). The
 * response is checked against the request before it is returned
 * (`parseSubtreeRoots`); a busy node is retried.
 */
export async function getSubtreeRoots(
    node: RpcRequester,
    treeId: number,
    start: number,
    count: number
): Promise<RpcV2SubtreeRoots> {
    const raw = await withBusyRetry(() =>
        node.request<RawRpcV2SubtreeRoots>('privacy_getSubtreeRoots', [treeId, start, count])
    );
    return parseSubtreeRoots(raw, treeId, start, count);
}
