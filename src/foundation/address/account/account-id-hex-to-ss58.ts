import { encodeAddress } from '@polkadot/util-crypto';
import { fromHex } from '../../encoding';
import { ORBINUM_SS58_PREFIX } from './orbinum-ss58-prefix';

/**
 * A 32-byte AccountId hex, with or without `0x`, as SS58; null when it is not one.
 * Shape-checked first: `parseInt` would read a non-hex pair as 0 and encode a typo
 * into a different, valid account.
 */
export function accountIdHexToSs58(hex: string): string | null {
    if (!hex) return null;
    try {
        const h = hex.startsWith('0x') ? hex.slice(2) : hex;
        if (!/^[0-9a-fA-F]{64}$/.test(h)) return null;
        return encodeAddress(fromHex(h), ORBINUM_SS58_PREFIX);
    } catch {
        return null;
    }
}
