import { fromHex, isHexOfLength } from '../../../../../../foundation';
import type { SessionKeysWithProof } from '../../types';

const SESSION_KEYS_BYTES = 64;

/**
 * `Session.set_keys`: `keys` (an sr25519 Aura key, then an ed25519 GRANDPA key) split
 * into `{ aura, grandpa }`, and the ownership proof, which the runtime checks, so an
 * empty one fails (`InvalidProof`). PAPI takes fixed-size keys as hex and the proof's
 * `Vec<u8>` as bytes.
 */
export function setKeysCallArgs({ keys, proof }: SessionKeysWithProof) {
    if (!isHexOfLength(keys, SESSION_KEYS_BYTES)) {
        throw new Error('setKeys.keys: not 64 bytes of 0x hex (aura ++ grandpa)');
    }
    if (typeof proof !== 'string' || !/^0x([0-9a-fA-F]{2}){64,256}$/.test(proof)) {
        throw new Error('setKeys.proof: not an ownership proof (64 to 256 bytes of 0x hex)');
    }
    const hex = keys.toLowerCase();
    return {
        keys: { aura: `0x${hex.slice(2, 66)}`, grandpa: `0x${hex.slice(66)}` },
        proof: fromHex(proof),
    };
}
