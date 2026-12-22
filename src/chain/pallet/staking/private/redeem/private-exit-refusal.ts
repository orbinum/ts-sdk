import { privateOwnedValue, privatePartOf, privateShareValue } from '../pricing';
import type { PrivateExitRefusal, PrivateExitState } from '../types';
import { exitParts } from './exit-parts';

/**
 * Why the chain would refuse an exit of `shares` paying `fee` shares with `minValue`, or
 * null. The membership keeps the pool's join minimum (unless what else is left is dust),
 * a nominating pool keeps its stake at the nominator minimum, and the member's unbonding
 * chunks stay within `MaxUnbonding`; these rules apply to the exit's bonded part, its
 * part of the rewards being paid from the member's free balance. Taking every minted
 * point, the exit takes every reward too. The paid value ignores pool-point rounding (at
 * most a few planck): leave that margin in `minValue`.
 */
export function privateExitRefusal(
    state: PrivateExitState,
    shares: bigint,
    fee: bigint,
    minValue: bigint
): PrivateExitRefusal | null {
    const { quote } = state;
    if (shares <= 0n || fee < 0n) return 'NothingToRedeem';
    if (shares + fee > quote.supply) return 'SharesExceedSupply';
    if (quote.windDown) {
        const value = privateShareValue(quote, shares);
        if (value <= 0n) return 'NothingToRedeem';
        return value < minValue ? 'BelowMinimumOutput' : null;
    }
    const { bonded: value, whole } = exitParts(quote, shares, fee);
    if (value <= 0n) return 'NothingToRedeem';

    const owned = privateOwnedValue(quote);
    const left = state.memberValue > value ? state.memberValue - value : 0n;
    const others = privatePartOf(quote, quote.supply - shares - fee, owned);
    const sweep =
        left > 0n &&
        left < state.minJoinBond &&
        state.pendingEntryPoints === 0n &&
        others < state.storagePrice;
    if (left > 0n && left < state.minJoinBond && !sweep) return 'RemainderBelowMinimum';

    const released = sweep ? quote.netValue : value;
    const stakeLeft = state.poolStake > released ? state.poolStake - released : 0n;
    if (state.nominating && stakeLeft > 0n && stakeLeft < state.minNominatorBond) {
        return 'RemainderBelowMinimum';
    }
    if (
        !state.unbondingEras.includes(state.unlockEra) &&
        state.unbondingEras.length >= state.maxUnbonding
    ) {
        return 'TooManyUnbonding';
    }
    const takesAll = released >= quote.netValue && state.pendingEntryPoints === 0n;
    const rewards = takesAll ? quote.uncompounded : whole - value;
    const paid = (sweep || released < value ? released : value) + rewards;
    return paid < minValue ? 'BelowMinimumOutput' : null;
}
