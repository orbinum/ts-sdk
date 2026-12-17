/**
 * Where a block's shielded-pool events put commitments in the tree. Every insertion
 * names its leaf: `Shielded` (a deposit), `CommitmentsInserted` (a transfer's outputs),
 * `Unshielded` and `BoundSpent` (a spend's change) and `NoteMinted` (a note the chain
 * computed for a bound action). The events come from a node and are trusted no further
 * than a leaf index: a wrong one fails a check against the node's root before any path
 * is built from it.
 */
export { insertedLeaves } from './inserted-leaves';
export type { MintedLeaf } from './minted-leaf';
export { mintedLeaves } from './minted-leaves';
