import { parseEvmAddress } from '../../../../foundation';

/**
 * An address argument as one 32-byte ABI word (64 hex, no `0x`). Anything but a
 * 20-byte EVM address (with a valid EIP-55 checksum when mixed case) throws, so a
 * malformed address never becomes calldata.
 */
export function encodeAbiAddress(address: string): string {
    const parsed = typeof address === 'string' ? parseEvmAddress(address) : null;
    if (!parsed) throw new RangeError('encodeAbiAddress: not an EVM address');
    return parsed.slice(2).padStart(64, '0');
}
