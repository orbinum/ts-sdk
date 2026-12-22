/** Whether an AccountId32 hex (with or without `0x`) was derived from an EVM address: 32 bytes of hex whose last 12 are zero. */
export function isImplicitEvmAccount(accountHex: string): boolean {
    if (typeof accountHex !== 'string' || !/^(0x)?[0-9a-fA-F]{64}$/.test(accountHex)) return false;
    const clean = accountHex.startsWith('0x') ? accountHex.slice(2) : accountHex;
    return clean.slice(40) === '0'.repeat(24);
}
