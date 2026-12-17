/**
 * Leaves one forest tree holds: the chain's `MaxLeavesPerTree` as this package
 * assumes it, 2^20, the spend statements' Merkle depth. Clients derive a note's tree from
 * its global leaf index with it, which is why the pallet forbids changing it on a
 * live chain; a chain configured lower would place notes in the wrong tree.
 */
export const LEAVES_PER_TREE = 1 << 20;
