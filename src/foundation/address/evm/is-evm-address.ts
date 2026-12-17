import { hasValidEvmChecksum } from './has-valid-evm-checksum';

/** Whether `addr` is a `0x`-prefixed 20-byte EVM address whose mixed case, if any, is a valid EIP-55 checksum. */
export function isEvmAddress(addr: string): boolean {
    return (
        typeof addr === 'string' && /^0x[0-9a-fA-F]{40}$/.test(addr) && hasValidEvmChecksum(addr)
    );
}
