import { describe, it, expect } from 'vitest';
import { bigintTo32Be } from '../../../src/foundation';

/** Tests for bigintTo32Be, the ABI's 32-byte big-endian word. */

describe('bigintTo32Be', () => {
    it('encodes 0n as 32 zero bytes', () => {
        expect(bigintTo32Be(0n)).toEqual(new Uint8Array(32));
    });

    it('encodes 1n as [..., 0, 1] (last byte)', () => {
        const result = bigintTo32Be(1n);
        expect(result[31]).toBe(1);
        expect(result.slice(0, 31)).toEqual(new Uint8Array(31));
    });

    it('encodes 256n as [..., 0, 1, 0] (byte 30 = 1, byte 31 = 0)', () => {
        const result = bigintTo32Be(256n);
        expect(result[31]).toBe(0);
        expect(result[30]).toBe(1);
        expect(result.slice(0, 30)).toEqual(new Uint8Array(30));
    });

    it('encodes 0xffn as [..., 0, 0xff]', () => {
        const result = bigintTo32Be(0xffn);
        expect(result[31]).toBe(0xff);
        expect(result.slice(0, 31)).toEqual(new Uint8Array(31));
    });

    it('always returns exactly 32 bytes', () => {
        expect(bigintTo32Be(0n)).toHaveLength(32);
        expect(bigintTo32Be(1n)).toHaveLength(32);
        expect(bigintTo32Be(2n ** 255n)).toHaveLength(32);
    });

    it('produces correct ABI uint256 encoding for known values', () => {
        const result = bigintTo32Be(1n);
        expect(result[31]).toBe(1);
        expect(result.slice(0, 31).every((b) => b === 0)).toBe(true);
    });
});
