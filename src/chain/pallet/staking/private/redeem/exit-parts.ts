import { privateOwnedValue, privatePartOf } from '../pricing';
import type { PrivatePoolQuote } from '../types';

/**
 * The bonded part of an exit of `shares` paying `fee` shares, and its whole value (the
 * bonded part plus its part of the rewards not compounded yet). An exit leaving only its
 * own fee's shares takes everything but what the fee is worth.
 */
export function exitParts(
    quote: PrivatePoolQuote,
    shares: bigint,
    fee: bigint
): { bonded: bigint; whole: bigint } {
    const net = quote.netValue;
    const owned = privateOwnedValue(quote);
    if (shares + fee === quote.supply) {
        const less = (total: bigint) => {
            const feeWorth = privatePartOf(quote, fee, total);
            return total > feeWorth ? total - feeWorth : 0n;
        };
        return { bonded: less(net), whole: less(owned) };
    }
    return {
        bonded: privatePartOf(quote, shares, net),
        whole: privatePartOf(quote, shares, owned),
    };
}
