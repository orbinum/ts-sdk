/**
 * `LegacyPoolClosed { to_treasury }`, from the upgrade to the post-quantum pool: the
 * BN254 pool's ORB (`toTreasury`, planck) moved to the treasury; the pool takes no
 * spend until `PoolReopened`.
 */
export type LegacyPoolClosedEvent = {
    toTreasury: bigint;
};
