/**
 * A JSON-RPC hex quantity as a bigint.
 *
 * Hex only: a bare `BigInt` also takes decimal, octal and binary, so a server's
 * `"100"` would read as one hundred instead of being refused.
 */
export function hexToBigint(hex: string): bigint {
    if (!/^0x[0-9a-fA-F]+$/i.test(hex)) {
        throw new Error(`Invalid hex quantity: "${hex}"`);
    }
    return BigInt(hex);
}
