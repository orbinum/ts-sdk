import { digestWords, poseidon1Compress, wordsDigest } from '../../../foundation/crypto';

/** The pallet's node hash, `C(left, right)`: Poseidon1 KoalaBear compression of two digests. */
export const hashPair = (left: string, right: string): string =>
    wordsDigest(poseidon1Compress(digestWords(left), digestWords(right)));
