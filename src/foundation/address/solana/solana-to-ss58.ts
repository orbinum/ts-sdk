import { base58Decode, encodeAddress } from '@polkadot/util-crypto';
import { ACCOUNT_ID_BYTES, ORBINUM_SS58_PREFIX } from '../account';

/**
 * The SS58 form of a Solana address: base58 of a 32-byte ed25519 key, which is the
 * Orbinum account itself. Null for anything else; SS58 decodes to 35 or 36 bytes, so
 * the two never overlap.
 */
export function solanaToSs58(input: string): string | null {
    if (typeof input !== 'string' || !/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(input)) return null;
    try {
        const bytes = base58Decode(input);
        return bytes.length === ACCOUNT_ID_BYTES ? encodeAddress(bytes, ORBINUM_SS58_PREFIX) : null;
    } catch {
        return null;
    }
}
