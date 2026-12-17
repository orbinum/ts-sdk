import type { PrivatePoolQuote } from '../types';

/**
 * `shares`' part of `total` (`part_of`): the offset price, never above pro rata (below a
 * price of one, after a slash, the offset price is higher), all of it for the last shares.
 */
export function privatePartOf(quote: PrivatePoolQuote, shares: bigint, total: bigint): bigint {
    if (shares <= 0n) return 0n;
    const { supply } = quote;
    if (shares >= supply) return total;
    const v = quote.virtualOffset;
    const priced = (shares * (total + v)) / (supply + v);
    const proRata = (shares * total) / supply;
    return priced < proRata ? priced : proRata;
}
