import { plain } from './plain';

/** An integer field as a bigint (from a bigint, a number, or hex or decimal text), or null. */
export function integerOf(value: unknown): bigint | null {
    const raw = plain(value);
    if (typeof raw === 'bigint') return raw;
    if (typeof raw === 'number' && !Number.isSafeInteger(raw)) return null;
    if (typeof raw !== 'number' && typeof raw !== 'string') return null;
    try {
        return BigInt(raw);
    } catch {
        return null;
    }
}
