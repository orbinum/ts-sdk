import { digestWords, poseidon1Compress, wordsDigest } from '../../foundation/crypto';

/**
 * `hidden = C(owner, blinding)`: what a shield reveals of its note, and what an action
 * mints to. Only someone who knows the owner and the blinding can open it.
 */
export const pqHiddenOwner = (owner: string, blinding: string): string =>
    wordsDigest(poseidon1Compress(digestWords(owner), digestWords(blinding)));
