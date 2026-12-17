import { addressToAccountIdHex, fromHex } from '../../../../foundation';
import { MODL_PREFIX } from './modl-prefix';
import { palletIdBytes } from './pallet-id-bytes';

/**
 * The seed bytes of `account` (SS58 or AccountId32 hex) if it is a sub-account of
 * `palletId` whose seed is `seedLength` bytes, else null.
 */
export function palletSubAccountSeed(
    palletId: string | Uint8Array,
    account: string,
    seedLength: number
): Uint8Array | null {
    const hex = addressToAccountIdHex(account);
    if (!hex) return null;
    const bytes = fromHex(hex);
    const id = palletIdBytes(palletId);
    if (bytes.length !== 32) return null;
    if (!MODL_PREFIX.every((b, i) => bytes[i] === b) || !id.every((b, i) => bytes[4 + i] === b)) {
        return null;
    }
    if (bytes.subarray(12 + seedLength).some((b) => b !== 0)) return null;
    return bytes.slice(12, 12 + seedLength);
}
