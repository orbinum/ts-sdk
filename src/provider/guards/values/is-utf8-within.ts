const ALLOWED_CONTROLS: ReadonlySet<number> = new Set([0x09, 0x0a, 0x0d]);

const isUnsafeUnit = (unit: number): boolean =>
    (unit < 0x20 && !ALLOWED_CONTROLS.has(unit)) ||
    unit === 0x7f ||
    (unit >= 0x202a && unit <= 0x202e) ||
    (unit >= 0x2066 && unit <= 0x2069);

const hasUnsafeUnit = (value: string): boolean => {
    for (let i = 0; i < value.length; i++) if (isUnsafeUnit(value.charCodeAt(i))) return true;
    return false;
};

/**
 * A non-empty, well-formed string whose UTF-8 encoding is at most `maxBytes`, with no
 * control character but tab and line breaks and no bidirectional override: a lone
 * surrogate encodes as U+FFFD, so two texts would sign the same bytes, and an override
 * can hide part of a text the user reads before signing. Each UTF-16 unit is at most 3
 * UTF-8 bytes, so that cheap bound settles most cases without encoding a string a page
 * may have made huge.
 */
export function isUtf8Within(value: unknown, maxBytes: number): value is string {
    if (typeof value !== 'string' || value.length === 0 || value.length > maxBytes) return false;
    if (!value.isWellFormed() || hasUnsafeUnit(value)) return false;
    return value.length * 3 <= maxBytes || new TextEncoder().encode(value).length <= maxBytes;
}
