/**
 * `C(owner, blinding)`, 48 bytes: the note an action mints, its owner hidden by its
 * blinding. The runtime computes the commitment from it and the value it mints.
 */
export type HiddenOwner = Uint8Array;
