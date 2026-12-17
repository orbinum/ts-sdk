import type { PoolProfile } from './pool-profile';
import { isPoolName, isPoolUrl } from './rules';

/**
 * The profile in metadata bytes exactly as the runtime reads them, or null for metadata
 * it refuses. Empty metadata is an empty name. A BOM is kept, as the runtime's
 * `from_utf8` keeps it, and the name rule refuses it.
 */
export function decodePoolProfile(metadata: Uint8Array): PoolProfile | null {
    let text: string;
    try {
        text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(metadata);
    } catch {
        return null;
    }
    if (text === '') return { name: '', url: null };
    const newline = text.indexOf('\n');
    const name = newline === -1 ? text : text.slice(0, newline);
    const url = newline === -1 ? null : text.slice(newline + 1);
    return isPoolName(name) && (url === null || isPoolUrl(url)) ? { name, url } : null;
}
