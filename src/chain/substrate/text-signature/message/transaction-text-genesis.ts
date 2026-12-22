const CHAIN_LINE = /^(?:<Bytes>)?Orbinum transaction\nchain: (0x[0-9a-fA-F]{64})\n/;

/** The genesis a transaction text's `chain:` line names, bare or inside `<Bytes>`; null when `bytes` is not a transaction text with a well-formed one. */
export function transactionTextGenesis(bytes: Uint8Array): string | null {
    const head = new TextDecoder('utf-8', { fatal: false }).decode(bytes.subarray(0, 128));
    return CHAIN_LINE.exec(head)?.[1]?.toLowerCase() ?? null;
}
