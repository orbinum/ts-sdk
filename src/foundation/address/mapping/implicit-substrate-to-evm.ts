import { isImplicitEvmAccount } from './is-implicit-evm-account';

/** The EVM address an implicit AccountId32 hex came from. Throws when it is not EVM-derived. */
export function implicitSubstrateToEvm(accountHex: string): string {
    if (!isImplicitEvmAccount(accountHex)) {
        throw new Error(`AccountId32 is not an implicit EVM-derived account: ${accountHex}`);
    }
    const clean = accountHex.startsWith('0x') ? accountHex.slice(2) : accountHex;
    return '0x' + clean.slice(0, 40).toLowerCase();
}
