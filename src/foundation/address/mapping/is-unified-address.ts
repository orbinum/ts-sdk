import { decodeAddress } from '@polkadot/util-crypto';
import { ACCOUNT_ID_BYTES } from '../account';
import { EVM_ADDRESS_BYTES, isEvmAddress } from '../evm';

/**
 * Whether an SS58 address is an EVM-derived account: its last 12 bytes are zero. Hex is refused, never read as SS58. Given
 * `ss58Prefix`, an address encoded for another network is refused.
 */
export function isUnifiedAddress(addr: string, ss58Prefix?: number): boolean {
    if (!addr || isEvmAddress(addr)) return false;
    if (/^0x/i.test(addr)) return false;
    try {
        const bytes = decodeAddress(addr, false, ss58Prefix ?? -1);
        if (bytes.length !== ACCOUNT_ID_BYTES) return false;
        return bytes.slice(EVM_ADDRESS_BYTES, ACCOUNT_ID_BYTES).every((b) => b === 0x00);
    } catch {
        return false;
    }
}
