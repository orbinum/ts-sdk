import type { SubstrateClient } from '../../../../substrate/client';
import type { StakingStorage } from './staking-storage';

/**
 * `substrate`'s untyped API, typed as the staking storage it reads.
 *
 * SAFETY: `substrate.unsafe` is polkadot-api's untyped API, which has no descriptors to
 * type it; the cast names the shape of the storage of `Staking` the runtime's metadata
 * declares, and an entry the runtime lacks throws when it is read.
 */
export const stakingReads = (substrate: SubstrateClient) =>
    substrate.unsafe as unknown as StakingStorage;
