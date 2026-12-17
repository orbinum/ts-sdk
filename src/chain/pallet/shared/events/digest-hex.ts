import { isHexOfLength } from '../../../../foundation';
import { plain } from './plain';

/** A 48-byte digest (a commitment) as lowercase `0x` hex, or null. */
export function digestHex(value: unknown): string | null {
    const raw = plain(value);
    if (typeof raw !== 'string' || !raw.startsWith('0x')) return null;
    const hex = raw.toLowerCase();
    return isHexOfLength(hex, 48) ? hex : null;
}
