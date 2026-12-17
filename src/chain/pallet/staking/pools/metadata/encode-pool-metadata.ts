import { ProtocolRefusal } from '../../../../refusal';
import { poolMetadataText } from './pool-metadata-text';
import type { PoolProfile } from './pool-profile';
import { poolProfileRefusal } from './rules';

/** The metadata bytes for `profile`; throws `setMetadata: <refusal>` when it cannot be written. */
export function encodePoolMetadata(profile: PoolProfile): Uint8Array {
    const refusal = poolProfileRefusal(profile);
    if (refusal) throw new ProtocolRefusal('setMetadata', refusal, `setMetadata: ${refusal}`);
    return new TextEncoder().encode(poolMetadataText(profile));
}
