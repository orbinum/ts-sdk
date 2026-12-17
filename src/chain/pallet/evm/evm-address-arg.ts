import { parseEvmAddress } from '../../../foundation';

/** An EVM address argument, lowercased with its `0x`; throws, naming `field`, when it is not one. */
export function evmAddressArg(address: string, field: string): string {
    const parsed = parseEvmAddress(address);
    if (!parsed) throw new Error(`${field}: not an EVM address: ${address}`);
    return parsed;
}
