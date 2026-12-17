import { encodePoolMetadata } from '../../../metadata';
import type { PoolProfile } from '../../../metadata';
import { poolIdArg } from '../shared';

/** `set_metadata`'s arguments: the pool and its profile as metadata bytes (`metadata`). */
export function setMetadataCallArgs(id: number, profile: PoolProfile) {
    return {
        pool_id: poolIdArg(id, 'setMetadata'),
        metadata: encodePoolMetadata(profile),
    };
}
