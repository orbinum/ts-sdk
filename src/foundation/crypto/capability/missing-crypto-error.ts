const REMEDY =
    'React Native: install react-native-quick-crypto and import it FIRST in your ' +
    'entry file, before any other import. Node 16/18: set ' +
    "globalThis.crypto = require('node:crypto').webcrypto. " +
    'Browsers, extension service workers and Node >=19 provide it natively.';

/**
 * Raised when the platform lacks a WebCrypto primitive this package needs, naming
 * the fix for each platform. Without it, React Native's Hermes fails deep inside a
 * vault call with an error that names neither the capability nor the cure.
 */
export class MissingCryptoError extends Error {
    constructor(what: string) {
        super(`${what} is not available in this environment. ${REMEDY}`);
        this.name = 'MissingCryptoError';
    }
}
