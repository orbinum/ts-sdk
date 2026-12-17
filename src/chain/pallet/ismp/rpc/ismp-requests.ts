import type { RpcRequester } from '../../../rpc';
import type { IsmpRequest } from '../types';

/**
 * Dispatched requests by commitment. The RPC takes `Vec<LeafIndexQuery>`, so each
 * commitment is wrapped; only the ones found return, so a shorter array is not an error.
 */
export async function ismpRequests(
    node: RpcRequester,
    commitments: string[]
): Promise<IsmpRequest[]> {
    if (commitments.length === 0) return [];
    return node.request<IsmpRequest[]>('ismp_queryRequests', [
        commitments.map((commitment) => ({ commitment })),
    ]);
}
