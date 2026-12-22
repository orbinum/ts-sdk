import { decodeAddress } from '@polkadot/util-crypto';
import { toHex } from '../../encoding';
import { ACCOUNT_ID_BYTES } from './account-id-bytes';

/**
 * An SS58 address as its `0x`-prefixed AccountId32 hex; null when it is not a 32-byte
 * account (hex is refused: the decoder would pass it through unchecked) or, given `ss58Prefix`, when it is encoded for another network.
 */
export function substrateSs58ToAccountIdHex(addr: string, ss58Prefix?: number): string | null {
    if (!addr || typeof addr !== 'string') return null;
    if (/^0x/i.test(addr)) return null;
    try {
        const bytes = decodeAddress(addr, false, ss58Prefix ?? -1);
        return bytes.length === ACCOUNT_ID_BYTES ? toHex(bytes) : null;
    } catch {
        return null;
    }
}
