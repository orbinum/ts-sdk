import { describe, it, expect } from 'vitest';
import {
    toHex,
    fromHex,
    isHexOfLength,
    ensureHexPrefix,
    hexToNumber,
    hexToBigint,
} from '../../../src/foundation';
import * as publicIndex from '../../../src/index';

/**
 * Tests for toHex, fromHex, ensureHexPrefix, hexToNumber, hexToBigint, public index
 * re-exports and isHexOfLength.
 */
describe('toHex', () => {
    it('encodes empty array to "0x"', () => {
        expect(toHex(new Uint8Array())).toBe('0x');
    });

    it('encodes bytes to lowercase hex with 0x prefix', () => {
        expect(toHex(new Uint8Array([0, 1, 255]))).toBe('0x0001ff');
    });

    it('pads single-nibble bytes', () => {
        expect(toHex(new Uint8Array([10, 15]))).toBe('0x0a0f');
    });

    it('roundtrips with fromHex', () => {
        const original = new Uint8Array([0xde, 0xad, 0xbe, 0xef]);
        expect(fromHex(toHex(original))).toEqual(original);
    });
});

describe('fromHex', () => {
    it('decodes 0x-prefixed string', () => {
        expect(fromHex('0x0001ff')).toEqual(new Uint8Array([0, 1, 255]));
    });

    it('decodes unprefixed string', () => {
        expect(fromHex('0001ff')).toEqual(new Uint8Array([0, 1, 255]));
    });

    it('decodes empty string to empty array', () => {
        expect(fromHex('')).toEqual(new Uint8Array());
    });

    it('decodes "0x" to empty array', () => {
        expect(fromHex('0x')).toEqual(new Uint8Array());
    });

    it('throws on odd-length hex string', () => {
        expect(() => fromHex('0x0')).toThrow(/odd length/);
        expect(() => fromHex('0xabc')).not.toThrow(/abc/);
    });

    it('throws on invalid hex character', () => {
        expect(() => fromHex('0xzz')).toThrow();
    });

    it('rejects near-hex that parseInt would silently truncate', () => {
        expect(() => fromHex('0x1z')).toThrow(/non-hex/);
        expect(() => fromHex('0x-1')).toThrow(/non-hex/);
        expect(() => fromHex('0x 1')).toThrow(/non-hex/);
        expect(() => fromHex('0xg0')).toThrow(/non-hex/);
    });

    it('decodes full byte range 0x00–0xff', () => {
        const bytes = new Uint8Array(256);
        for (let i = 0; i < 256; i++) bytes[i] = i;
        expect(fromHex(toHex(bytes))).toEqual(bytes);
    });
});

describe('ensureHexPrefix', () => {
    it('adds 0x when missing', () => {
        expect(ensureHexPrefix('aabb')).toBe('0xaabb');
    });

    it('keeps 0x when already present', () => {
        expect(ensureHexPrefix('0xaabb')).toBe('0xaabb');
    });

    it('handles empty string', () => {
        expect(ensureHexPrefix('')).toBe('0x');
    });

    it('does not double-prefix', () => {
        expect(ensureHexPrefix('0x0x')).toBe('0x0x');
    });
});

describe('hexToNumber', () => {
    it('converts 0x-prefixed hex to number', () => {
        expect(hexToNumber('0x1')).toBe(1);
        expect(hexToNumber('0xff')).toBe(255);
        expect(hexToNumber('0x100')).toBe(256);
    });

    it('refuses a quantity without 0x, which may as well be decimal', () => {
        expect(() => hexToNumber('ff')).toThrow(/Invalid hex quantity/);
        expect(() => hexToNumber('10')).toThrow(/Invalid hex quantity/);
        expect(() => hexToNumber('0x')).toThrow(/Invalid hex quantity/);
    });

    it('converts 0x0 to 0', () => {
        expect(hexToNumber('0x0')).toBe(0);
    });

    it('rechaza casi-hex en vez de truncarlo', () => {
        expect(() => hexToNumber('0x12zz')).toThrow(/Invalid hex quantity/);
        expect(hexToNumber('0XFF')).toBe(255);
        expect(() => hexToNumber('zz')).toThrow(/Invalid hex quantity/);
        expect(() => hexToNumber('')).toThrow(/Invalid hex quantity/);
        expect(() => hexToNumber('0x')).toThrow(/Invalid hex quantity/);
    });

    it('rechaza una cantidad que no cabe en un entero seguro', () => {
        expect(() => hexToNumber('0x' + 'f'.repeat(16))).toThrow(/safe integer/);
        expect(hexToNumber('0x1fffffffffffff')).toBe(2 ** 53 - 1);
    });

    it('handles typical JSON-RPC block number', () => {
        expect(hexToNumber('0x4b7')).toBe(1207);
    });

    it('handles large block numbers', () => {
        expect(hexToNumber('0xf4240')).toBe(1000000);
    });
});

describe('hexToBigint', () => {
    it('refuses anything but 0x-prefixed hex', () => {
        for (const bad of ['100', '0b11', '0o7', '0x', '0x12zz', '']) {
            expect(() => hexToBigint(bad)).toThrow(/Invalid hex/);
        }
    });

    it('converts 0x-prefixed hex to bigint', () => {
        expect(hexToBigint('0x1')).toBe(1n);
        expect(hexToBigint('0xff')).toBe(255n);
    });

    it('converts 0x0 to 0n', () => {
        expect(hexToBigint('0x0')).toBe(0n);
    });

    it('handles typical wei balance', () => {
        expect(hexToBigint('0xde0b6b3a7640000')).toBe(1_000_000_000_000_000_000n);
    });

    it('handles very large values without precision loss', () => {
        const large =
            21888242871839275222246405745257275088548364400416034343698204186575808495617n;
        const asHex = '0x' + large.toString(16);
        expect(hexToBigint(asHex)).toBe(large);
    });
});

describe('public index re-exports', () => {
    it('exports hexToNumber', () => {
        expect(typeof publicIndex.hexToNumber).toBe('function');
        expect(publicIndex.hexToNumber('0x15')).toBe(21);
    });

    it('exports hexToBigint', () => {
        expect(typeof publicIndex.hexToBigint).toBe('function');
        expect(publicIndex.hexToBigint('0xde0b6b3a7640000')).toBe(1_000_000_000_000_000_000n);
    });
});

describe('isHexOfLength', () => {
    it('accepts a 0x-prefixed hex string of the exact byte length', () => {
        expect(isHexOfLength('0x' + 'ab'.repeat(32), 32)).toBe(true);
        expect(isHexOfLength('0x' + 'AB'.repeat(32), 32)).toBe(true);
        expect(isHexOfLength('0x', 0)).toBe(true);
    });

    it('rejects the wrong length, off by a single nibble', () => {
        expect(isHexOfLength('0x' + 'ab'.repeat(31), 32)).toBe(false);
        expect(isHexOfLength('0x' + 'ab'.repeat(33), 32)).toBe(false);
        expect(isHexOfLength('0x' + 'ab'.repeat(32) + 'c', 32)).toBe(false);
    });

    it('matches nothing for a byte length that is not a whole number', () => {
        expect(isHexOfLength('0xa{NaN}', NaN)).toBe(false);
        expect(isHexOfLength('0xab', 0.5)).toBe(false);
        expect(isHexOfLength('0x', -1)).toBe(false);
    });

    it('requires the 0x prefix', () => {
        expect(isHexOfLength('ab'.repeat(32), 32)).toBe(false);
        expect(isHexOfLength('0X' + 'ab'.repeat(32), 32)).toBe(false);
    });

    it('rejects non-hex characters that parseInt would silently accept', () => {
        expect(isHexOfLength('0x' + 'zz'.repeat(32), 32)).toBe(false);
        expect(isHexOfLength('0x' + 'ab'.repeat(31) + 'g0', 32)).toBe(false);
    });

    it('rejects anything that is not a string, without throwing', () => {
        for (const v of [null, undefined, 42, true, {}, [], new Uint8Array(32)]) {
            expect(() => isHexOfLength(v, 32)).not.toThrow();
            expect(isHexOfLength(v, 32)).toBe(false);
        }
    });

    it('rejects the injection shapes a rendered field would carry', () => {
        for (const v of [
            '<script>alert(1)</script>',
            'javascript:alert(1)',
            'https://evil.example',
            'x'.repeat(100_000),
            '',
        ]) {
            expect(isHexOfLength(v, 32)).toBe(false);
        }
    });

    it('anchors both ends — no prefix or suffix smuggling', () => {
        const valid = 'ab'.repeat(32);
        expect(isHexOfLength(`0x${valid}<script>`, 32)).toBe(false);
        expect(isHexOfLength(`prefix0x${valid}`, 32)).toBe(false);
        expect(isHexOfLength(`0x${valid}\n0x${valid}`, 32)).toBe(false);
    });
});
