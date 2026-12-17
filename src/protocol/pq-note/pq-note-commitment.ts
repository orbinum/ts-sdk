import { pqCommitmentFromHidden } from './pq-commitment-from-hidden';
import { pqHiddenOwner } from './pq-hidden-owner';

/** `cm = C(header(value, asset), C(owner, blinding))`: a note's commitment. */
export const pqNoteCommitment = (
    value: bigint,
    assetId: number,
    owner: string,
    blinding: string
): string => pqCommitmentFromHidden(value, assetId, pqHiddenOwner(owner, blinding));
