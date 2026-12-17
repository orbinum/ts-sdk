import { decodePoolProfile } from './decode-pool-profile';
import type { PoolProfile } from './pool-profile';

/**
 * The profile in a pool's metadata, as decoded UTF-8, for display: `decodePoolProfile`'s,
 * or no name and no link for metadata the runtime's rule refuses (set before the rule).
 */
export function parsePoolMetadata(metadata: string): PoolProfile {
    return (
        decodePoolProfile(new TextEncoder().encode(metadata)) ?? {
            name: '',
            url: null,
        }
    );
}
