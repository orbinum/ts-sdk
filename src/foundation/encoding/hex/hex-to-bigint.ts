/**
 * A JSON-RPC hex quantity as a bigint, at most 256 bits.
 *
 * Hex only: a bare `BigInt` also takes decimal, octal and binary, so a server's
 * `"100"` would read as one hundred instead of being refused. The error quotes at most
 * 80 characters of what it refused.
 */
export function hexToBigint(hex: string): bigint {
    if (typeof hex !== 'string' || !/^0x[0-9a-fA-F]{1,64}$/.test(hex)) {
        throw new Error(`Invalid hex quantity: "${String(hex).slice(0, 80)}"`);
    }
    return BigInt(hex);
}
