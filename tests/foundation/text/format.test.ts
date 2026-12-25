import { describe, it, expect } from 'vitest';
import { formatBalance, formatORB, parseAmount, formatAmountPlain } from '../../../src/foundation';

/** Tests for `formatBalance`; also formatORB, parseAmount and formatAmountPlain. */
describe('formatBalance — null / zero inputs', () => {
    it('returns "0 ORB" for null', () => {
        expect(formatBalance(null)).toBe('0 ORB');
    });

    it('returns "0 ORB" for undefined', () => {
        expect(formatBalance(undefined)).toBe('0 ORB');
    });

    it('returns "0 ORB" for string "0"', () => {
        expect(formatBalance('0')).toBe('0 ORB');
    });

    it('returns "0 ORB" for bigint 0n', () => {
        expect(formatBalance(0n)).toBe('0 ORB');
    });

    it('returns "0 ORB" for string "0x0"', () => {
        expect(formatBalance('0x0')).toBe('0 ORB');
    });

    it('returns "0" when showSymbol is false and value is zero', () => {
        expect(formatBalance(null, { showSymbol: false })).toBe('0');
    });
});

describe('formatBalance — integer amounts (string)', () => {
    it('formats 1 ORB (10^18 planck) as "1 ORB"', () => {
        expect(formatBalance('1000000000000000000')).toBe('1 ORB');
    });

    it('formats 10 ORB as "10 ORB"', () => {
        expect(formatBalance('10000000000000000000')).toBe('10 ORB');
    });

    it('formats 1000 ORB with thousands separator', () => {
        expect(formatBalance('1000000000000000000000')).toBe('1,000 ORB');
    });

    it('uses comma grouping and a dot decimal whatever the runtime locale', () => {
        expect(formatBalance('999999491999165000000000000')).toBe('999,999,491.999165 ORB');
        expect(formatBalance('-1234567500000000000000000')).toBe('-1,234,567.5 ORB');
    });

    it('formats 0.5 ORB as "0.5 ORB"', () => {
        expect(formatBalance('500000000000000000')).toBe('0.5 ORB');
    });

    it('formats 0.000001 ORB (6 decimals precision)', () => {
        expect(formatBalance('1000000000000')).toBe('0.000001 ORB');
    });

    it('trims trailing zeros (e.g. 1.5 not 1.500000)', () => {
        const result = formatBalance('1500000000000000000');
        expect(result).toBe('1.5 ORB');
    });
});

describe('formatBalance — bigint input', () => {
    it('accepts bigint for 1 ORB', () => {
        expect(formatBalance(1_000_000_000_000_000_000n)).toBe('1 ORB');
    });

    it('accepts bigint for 0.5 ORB', () => {
        expect(formatBalance(500_000_000_000_000_000n)).toBe('0.5 ORB');
    });

    it('accepts bigint 0n as zero', () => {
        expect(formatBalance(0n)).toBe('0 ORB');
    });
});

describe('formatBalance — number input', () => {
    it('keeps integer numbers when JavaScript prints them in exponential notation', () => {
        expect(formatBalance(1e21)).toBe('1,000 ORB');
        expect(formatBalance(-1e21)).toBe('-1,000 ORB');
        expect(formatBalance('1e21')).toBe('0 ORB');
        expect(formatBalance(Number.MAX_VALUE)).toBe('0 ORB');
    });

    it('accepts number 0 as zero', () => {
        expect(formatBalance(0)).toBe('0 ORB');
    });

    it('accepts number 1e18 (1 ORB)', () => {
        expect(formatBalance(1e18)).toBe('1 ORB');
    });
});

describe('formatBalance — hex string input', () => {
    it('parses 0x0de0b6b3a7640000 as 1 ORB', () => {
        expect(formatBalance('0x0de0b6b3a7640000')).toBe('1 ORB');
    });

    it('accepts uppercase 0X-prefixed hex', () => {
        expect(formatBalance('0X0DE0B6B3A7640000')).toBe('1 ORB');
    });

    it('parses 0x6f05b59d3b20000 as 0.5 ORB', () => {
        expect(formatBalance('0x6f05b59d3b20000')).toBe('0.5 ORB');
    });
});

describe('formatBalance — the smallest unit only', () => {
    it('renders an already-decimal string as zero, so spelling never changes the scale', () => {
        expect(formatBalance('1.5')).toBe('0 ORB');
        expect(formatBalance('1000.0')).toBe('0 ORB');
        expect(formatBalance('0.000001')).toBe('0 ORB');
        expect(formatBalance(1.5)).toBe('0 ORB');
        expect(formatBalance('1000', { decimals: 0 })).toBe('1,000 ORB');
    });

    it('renders more than 100 characters as zero instead of grouping them', () => {
        expect(formatBalance('1'.repeat(101))).toBe('0 ORB');
        expect(formatBalance('1'.repeat(78), { decimals: 0, showSymbol: false })).toBe(
            BigInt('1'.repeat(78)).toLocaleString('en-US')
        );
    });
});

describe('formatBalance — options: custom decimals', () => {
    it('formats with 6 decimals (USDT-like)', () => {
        expect(formatBalance('1000000', { decimals: 6, symbol: 'USDT' })).toBe('1 USDT');
    });

    it('formats with 0 decimals', () => {
        expect(formatBalance('42', { decimals: 0, symbol: 'UNITS' })).toBe('42 UNITS');
    });
});

describe('formatBalance — options: showSymbol', () => {
    it('omits symbol when showSymbol is false', () => {
        expect(formatBalance('1000000000000000000', { showSymbol: false })).toBe('1');
    });

    it('includes symbol by default', () => {
        expect(formatBalance('1000000000000000000')).toContain('ORB');
    });
});

describe('formatBalance — options: custom symbol', () => {
    it('uses custom symbol', () => {
        expect(formatBalance('1000000000000000000', { symbol: 'ETH' })).toBe('1 ETH');
    });
});

describe('formatBalance — options: precision', () => {
    it('limits to 2 decimal places', () => {
        expect(formatBalance('1234567890000000000', { precision: 2 })).toBe('1.23 ORB');
    });

    it('`precision` es un TOPE: no rellena con ceros', () => {
        expect(formatBalance(500000000000000000n, { precision: 2 })).toBe('0.5 ORB');
    });

    it('limits to 0 decimal places (integer only)', () => {
        expect(formatBalance('1500000000000000000', { precision: 0 })).toBe('1 ORB');
    });

    it('precision=18 shows full value without truncation', () => {
        const result = formatBalance('1230000000000000000', { precision: 18 });
        expect(result).toBe('1.23 ORB');
    });

    it('sub-precision amounts round down to 0', () => {
        expect(formatBalance('100000000000', { precision: 6 })).toBe('0 ORB');
    });
});

describe('formatBalance — negative values', () => {
    it('formats negative bigint', () => {
        expect(formatBalance(-1_000_000_000_000_000_000n)).toBe('-1 ORB');
    });

    it('formats a negative raw string', () => {
        expect(formatBalance('-1500000000000000000')).toBe('-1.5 ORB');
    });
});

describe('formatBalance — invalid / unparseable input', () => {
    it('returns zero for empty string', () => {
        expect(formatBalance('')).toBe('0 ORB');
    });

    it('returns zero for non-numeric string', () => {
        expect(formatBalance('not-a-number')).toBe('0 ORB');
    });

    it('returns zero for grouped strings with commas', () => {
        expect(formatBalance('1,000')).toBe('0 ORB');
    });

    it('returns zero for scientific notation', () => {
        expect(formatBalance('1e18')).toBe('0 ORB');
    });

    it('returns zero for explicit plus sign', () => {
        expect(formatBalance('+1')).toBe('0 ORB');
    });

    it('returns zero for underscored numeric strings', () => {
        expect(formatBalance('1_000')).toBe('0 ORB');
    });

    it('returns zero for malformed hex', () => {
        expect(formatBalance('0xZZ')).toBe('0 ORB');
    });
});

describe('formatORB', () => {
    it('formats 1 ORB', () => {
        expect(formatORB('1000000000000000000')).toBe('1 ORB');
    });

    it('formats 0.5 ORB from bigint', () => {
        expect(formatORB(500_000_000_000_000_000n)).toBe('0.5 ORB');
    });

    it('formats null as "0 ORB"', () => {
        expect(formatORB(null)).toBe('0 ORB');
    });

    it('respects custom precision argument', () => {
        expect(formatORB('1234567890000000000', 2)).toBe('1.23 ORB');
    });

    it('always uses ORB symbol (ignores any external symbol config)', () => {
        expect(formatORB('1000000000000000000')).toContain('ORB');
    });

    it('defaults to 6 decimal precision', () => {
        expect(formatORB('1123456789000000000')).toBe('1.123456 ORB');
    });
});

describe('parseAmount', () => {
    it('converts whole and fractional amounts', () => {
        expect(parseAmount('1', 18)).toBe(10n ** 18n);
        expect(parseAmount('0.5', 18)).toBe(5n * 10n ** 17n);
        expect(parseAmount('1.5', 18)).toBe(15n * 10n ** 17n);
    });

    it('keeps full precision beyond what a float can hold', () => {
        expect(parseAmount('12345.678901234567891', 18)).toBe(12345678901234567891000n);
    });

    it('truncates excess fractional digits rather than rounding', () => {
        expect(parseAmount('1.999', 2)).toBe(199n);
        expect(parseAmount('0.00000000000000000099', 18)).toBeNull();
    });

    it.each([
        ['', 'empty'],
        ['   ', 'blank'],
        ['.', 'a bare dot'],
        ['0', 'zero'],
        ['0.0', 'zero with a fraction'],
        ['abc', 'letters'],
        ['1e18', 'scientific notation'],
        ['-1', 'a negative'],
        ['1,5', 'a grouped value'],
    ])('rejects %s (%s)', (input) => {
        expect(parseAmount(input, 18)).toBeNull();
    });

    it('tolerates surrounding whitespace', () => {
        expect(parseAmount('  1.5  ', 18)).toBe(15n * 10n ** 17n);
    });

    it('accepts a leading or trailing dot with digits on one side', () => {
        expect(parseAmount('.5', 18)).toBe(5n * 10n ** 17n);
        expect(parseAmount('5.', 18)).toBe(5n * 10n ** 18n);
    });

    it('refuses overlong input, a bad decimals count and an amount past u128', () => {
        expect(parseAmount('1'.repeat(101), 0)).toBeNull();
        expect(parseAmount('1.' + '0'.repeat(98), 18)).toBe(10n ** 18n);
        expect(parseAmount('1', -1)).toBeNull();
        expect(parseAmount('1', 1.5)).toBeNull();
        expect(parseAmount('1', 39)).toBeNull();
        expect(parseAmount(((1n << 128n) - 1n).toString(), 0)).toBe((1n << 128n) - 1n);
        expect(parseAmount((1n << 128n).toString(), 0)).toBeNull();
    });

    it('answers a pathological near-number in linear time', () => {
        const started = performance.now();
        expect(parseAmount('1'.repeat(99) + 'x', 18)).toBeNull();
        expect(performance.now() - started).toBeLessThan(50);
    });
});

describe('formatAmountPlain', () => {
    it('does not group thousands — the value must round-trip', () => {
        expect(formatAmountPlain(1199n * 10n ** 18n, 18)).toBe('1199');
    });

    it('trims trailing zeros in the fraction', () => {
        expect(formatAmountPlain(15n * 10n ** 17n, 18)).toBe('1.5');
        expect(formatAmountPlain(10n ** 18n, 18)).toBe('1');
    });

    it('round-trips through parseAmount', () => {
        for (const planck of [1n, 10n ** 18n, 12345678901234567891000n, 999n * 10n ** 15n]) {
            expect(parseAmount(formatAmountPlain(planck, 18), 18)).toBe(planck);
        }
    });

    it('keeps one leading minus on a negative amount', () => {
        expect(formatAmountPlain(-15n * 10n ** 17n, 18)).toBe('-1.5');
        expect(formatAmountPlain(-1n, 2)).toBe('-0.01');
        expect(formatAmountPlain(-5n, 0)).toBe('-5');
    });
});

describe('grouping long integers', () => {
    it('groups by slicing, in linear time, and leaves non-digits as given', () => {
        expect(formatBalance(1234567n * 10n ** 18n)).toBe('1,234,567 ORB');
        expect(formatBalance('123', { decimals: 0 })).toBe('123 ORB');
        const long = 10n ** 99n;
        const out = formatBalance(long, { decimals: 0, showSymbol: false });
        expect(out.startsWith('1,000,000')).toBe(true);
        expect(out.replaceAll(',', '')).toBe(long.toString());
        expect(formatBalance(10n ** 5001n)).toBe('0 ORB');
    });
});
