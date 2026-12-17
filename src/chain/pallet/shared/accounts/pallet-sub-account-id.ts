import { toHex } from '../../../../foundation';
import { MODL_PREFIX } from './modl-prefix';
import { palletIdBytes } from './pallet-id-bytes';

/** The sub-account of `palletId` for the SCALE-encoded `seed` (at most 20 bytes), as AccountId32 hex. */
export function palletSubAccountId(palletId: string | Uint8Array, seed: Uint8Array): string {
    if (seed.length > 20) throw new Error('palletSubAccountId: seed longer than 20 bytes');
    const bytes = new Uint8Array(32);
    bytes.set(MODL_PREFIX, 0);
    bytes.set(palletIdBytes(palletId), 4);
    bytes.set(seed, 12);
    return toHex(bytes);
}
