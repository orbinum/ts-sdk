import type { Finality } from './finality';

/**
 * What the chain check needs (`client.privacy` fits): where a commitment sits at the
 * node's best block, which a reorg can revert; unless `finality: 'best'`, where it
 * sits in the finalized chain (null when it does not); and the memo the chain stored
 * with it at that finality, as hex (null when there is none), which pins the sender a
 * payment proof claims to what the spender actually wrote.
 */
export interface NoteTreeLookup {
    getMerkleProofByCommitment(commitmentHex: string): Promise<{ leafIndex: number }>;
    getFinalizedLeafIndex?(commitmentHex: string): Promise<number | null>;
    getCommitmentMemo(commitmentHex: string, finality: Finality): Promise<string | null>;
}
