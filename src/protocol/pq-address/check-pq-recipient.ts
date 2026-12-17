import { DIGEST_BYTES, isCanonicalDigest } from '../../foundation/crypto';
import { fromHex, isHexOfLength, toHex } from '../../foundation/encoding';
import { decodePqAddress } from './decode-pq-address';
import { PQ_ADDRESS_VERSION, PQ_BUNDLE_SIZE } from './pq-address-constants';
import { pqBundleHash } from './pq-bundle-hash';
import type { PqRecipient } from './pq-recipient';

/**
 * `address` and `bundle` as a payee, or null: the address must decode, the bundle hash
 * to it, and carry this version and a canonical owner. Nothing that resolves a bundle
 * (a payment request, contacts, a registry, a relay) can substitute one: that would need
 * a second preimage of the hash. The X-Wing key itself is checked (FIPS 203) where it is
 * encapsulated to, not here: a verifier never encapsulates. The address comes back
 * lowercase, its one spelling, whatever case it was given in.
 */
export function checkPqRecipient(address: string, bundle: string): PqRecipient | null {
    const hash = decodePqAddress(address);
    if (!hash || !isHexOfLength(bundle, PQ_BUNDLE_SIZE)) return null;
    const bytes = fromHex(bundle);
    if (bytes[0] !== PQ_ADDRESS_VERSION) return null;
    const digest = pqBundleHash(bytes);
    if (digest.some((b, i) => b !== hash[i])) return null;
    const owner = bytes.subarray(1, 1 + DIGEST_BYTES);
    if (!isCanonicalDigest(owner)) return null;
    return { address: address.toLowerCase(), bundle: toHex(bytes), owner: toHex(owner) };
}
