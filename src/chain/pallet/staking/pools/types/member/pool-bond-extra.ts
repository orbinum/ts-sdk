/** What a pool bond adds: an amount from the free balance, or the pending rewards. */
export type PoolBondExtra = { type: 'FreeBalance'; amount: bigint } | { type: 'Rewards' };
