/** The first transaction hash (`0x` and 32 bytes of hex) in an error message, or null. */
export function extractTxHash(raw: string): string | null {
    return /0x[a-fA-F0-9]{64}/.exec(raw)?.[0] ?? null;
}
