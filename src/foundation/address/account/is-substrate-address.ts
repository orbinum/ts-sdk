import { decodeAddress } from '@polkadot/util-crypto';
import { isEvmAddress } from '../evm';
import { ACCOUNT_ID_BYTES } from './account-id-bytes';

/**
 * Whether `addr` is an SS58 address of a 32-byte account (an EVM address is not).
 * Given `ss58Prefix`, an address encoded for another network is refused too, so a
 * Polkadot or Kusama address pasted into an Orbinum field does not pass as this
 * network's account.
 */
export function isSubstrateAddress(addr: string, ss58Prefix?: number): boolean {
    if (!addr || typeof addr !== 'string' || isEvmAddress(addr)) return false;
    if (addr.length < 40 || addr.length > 60) return false;
    try {
        return decodeAddress(addr, false, ss58Prefix ?? -1).length === ACCOUNT_ID_BYTES;
    } catch {
        return false;
    }
}
