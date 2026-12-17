import type { PoolProfile } from './pool-profile';
import { normalizePoolUrl } from './rules';

/** The text a profile is stored as: `name`, or `name\nurl`. */
export function poolMetadataText(profile: PoolProfile): string {
    const name = profile.name.trim();
    const url = profile.url?.trim() ? normalizePoolUrl(profile.url) : null;
    return url ? `${name}\n${url}` : name;
}
