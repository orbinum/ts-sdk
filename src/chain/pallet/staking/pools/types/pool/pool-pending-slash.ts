/** A deferred slash that reaches a pool when it applies, in `era`: the offending validator the pool nominated, and what the pool loses. */
export interface PoolPendingSlash {
    era: number;
    validator: string;
    amount: bigint;
}
