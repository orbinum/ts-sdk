import type { PrivatePoolQuote } from './private-pool-quote';

/**
 * What decides whether an exit is admitted, read at one block. `memberValue` is what all
 * the private member's points are worth, pending entries' included; `pendingEntryPoints`
 * the points of entries not minted yet; `poolStake` the pool's whole bond; `nominating`
 * whether the pool nominates (its bond then stays at `minNominatorBond`); `storagePrice`
 * what a kilobyte of the shielded pool's storage costs now (shares worth less are dust); `unbondingEras` the
 * eras the private member has unbonding chunks for, at most `maxUnbonding`
 * (`NominationPools.MaxUnbonding`); `unlockEra` the era an exit now unlocks in, the
 * active era plus the nominator unbonding.
 */
export type PrivateExitState = {
    quote: PrivatePoolQuote;
    memberValue: bigint;
    pendingEntryPoints: bigint;
    poolStake: bigint;
    nominating: boolean;
    minJoinBond: bigint;
    minNominatorBond: bigint;
    storagePrice: bigint;
    unbondingEras: number[];
    maxUnbonding: number;
    unlockEra: number;
};
