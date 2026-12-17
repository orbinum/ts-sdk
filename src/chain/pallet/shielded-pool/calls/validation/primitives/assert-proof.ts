import { MAX_PROOF_BYTES } from '../../../constants';

/** Throws, naming `field`, unless `proof` is non-empty bytes no larger than `MAX_PROOF_BYTES`. */
export function assertProof(proof: Uint8Array, field: string): void {
    if (!(proof instanceof Uint8Array) || proof.length === 0) {
        throw new Error(`${field}: expected proof bytes, got none`);
    }
    if (proof.length > MAX_PROOF_BYTES) {
        throw new Error(`${field}: ${proof.length} bytes, at most ${MAX_PROOF_BYTES}`);
    }
}
