/** An ABI-encoded `uint256` (hex) as a bigint; 0n on malformed data. */
export function decodeAbiUint(hex: string | null | undefined): bigint {
    if (!hex || hex === '0x') return 0n;
    const clean = hex.startsWith('0x') ? hex.slice(2) : hex;
    try {
        return BigInt(`0x${clean || '0'}`);
    } catch {
        return 0n;
    }
}
