import type { PrivateWindDown } from './private-wind-down';

/**
 * What prices a pool's shares now: `value = shares·(owned + V) / (supply + V)`, never
 * above pro rata, the last shares taking everything left, where `owned = netValue +
 * uncompounded` is what the minted shares own, as the runtime rounds it. `netValue` is
 * what the minted shares' points are worth (the private member's points less pending
 * entries'); `uncompounded` the private member's rewards not compounded yet, pending in
 * the pool or paid to its free balance (less its existential deposit and what it holds
 * for outputs and entries), which belong to the minted shares; `virtualOffset` the
 * runtime's `V` (`PrivateStaking.VirtualOffset`).
 */
export type PrivatePoolQuote = {
    poolId: number;
    assetId: number;
    supply: bigint;
    netValue: bigint;
    uncompounded: bigint;
    virtualOffset: bigint;
    windDown: PrivateWindDown | null;
};
