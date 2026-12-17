import { isValidLeafIndex } from '../../../../protocol/forest';
import { withBusyRetry } from '../../busy';
import type { PrivacyMerkleProof, RpcRequester } from '../../types';
import { mapMerkleProof } from './map-merkle-proof';

/**
 * The Merkle proof for a LEAF INDEX. The node declares the parameter `u32`, so a
 * commitment hex is rejected by deserialisation before any lookup runs;
 * `getMerkleProofByCommitment` is the one that takes a commitment. A proof for any
 * other index than the one asked for throws, and so does an index no tree holds,
 * before asking.
 */
export async function getMerkleProof(
    node: RpcRequester,
    leafIndex: number
): Promise<PrivacyMerkleProof> {
    if (!isValidLeafIndex(leafIndex)) throw new RangeError(`Invalid leaf index ${leafIndex}.`);
    const raw = await withBusyRetry(() =>
        node.request<unknown>('privacy_getMerkleProof', [leafIndex])
    );
    const proof = mapMerkleProof(raw);
    if (proof.leafIndex !== leafIndex) {
        throw new Error('merkle proof: the node answered for another leaf index');
    }
    return proof;
}
