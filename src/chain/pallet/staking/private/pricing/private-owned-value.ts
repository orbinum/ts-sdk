import type { PrivatePoolQuote } from '../types';

/** What the minted shares own: their points' value and the rewards not compounded yet. */
export function privateOwnedValue(quote: PrivatePoolQuote): bigint {
    return quote.netValue + quote.uncompounded;
}
