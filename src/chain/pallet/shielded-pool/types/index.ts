/**
 * The shielded pool's call parameters and events. Amounts are planck, hex strings
 * `0x`-prefixed; digests are 48 bytes, twelve little-endian KoalaBear words, and the chain
 * refuses any that is not canonical.
 */
export type {
    AssetRegisteredEvent,
    AssetUnverifiedEvent,
    AssetVerifiedEvent,
    BoundSpentEvent,
    CommitmentsInsertedEvent,
    FeeCreditedEvent,
    FeesClaimedEvent,
    LegacyPoolClosedEvent,
    MerkleRootUpdatedEvent,
    NoteMintedEvent,
    NullifiersSpentEvent,
    PoolReopenedEvent,
    ShieldedEvent,
    ShieldedPoolEvent,
    TreeSealedEvent,
    UnshieldedEvent,
} from './events';
export type { ClaimFeesParams, ShieldParams } from './params';
