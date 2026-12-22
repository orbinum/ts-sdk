import type { AssetRegisteredEvent, AssetUnverifiedEvent, AssetVerifiedEvent } from './assets';
import type {
    BoundaryFeePaidEvent,
    FeeCreditedEvent,
    FeeParametersSetEvent,
    FeesClaimedEvent,
    SpendPricePaidEvent,
} from './fees';
import type {
    BoundSpentEvent,
    CommitmentsInsertedEvent,
    NoteMintedEvent,
    NullifiersSpentEvent,
    ShieldedEvent,
    UnshieldedEvent,
} from './notes';
import type { LegacyPoolClosedEvent, PoolReopenedEvent } from './lifecycle';
import type { MerkleRootUpdatedEvent, TreeSealedEvent } from './tree';

/** The pallet's events as a discriminated union. */
export type ShieldedPoolEvent =
    | { type: 'Shielded'; data: ShieldedEvent }
    | { type: 'NullifiersSpent'; data: NullifiersSpentEvent }
    | { type: 'CommitmentsInserted'; data: CommitmentsInsertedEvent }
    | { type: 'Unshielded'; data: UnshieldedEvent }
    | { type: 'MerkleRootUpdated'; data: MerkleRootUpdatedEvent }
    | { type: 'TreeSealed'; data: TreeSealedEvent }
    | { type: 'AssetRegistered'; data: AssetRegisteredEvent }
    | { type: 'AssetVerified'; data: AssetVerifiedEvent }
    | { type: 'AssetUnverified'; data: AssetUnverifiedEvent }
    | { type: 'FeeCredited'; data: FeeCreditedEvent }
    | { type: 'FeesClaimed'; data: FeesClaimedEvent }
    | { type: 'SpendPricePaid'; data: SpendPricePaidEvent }
    | { type: 'BoundaryFeePaid'; data: BoundaryFeePaidEvent }
    | { type: 'FeeParametersSet'; data: FeeParametersSetEvent }
    | { type: 'BoundSpent'; data: BoundSpentEvent }
    | { type: 'NoteMinted'; data: NoteMintedEvent }
    | { type: 'LegacyPoolClosed'; data: LegacyPoolClosedEvent }
    | { type: 'PoolReopened'; data: PoolReopenedEvent };
