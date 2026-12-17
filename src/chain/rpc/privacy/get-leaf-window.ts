import { withBusyRetry } from '../busy';
import { parseLeafWindow } from '../leaf-window';
import type { RpcRequester, RpcV2LeafWindow } from '../types';
import type { RawRpcV2LeafWindow } from '../types/raw';

/**
 * The commitments of leaf window `window`, read at one block: what a wallet folds with the
 * subtree roots into a note's Merkle path when no indexer answers. Asking names the window (1024
 * leaves of everyone's notes), never the note, as asking an indexer does. The response is checked
 * against the request before it is returned (`parseLeafWindow`); a busy node is retried.
 */
export async function getLeafWindow(node: RpcRequester, window: number): Promise<RpcV2LeafWindow> {
    if (!Number.isInteger(window) || window < 0 || window >= 2 ** 32) {
        throw new RangeError(`Invalid leaf window ${window}.`);
    }
    const raw = await withBusyRetry(() =>
        node.request<RawRpcV2LeafWindow>('privacy_getLeafWindow', [window])
    );
    return parseLeafWindow(raw, window);
}
