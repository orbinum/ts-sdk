/**
 * Post-quantum notes, hash-owned: every value is a canonical digest, `0x` and 48 bytes,
 * and every hash is Poseidon1 KoalaBear compression. These are byte for byte
 * `orbinum-primitives`' functions, pinned by its vectors. The owner and the nullifier
 * take the spending key, so only the wallet computes them (`@orbinum/wallet-sdk`).
 *
 * ```
 * owner  = C(tag(OWNER), sk)
 * hidden = C(owner, blinding)
 * cm     = C([NOTE, v0..v4, asset, 0, …, 0], hidden)
 * nf     = C(C(tag(NF), cm), sk)
 * ```
 */
export { noteHeader } from './note-header';
export { NOTE_TAGS } from './note-tags';
export { pqCommitmentFromHidden } from './pq-commitment-from-hidden';
export { pqHiddenOwner } from './pq-hidden-owner';
export { pqNoteCommitment } from './pq-note-commitment';
export { valueLimbs } from './value-limbs';
