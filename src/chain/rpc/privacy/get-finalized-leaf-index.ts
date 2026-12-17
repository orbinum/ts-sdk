import { isHexOfLength } from '../../../foundation';
import { commitmentLeafIndexKey, decodeLeafIndex } from '../../../protocol/chain-lookup';
import { withBusyRetry } from '../busy';
import type { RpcRequester } from '../types';

/**
 * The commitment's leaf index in the FINALIZED chain, or null when the finalized state
 * does not hold it (never paid, or its block is not final yet).
 * `getMerkleProofByCommitment` answers from the best block instead, which a
 * reorganisation can still revert.
 */
export async function getFinalizedLeafIndex(
    node: RpcRequester,
    commitmentHex: string
): Promise<number | null> {
    const key = commitmentLeafIndexKey(commitmentHex);
    const finalized = await withBusyRetry(() => node.request<string>('chain_getFinalizedHead', []));
    if (!isHexOfLength(finalized, 32)) {
        throw new Error('finalized lookup: the node returned a malformed finalized head');
    }
    const raw = await withBusyRetry(() =>
        node.request<string | null>('state_getStorage', [key, finalized])
    );
    return decodeLeafIndex(raw);
}
