import { decodeAddress } from '@polkadot/util-crypto';
import { toHex } from '../../encoding';
import { ACCOUNT_ID_BYTES } from '../account';
import { EVM_ADDRESS_BYTES, isEvmAddress, normalizeEvmAddress } from '../evm';

/**
 * The EVM address of an EVM-derived SS58 account (an EVM address comes back
 * normalized); null for a native account, AccountId32 hex or invalid input, and, given `ss58Prefix`, for
 * an address encoded for another network.
 */
export function substrateToEvm(addr: string, ss58Prefix?: number): string | null {
    if (!addr) return null;
    if (isEvmAddress(addr)) return normalizeEvmAddress(addr);
    if (/^0x/i.test(addr)) return null;
    try {
        const bytes = decodeAddress(addr, false, ss58Prefix ?? -1);
        if (bytes.length !== ACCOUNT_ID_BYTES) return null;
        if (!bytes.slice(EVM_ADDRESS_BYTES, ACCOUNT_ID_BYTES).every((b) => b === 0x00)) return null;
        return toHex(bytes.slice(0, EVM_ADDRESS_BYTES));
    } catch {
        return null;
    }
}
