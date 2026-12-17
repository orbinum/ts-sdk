/**
 * Whether a note landed, read from a node: its leaf index (finalized or best) and the
 * memo the chain stored with it, through raw storage keys of `pallet-shielded-pool`
 * (`CommitmentToLeafIndex`, `CommitmentMemos`) or a `NoteTreeLookup` the host provides.
 * The payment proof and the privacy RPC both answer from here.
 */
export {
    assertFinality,
    isMissingCommitment,
    landedLeafIndex,
    landedMemoMatches,
    leafIndexOrThrow,
} from './landing';
export {
    COMMITMENT_MEMOS_PREFIX,
    COMMITMENT_TO_LEAF_INDEX_PREFIX,
    commitmentLeafIndexKey,
    commitmentMemoKey,
    decodeCommitmentMemo,
    decodeLeafIndex,
    encodeCommitmentMemo,
} from './storage';
export type { Finality, NoteTreeLookup } from './types';
