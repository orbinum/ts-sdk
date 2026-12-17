import type { RpcRequester } from '../../../rpc';

/** Responses by commitment, each wrapped as `ismpRequests` wraps them. */
export async function ismpResponses(node: RpcRequester, commitments: string[]): Promise<unknown[]> {
    if (commitments.length === 0) return [];
    return node.request<unknown[]>('ismp_queryResponses', [
        commitments.map((commitment) => ({ commitment })),
    ]);
}
