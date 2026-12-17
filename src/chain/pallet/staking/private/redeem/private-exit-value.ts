import { privateShareValue } from '../pricing';
import type { PrivatePoolQuote } from '../types';
import { exitParts } from './exit-parts';

/**
 * What an exit of `shares` paying `fee` shares is worth now, rounded down: its bonded
 * part and its part of the rewards not compounded yet.
 */
export function privateExitValue(quote: PrivatePoolQuote, shares: bigint, fee: bigint): bigint {
    if (quote.windDown) return privateShareValue(quote, shares);
    return exitParts(quote, shares, fee).whole;
}
