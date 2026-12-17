import { formatIntegerGrouped } from './format-integer-grouped';

/**
 * A decimal string ready to show: integer part grouped, fraction cut to
 * `maxFractionDigits` and its trailing zeros trimmed. Null when it is not a decimal.
 */
export function normalizeDecimalForDisplay(raw: string, maxFractionDigits: number): string | null {
    let value = raw.trim();
    if (!value) return null;
    let sign = '';
    if (value.startsWith('-')) {
        sign = '-';
        value = value.slice(1);
    }
    if (!/^\d*(\.\d*)?$/.test(value)) return null;
    let [integerPart = '0', fractionPart = ''] = value.split('.');
    integerPart = integerPart.replace(/^0+(?=\d)/, '') || '0';
    fractionPart = fractionPart.slice(0, Math.max(0, maxFractionDigits)).replace(/0+$/, '');
    const formattedInt = formatIntegerGrouped(integerPart);
    return fractionPart ? `${sign}${formattedInt}.${fractionPart}` : `${sign}${formattedInt}`;
}
