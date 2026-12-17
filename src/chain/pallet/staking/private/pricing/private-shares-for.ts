import type { PrivatePoolQuote } from '../types';
import { privateOwnedValue } from './private-owned-value';

/**
 * Shares an entry of `value` would take at the current price, rounded down. An estimate:
 * the entry is priced once its era compounds, after that era's rewards.
 */
export function privateSharesFor(quote: PrivatePoolQuote, value: bigint): bigint {
    if (value <= 0n || quote.windDown) return 0n;
    const v = quote.virtualOffset;
    return (value * (quote.supply + v)) / (privateOwnedValue(quote) + v);
}
