import { secp256k1 } from '@noble/curves/secp256k1.js';
import { keccak_256 } from '@noble/hashes/sha3.js';
import { concatBytes } from '@noble/hashes/utils.js';
import { toHex } from '../../../../foundation';
import { eip191Message } from '../message';

const SIGNATURE_BYTES = 65;
const EVM_ADDRESS = /^0x[0-9a-fA-F]{40}$/;

/**
 * `r ‖ s ‖ v` (v 0/1 or 27/28) as the runtime takes it, `v` the raw recovery id, if it
 * recovers `evmAddress` from `message`; null otherwise. A high `s` is refused, as the
 * runtime refuses it.
 */
export function recoverEip191(
    signature: Uint8Array,
    message: Uint8Array,
    evmAddress: string
): Uint8Array | null {
    if (signature.length !== SIGNATURE_BYTES || !EVM_ADDRESS.test(evmAddress)) return null;
    const v = signature[64] ?? 0;
    const recovery = v >= 27 ? v - 27 : v;
    if (recovery > 1) return null;
    try {
        const sig = secp256k1.Signature.fromBytes(
            concatBytes(Uint8Array.of(recovery), signature.slice(0, 64)),
            'recovered'
        );
        if (sig.hasHighS()) return null;
        const pub = sig.recoverPublicKey(keccak_256(eip191Message(message))).toBytes(false);
        const address = toHex(keccak_256(pub.slice(1)).slice(12));
        if (address !== evmAddress.toLowerCase()) return null;
    } catch {
        return null;
    }
    return concatBytes(signature.slice(0, 64), Uint8Array.of(recovery));
}
