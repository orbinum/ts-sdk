import type {
    PrivacyMerkleProof,
    RpcRequester,
    RpcV2LeafWindow,
    RpcV2NullifierStatus,
    RpcV2PoolStats,
    RpcV2SubtreeRoots,
} from '../types';
import type { Finality } from '../../../protocol/chain-lookup';
import { getCommitmentMemo } from './get-commitment-memo';
import { getFinalizedLeafIndex } from './get-finalized-leaf-index';
import { getLeafWindow } from './get-leaf-window';
import { getMerkleRoot } from './get-merkle-root';
import { getNullifierStatus } from './get-nullifier-status';
import { getPoolStats } from './get-pool-stats';
import { getSubtreeRoots } from './get-subtree-roots';
import { getMerkleProof, getMerkleProofByCommitment } from './proof';

/** The `privacy_*` endpoints bound to one node: a facade over the functions of the same names. */
export class PrivacyModule {
    constructor(private readonly node: RpcRequester) {}

    getMerkleRoot(): Promise<string> {
        return getMerkleRoot(this.node);
    }

    getMerkleProof(leafIndex: number): Promise<PrivacyMerkleProof> {
        return getMerkleProof(this.node, leafIndex);
    }

    getMerkleProofByCommitment(commitmentHex: string): Promise<PrivacyMerkleProof> {
        return getMerkleProofByCommitment(this.node, commitmentHex);
    }

    getFinalizedLeafIndex(commitmentHex: string): Promise<number | null> {
        return getFinalizedLeafIndex(this.node, commitmentHex);
    }

    getCommitmentMemo(
        commitmentHex: string,
        finality: Finality = 'finalized'
    ): Promise<string | null> {
        return getCommitmentMemo(this.node, commitmentHex, finality);
    }

    getSubtreeRoots(treeId: number, start: number, count: number): Promise<RpcV2SubtreeRoots> {
        return getSubtreeRoots(this.node, treeId, start, count);
    }

    getLeafWindow(window: number): Promise<RpcV2LeafWindow> {
        return getLeafWindow(this.node, window);
    }

    getNullifierStatus(nullifier: string): Promise<RpcV2NullifierStatus> {
        return getNullifierStatus(this.node, nullifier);
    }

    getPoolStats(): Promise<RpcV2PoolStats> {
        return getPoolStats(this.node);
    }
}
