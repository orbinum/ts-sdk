import { afterEach, describe, expect, it, vi } from 'vitest';
import {
    MissingCryptoError,
    requireRandomValues,
    requireSubtleCrypto,
    shortHash,
    truncateMiddle,
    urlOrigin,
} from '../../src/foundation';
import { evmToMappedAccountHex } from '../../src/foundation/address/mapping';

/**
 * Foundation helpers with no other test: shortening text for display, cutting a URL
 * to its origin for messages, the WebCrypto
 * capability checks and the error naming the fix, and the account an EVM address maps
 * to.
 */
describe('truncateMiddle and shortHash', () => {
    it('keeps short text whole and cuts long text around an ellipsis', () => {
        expect(truncateMiddle('', 2, 2)).toBe('');
        expect(truncateMiddle('abcde', 2, 2)).toBe('abcde');
        expect(truncateMiddle('abcdefg', 2, 2)).toBe('ab…fg');
        expect(shortHash('0x' + 'ab'.repeat(32))).toBe('0xababab…ababab');
        expect(shortHash('0x12')).toBe('0x12');
    });
});

describe('urlOrigin', () => {
    it('keeps scheme and host, never a path, query or credentials', () => {
        expect(urlOrigin('wss://node.example:9944/ws?apikey=secret')).toBe(
            'wss://node.example:9944'
        );
        expect(urlOrigin('https://user:pass@rpc.example/v1/KEY')).toBe('https://rpc.example');
        expect(urlOrigin('ws://127.0.0.1:9944')).toBe('ws://127.0.0.1:9944');
        expect(urlOrigin('not a url')).toBe('<url>');
        expect(urlOrigin(undefined)).toBe('<url>');
    });
});

describe('WebCrypto capability checks', () => {
    afterEach(() => vi.unstubAllGlobals());

    it('pass where WebCrypto exists', () => {
        expect(() => requireRandomValues()).not.toThrow();
        expect(() => requireSubtleCrypto()).not.toThrow();
    });

    it('throw MissingCryptoError naming the capability and the fix', () => {
        vi.stubGlobal('crypto', undefined);
        expect(() => requireRandomValues()).toThrow(MissingCryptoError);
        expect(() => requireSubtleCrypto()).toThrow(/crypto\.subtle/);
        vi.stubGlobal('crypto', { subtle: undefined, getRandomValues: undefined });
        expect(() => requireRandomValues()).toThrow(/getRandomValues/);
        expect(() => requireSubtleCrypto()).toThrow(/react-native-quick-crypto/);
        const error = new MissingCryptoError('x');
        expect(error.name).toBe('MissingCryptoError');
    });
});

describe('evmToMappedAccountHex', () => {
    it('is the address padded to an AccountId32, and null for anything else', () => {
        const evm = '0x' + 'ab'.repeat(20);
        expect(evmToMappedAccountHex(evm)).toBe(evm + '00'.repeat(12));
        expect(evmToMappedAccountHex('0x' + 'ab'.repeat(19))).toBeNull();
        expect(evmToMappedAccountHex('not-an-address')).toBeNull();
    });
});
