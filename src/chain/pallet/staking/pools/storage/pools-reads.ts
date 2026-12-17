import type { SubstrateClient } from '../../../../substrate/client';
import type { PoolsStorage } from './pools-storage';

/** `substrate`'s untyped API, typed as the pool storage it reads. */
export const poolsReads = (substrate: SubstrateClient) =>
    substrate.unsafe as unknown as PoolsStorage;
