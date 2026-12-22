import type { SubstrateClient } from '../../../substrate/client';
import type { ShieldedPoolStorage } from './shielded-pool-storage';

/**
 * `substrate`'s untyped API, typed as the shielded-pool storage it reads.
 *
 * SAFETY: `substrate.unsafe` is polkadot-api's untyped API, which has no descriptors to
 * type it; the cast names the shape of the storage of `ShieldedPool` the runtime's metadata
 * declares, and an entry the runtime lacks throws when it is read.
 */
export const shieldedPoolReads = (substrate: SubstrateClient) =>
    substrate.unsafe as unknown as ShieldedPoolStorage;
