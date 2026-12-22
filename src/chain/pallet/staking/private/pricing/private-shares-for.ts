import type { PrivatePoolQuote } from '../types';
import { privateOwnedValue } from './private-owned-value';

/**
 * Shares an entry of `value` would take at the current price, rounded down (`entry_shares`):
 * the offset price, never below pro rata (below a price of one, after a slash, the offset
 * price sells fewer). An estimate: the entry is priced once its era compounds, after that
 * era's rewards.
 */
export function privateSharesFor(quote: PrivatePoolQuote, value: bigint): bigint {
    if (value <= 0n || quote.windDown) return 0n;
    const v = quote.virtualOffset;
    const owned = privateOwnedValue(quote);
    const priced = (value * (quote.supply + v)) / (owned + v);
    const proRata = owned > 0n ? (value * quote.supply) / owned : 0n;
    return priced > proRata ? priced : proRata;
}
