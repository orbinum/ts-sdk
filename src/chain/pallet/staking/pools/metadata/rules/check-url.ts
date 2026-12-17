import type { PoolProfileRefusal } from '../pool-profile-refusal';
import { isPoolUrl } from './is-pool-url';

/** A link as typed, checked and written as the URL standard spells it, or why it is refused. */
export function checkUrl(input: string): { url: string } | { refusal: PoolProfileRefusal } {
    if (/\s/.test(input)) return { refusal: 'UrlInvalid' };
    let parsed: URL;
    try {
        parsed = new URL(input);
    } catch {
        return { refusal: 'UrlInvalid' };
    }
    if (parsed.protocol !== 'https:') return { refusal: 'UrlNotHttps' };
    if (parsed.username || parsed.password) return { refusal: 'UrlHasCredentials' };
    return isPoolUrl(parsed.href) ? { url: parsed.href } : { refusal: 'UrlInvalid' };
}
