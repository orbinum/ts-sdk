import { isEvmAddress } from './is-evm-address';

/**
 * An EVM address, with or without `0x`, lowercased with its `0x`; null when it is
 * not one. The checking form of `normalizeEvmAddress`, for user input.
 */
export function parseEvmAddress(addr: string): string | null {
    if (!addr) return null;
    const withPrefix = addr.startsWith('0x') ? addr : `0x${addr}`;
    return isEvmAddress(withPrefix) ? withPrefix.toLowerCase() : null;
}
