import type { PrivatePoolQuote } from '../types';
import { privateOwnedValue } from './private-owned-value';

const ceilDiv = (a: bigint, b: bigint) => (a + b - 1n) / b;
const maxOf = (a: bigint, b: bigint) => (a > b ? a : b);

/**
 * The smallest fee, in shares, a spend of the pool's share asset pays: shares worth at
 * least `minSpendFee`, rounded up, and at least one (`shares_worth`); more shares below a
 * price of one, since `privateShareValue` caps at pro rata.
 */
export function privateMinFeeShares(quote: PrivatePoolQuote, minSpendFee: bigint): bigint {
    const { supply, windDown } = quote;
    const owned = privateOwnedValue(quote);
    const fee = windDown
        ? ceilDiv(
              minSpendFee * (supply > 0n ? supply : 1n),
              windDown.value > 0n ? windDown.value : 1n
          )
        : maxOf(
              ceilDiv(minSpendFee * (supply + quote.virtualOffset), owned + quote.virtualOffset),
              owned > 0n ? ceilDiv(minSpendFee * supply, owned) : 0n
          );
    return fee > 1n ? fee : 1n;
}
