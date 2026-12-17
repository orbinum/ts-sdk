import { blake2b } from '@noble/hashes/blake2.js';
import { textFingerprint } from './text-fingerprint';

/** `textFingerprint` of `blake2_256(bytes)`, as the signed text shows a memo or a remark. */
export function textHashFingerprint(bytes: Uint8Array): string {
    return textFingerprint(blake2b(bytes, { dkLen: 32 }));
}
