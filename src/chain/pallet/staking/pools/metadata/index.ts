/**
 * A pool's public profile, kept in its on-chain metadata (`set_metadata`): a name and
 * at most one link, as UTF-8 `name` or `name\nurl`. The chain stores the bytes as they
 * are (`MaxMetadataLen`, 256); this is the convention clients share to write and read
 * them. The link is set by the pool's root or bouncer, not by Orbinum: only `https`
 * links are written or read back, without credentials, so a client never renders a
 * script, data or plain-http link from it.
 */
export { decodePoolProfile } from './decode-pool-profile';
export { encodePoolMetadata } from './encode-pool-metadata';
export { POOL_METADATA_MAX_BYTES, POOL_NAME_MAX_BYTES, utf8Length } from './limits';
export { parsePoolMetadata } from './parse-pool-metadata';
export type { PoolProfile } from './pool-profile';
export type { PoolProfileRefusal } from './pool-profile-refusal';
export {
    isPoolName,
    isPoolUrl,
    isPunycodeUrl,
    normalizePoolUrl,
    poolProfileRefusal,
} from './rules';
