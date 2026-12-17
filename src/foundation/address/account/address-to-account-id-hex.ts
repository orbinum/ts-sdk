import { cleanEvmAddress, isEvmAddress } from '../evm';
import { substrateSs58ToAccountIdHex } from './substrate-ss58-to-account-id-hex';

/**
 * Any address (SS58, `0x` AccountId32 hex, or EVM H160) as its `0x`-prefixed
 * AccountId32 hex, an EVM address through the runtime's suffix mapping; null when it
 * is none of them.
 */
export function addressToAccountIdHex(addr: string): string | null {
    if (!addr) return null;
    if (isEvmAddress(addr)) return '0x' + cleanEvmAddress(addr).toLowerCase() + '0'.repeat(24);
    if (/^0x[0-9a-fA-F]{64}$/.test(addr)) return addr.toLowerCase();
    return substrateSs58ToAccountIdHex(addr);
}
