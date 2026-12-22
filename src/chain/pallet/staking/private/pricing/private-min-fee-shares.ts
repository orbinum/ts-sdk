import type { PrivatePoolQuote } from '../types';
import { privateOwnedValue } from './private-owned-value';

const ceilDiv = (a: bigint, b: bigint) => (a + b - 1n) / b;
const maxOf = (a: bigint, b: bigint) => (a > b ? a : b);

/**
 * A fee priced in ORB (`fee`, in planck), in shares of the pool's share asset, as the
 * runtime prices it (`shares_worth`): shares worth at least `fee`, rounded up, and at least
 * one; more shares below a price of one, since `privateShareValue` caps at pro rata. The
 * chain's own quote (`ShieldedPoolModule.boundSpendFee`) is already in shares.
 */
export function privateMinFeeShares(quote: PrivatePoolQuote, fee: bigint): bigint {
    const { supply, windDown } = quote;
    const owned = privateOwnedValue(quote);
    const shares = windDown
        ? ceilDiv(fee * (supply > 0n ? supply : 1n), windDown.value > 0n ? windDown.value : 1n)
        : maxOf(
              ceilDiv(fee * (supply + quote.virtualOffset), owned + quote.virtualOffset),
              owned > 0n ? ceilDiv(fee * supply, owned) : 0n
          );
    return shares > 1n ? shares : 1n;
}
