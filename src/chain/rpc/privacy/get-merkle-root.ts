import { isCanonicalDigestHex } from '../../../foundation';
import { withBusyRetry } from '../busy';
import type { RpcRequester } from '../types';

/** The active tree's current Merkle root; anything but a canonical 48-byte digest throws. */
export async function getMerkleRoot(node: RpcRequester): Promise<string> {
    const root = await withBusyRetry(() => node.request<unknown>('privacy_getMerkleRoot', []));
    if (!isCanonicalDigestHex(root))
        throw new Error('merkle root: the node returned a malformed root');
    return root;
}
