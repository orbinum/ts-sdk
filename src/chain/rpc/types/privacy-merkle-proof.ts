import type { RpcV2MerkleProof } from './rpc-v2-merkle-proof';

/** A Merkle proof with the root it leads to, read at the same block. */
export type PrivacyMerkleProof = RpcV2MerkleProof & { root: string };
