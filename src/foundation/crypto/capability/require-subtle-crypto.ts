import { MissingCryptoError } from './missing-crypto-error';

/** Throws `MissingCryptoError` when `crypto.subtle` is missing: key derivation, encryption, signing. */
export function requireSubtleCrypto(): void {
    if (typeof crypto === 'undefined' || crypto.subtle === undefined) {
        throw new MissingCryptoError('crypto.subtle (SubtleCrypto)');
    }
}
