import { EVM_HEX_PATTERN } from './evm-hex-pattern';

/** An EVM address without its `0x`. Throws when it is not 20 bytes of hex. */
export function cleanEvmAddress(addr: string): string {
    const clean = addr.startsWith('0x') ? addr.slice(2) : addr;
    if (!EVM_HEX_PATTERN.test(clean)) {
        throw new Error(`Expected 20-byte EVM address, got: ${addr}`);
    }
    return clean;
}
