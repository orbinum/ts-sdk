/**
 * Domain tags: the first element of a block that is not otherwise full, so an owner, a
 * note header and a nullifier never hash the same input.
 */
export const NOTE_TAGS = { owner: 1, note: 2, nullifier: 3 } as const;
