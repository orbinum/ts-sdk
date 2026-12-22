import type { SubstrateClient } from '../../../../substrate/client';
import type { PrivateStakingStorage } from './private-staking-storage';

/**
 * `substrate`'s untyped API, typed as the private staking storage it reads.
 *
 * SAFETY: `substrate.unsafe` is polkadot-api's untyped API, which has no descriptors to
 * type it; the cast names the shape of the storage of private staking the runtime's
 * metadata declares, and an entry the runtime lacks throws when it is read.
 */
export const privateStakingReads = (substrate: SubstrateClient) =>
    substrate.unsafe as unknown as PrivateStakingStorage;
