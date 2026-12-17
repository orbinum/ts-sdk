import { POOL_METADATA_MAX_BYTES, POOL_NAME_MAX_BYTES, utf8Length } from '../limits';
import { poolMetadataText } from '../pool-metadata-text';
import type { PoolProfile } from '../pool-profile';
import type { PoolProfileRefusal } from '../pool-profile-refusal';
import { checkUrl } from './check-url';
import { isPoolName } from './is-pool-name';

/** Why `profile` cannot be written, or null. An empty profile clears the metadata. */
export function poolProfileRefusal(profile: PoolProfile): PoolProfileRefusal | null {
    const name = profile.name.trim();
    const url = profile.url?.trim() ?? '';
    if (name.length > POOL_NAME_MAX_BYTES) return 'NameTooLong';
    if (name && !isPoolName(name)) return 'NameInvalid';
    if (url) {
        if (!name) return 'NameRequired';
        const checked = checkUrl(url);
        if ('refusal' in checked) return checked.refusal;
    }
    return utf8Length(poolMetadataText(profile)) > POOL_METADATA_MAX_BYTES ? 'TooLong' : null;
}
