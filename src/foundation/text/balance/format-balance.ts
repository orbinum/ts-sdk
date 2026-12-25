import { bigintFormatUnits, isBigIntLikeInteger, normalizeDecimalForDisplay } from '../decimal';
import type { FormatOptions } from './format-options';

/**
 * A raw on-chain amount, in the smallest unit, for people: thousands grouped with
 * commas, a dot for the decimal point, trailing zeros trimmed, and the symbol appended.
 *
 * Takes a bigint, a decimal or `0x` integer string, or an integer number: always the
 * smallest unit, never an already-decimal amount, so how an input is spelled never
 * changes its scale. Numbers use their represented integer value; pass a bigint or
 * integer string to avoid rounding before this call beyond the safe integer range.
 * Anything else (a fraction, grouped digits, scientific notation in a string, a leading `+`, more
 * than `MAX_RAW_LENGTH` characters), `null`, and `decimals` or `precision` outside 0 to 255
 * render as zero: a balance nobody can
 * explain is worse than a visible zero.
 */
const MAX_RAW_LENGTH = 100;

export function formatBalance(
    raw: string | bigint | number | null | undefined,
    options: FormatOptions = {}
): string {
    const { decimals = 18, symbol = 'ORB', showSymbol = true, precision = 6 } = options;
    const zero = showSymbol ? `0 ${symbol}` : '0';
    if (raw === null || raw === undefined) return zero;
    if (!Number.isInteger(precision) || precision < 0 || precision > 255) return zero;
    if (typeof raw === 'number' && !Number.isInteger(raw)) return zero;
    const rawStr = typeof raw === 'number' ? BigInt(raw).toString() : String(raw).trim();
    if (!rawStr || rawStr.length > MAX_RAW_LENGTH || !isBigIntLikeInteger(rawStr)) return zero;
    try {
        const formatted = normalizeDecimalForDisplay(
            bigintFormatUnits(BigInt(rawStr), decimals),
            precision
        );
        if (!formatted || formatted === '0' || formatted === '-0') return zero;
        return showSymbol ? `${formatted} ${symbol}` : formatted;
    } catch {
        return zero;
    }
}
