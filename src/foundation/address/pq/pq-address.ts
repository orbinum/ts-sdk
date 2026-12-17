import { shake256 } from '@noble/hashes/sha3.js';
import { concatBytes, utf8ToBytes } from '@noble/hashes/utils.js';
import { ML_DSA_44 } from './ml-dsa-44';

const LABEL = utf8ToBytes('orbinum/v1/pq-address');

/**
 * The 20-byte EVM address of a post-quantum public key, as `orbinum-keys` and the runtime
 * derive it: `SHAKE256(len(label) ‖ label ‖ scheme ‖ publicKey)[..20]`, with label
 * `orbinum/v1/pq-address`. The key's account calls the EVM as this address. The scheme is
 * in the hash, so a key never signs for an address of another scheme. Throws for a key of
 * the wrong length.
 */
export function pqAddress(publicKey: Uint8Array, scheme: number = ML_DSA_44.scheme): Uint8Array {
    if (scheme === ML_DSA_44.scheme && publicKey.length !== ML_DSA_44.publicKeyBytes) {
        throw new Error(
            `pqAddress: expected a ${ML_DSA_44.publicKeyBytes}-byte ML-DSA-44 key, got ${publicKey.length}`
        );
    }
    return shake256(
        concatBytes(Uint8Array.of(LABEL.length), LABEL, Uint8Array.of(scheme), publicKey),
        {
            dkLen: 20,
        }
    );
}
