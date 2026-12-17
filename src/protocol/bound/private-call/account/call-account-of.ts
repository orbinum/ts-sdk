import { fromHex, toHex } from '../../../../foundation/encoding';
import { assertCallDigest } from '../check/assert-call-digest';

/**
 * The keyless call account of `call`, a 48-byte call digest: its first 20 bytes, as a
 * lowercase `0x` EVM address. No key controls it; only a spend whose proof derives the
 * digest from the note's key runs steps from it (`evm::private_call`).
 */
export function callAccountOf(call: Uint8Array | string): string {
    const bytes = typeof call === 'string' ? fromHex(call) : call;
    assertCallDigest(bytes, 'callAccountOf');
    return toHex(bytes.subarray(0, 20));
}
