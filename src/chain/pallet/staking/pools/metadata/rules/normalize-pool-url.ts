import { checkUrl } from './check-url';

/** `input` as the link a profile stores, or null when it is not an acceptable link. */
export function normalizePoolUrl(input: string): string | null {
    const checked = checkUrl(input.trim());
    return 'url' in checked ? checked.url : null;
}
