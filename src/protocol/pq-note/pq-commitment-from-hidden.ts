import { digestWords, poseidon1Compress, wordsDigest } from '../../foundation/crypto';
import { noteHeader } from './note-header';

/**
 * `cm = C(header(value, asset), hidden)`: the commitment the pool computes on `shield`
 * from the hidden owner and the amount and asset it received.
 */
export const pqCommitmentFromHidden = (value: bigint, assetId: number, hidden: string): string =>
    wordsDigest(poseidon1Compress(noteHeader(value, assetId), digestWords(hidden)));
