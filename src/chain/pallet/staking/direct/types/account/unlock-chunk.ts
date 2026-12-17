/** Funds unbonding until `era`, when `withdrawUnbonded` frees them. */
export interface UnlockChunk {
    value: bigint;
    era: number;
}
