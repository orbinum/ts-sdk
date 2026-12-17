import { sha3_256 } from '@noble/hashes/sha3.js';
import { PQ_ADDRESS_LABEL } from './pq-address-constants';

const LABEL = new TextEncoder().encode(PQ_ADDRESS_LABEL);

/** `SHA3-256(len(label) ‖ label ‖ bundle)`: what an `orbpq1` address encodes. */
export function pqBundleHash(bundle: Uint8Array): Uint8Array {
    const input = new Uint8Array(1 + LABEL.length + bundle.length);
    input[0] = LABEL.length;
    input.set(LABEL, 1);
    input.set(bundle, 1 + LABEL.length);
    return sha3_256(input);
}
