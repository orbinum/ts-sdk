import { MissingCryptoError } from './missing-crypto-error';

/**
 * Throws `MissingCryptoError` when `crypto.getRandomValues` is missing. Separate from
 * `requireSubtleCrypto`: some polyfills provide randomness without SubtleCrypto.
 */
export function requireRandomValues(): void {
    if (typeof crypto === 'undefined' || typeof crypto.getRandomValues !== 'function') {
        throw new MissingCryptoError('crypto.getRandomValues');
    }
}
