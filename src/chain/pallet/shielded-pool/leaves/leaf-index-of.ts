import { isValidLeafIndex } from '../../../../protocol';
import { plain } from '../../shared';

/**
 * A decoded leaf index as a number, or null when it is not a valid one. Text counts
 * only as plain decimal digits: `Number` would read `''` as 0, `'0x10'` as 16 and
 * `' 7 '` as 7, turning junk into a real position.
 */
export function leafIndexOf(value: unknown): number | null {
    const raw = plain(value);
    let n: unknown = raw;
    if (typeof raw === 'bigint') n = raw <= 0xffff_ffffn && raw >= 0n ? Number(raw) : null;
    else if (typeof raw === 'string') n = /^\d{1,10}$/.test(raw) ? Number(raw) : null;
    return typeof n === 'number' && isValidLeafIndex(n) ? n : null;
}
