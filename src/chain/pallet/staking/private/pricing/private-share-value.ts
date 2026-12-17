import type { PrivatePoolQuote } from '../types';
import { privateOwnedValue } from './private-owned-value';
import { privatePartOf } from './private-part-of';

/** ORB `shares` are worth now, rounded down (`value_of`). */
export function privateShareValue(quote: PrivatePoolQuote, shares: bigint): bigint {
    if (shares <= 0n) return 0n;
    const { supply, windDown } = quote;
    if (windDown) {
        if (shares >= supply) return windDown.value;
        return (shares * windDown.value) / (supply > 0n ? supply : 1n);
    }
    return privatePartOf(quote, shares, privateOwnedValue(quote));
}
