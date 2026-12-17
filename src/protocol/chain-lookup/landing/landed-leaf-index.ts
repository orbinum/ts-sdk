import type { Finality, NoteTreeLookup } from '../types';
import { isMissingCommitment } from './is-missing-commitment';
import { leafIndexOrThrow } from './leaf-index-or-throw';

/**
 * Where the commitment landed, `{ final, leafIndex }`, or null when the node has no
 * such commitment. Throws when the node cannot answer or answers nonsense.
 */
export async function landedLeafIndex(
    tree: NoteTreeLookup,
    commitmentHex: string,
    finality: Finality = 'finalized'
): Promise<{ final: boolean; leafIndex: number } | null> {
    if (finality === 'finalized') {
        const finalized = await tree.getFinalizedLeafIndex!(commitmentHex);
        if (finalized !== null) return { final: true, leafIndex: leafIndexOrThrow(finalized) };
    }
    let proof: { leafIndex: number };
    try {
        proof = await tree.getMerkleProofByCommitment(commitmentHex);
    } catch (error) {
        if (isMissingCommitment(error)) return null;
        throw error;
    }
    return { final: finality === 'best', leafIndex: leafIndexOrThrow(proof?.leafIndex) };
}
