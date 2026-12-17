import type { PrivateWindDown } from './private-wind-down';

/**
 * A nomination pool's private side (`PrivateStaking.Pools`): its share asset (`sN`) in
 * the shielded pool; whether new private entries are taken (exits never close); the
 * shares in existence, notes and unredeemed fees; the last era whose rewards were
 * compounded, or null before the first; and its wind-down, if destroying.
 */
export type PrivatePool = {
    poolId: number;
    assetId: number;
    enabled: boolean;
    supply: bigint;
    compoundedEra: number | null;
    windDown: PrivateWindDown | null;
};
