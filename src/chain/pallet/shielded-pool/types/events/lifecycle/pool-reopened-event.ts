/**
 * `PoolReopened { removed }`: the BN254 pool's state is swept (`removed` keys) and the
 * pool takes spends again, from an empty tree.
 */
export type PoolReopenedEvent = {
    removed: bigint;
};
