import { isEvmAddress } from '../../../../foundation';

/** An H160 as a 32-byte log topic or call argument word (64 hex, no `0x`); throws on anything else. */
export function addressWord(address: string): string {
    if (!isEvmAddress(address)) throw new Error(`Invalid EVM address: ${address}`);
    return address.slice(2).toLowerCase().padStart(64, '0');
}
