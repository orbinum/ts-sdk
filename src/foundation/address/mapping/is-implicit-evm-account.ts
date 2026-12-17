/** Whether an AccountId32 hex was derived from an EVM address: its last 12 bytes are zero. */
export function isImplicitEvmAccount(accountHex: string): boolean {
    const clean = accountHex.startsWith('0x') ? accountHex.slice(2) : accountHex;
    if (clean.length !== 64) return false;
    return clean.slice(40).toLowerCase() === '0'.repeat(24);
}
