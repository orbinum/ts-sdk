import { cleanEvmAddress } from '../evm';

/**
 * The AccountId32 hex the runtime derives from an EVM address:
 * `H160 ++ [0x00; 12]` (`EeSuffixAddressMapping`). Structural, not a lookup, so every
 * EVM address has exactly one account. Throws when it is not an EVM address.
 */
export function evmToImplicitSubstrate(evmAddr: string): string {
    return '0x' + cleanEvmAddress(evmAddr).toLowerCase() + '0'.repeat(24);
}
