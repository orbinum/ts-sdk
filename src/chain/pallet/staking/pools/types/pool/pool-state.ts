/**
 * `Open` takes new members. `Blocked` takes none, and its root or bouncer may unbond
 * members. `Destroying` is final: anyone may unbond members, so the pool can empty.
 */
export type PoolState = 'Open' | 'Blocked' | 'Destroying';
