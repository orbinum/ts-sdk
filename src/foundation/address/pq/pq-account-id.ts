import { concatBytes } from '@noble/hashes/utils.js';
import { ML_DSA_44 } from './ml-dsa-44';
import { pqAddress } from './pq-address';

/**
 * The account of a post-quantum public key: its `pqAddress` then twelve zero bytes, the
 * runtime's account of that EVM address (`[h160 ‖ 0x00×12]`). A post-quantum account is
 * an EVM account, the same `0x…` in both views. Throws for a key of the wrong length.
 */
export function pqAccountId(publicKey: Uint8Array, scheme: number = ML_DSA_44.scheme): Uint8Array {
    return concatBytes(pqAddress(publicKey, scheme), new Uint8Array(12));
}
