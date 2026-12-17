import type { SubstrateClient } from '../../../substrate/client';
import type { ShieldedPoolStorage } from './shielded-pool-storage';

/** `substrate`'s untyped API, typed as the shielded-pool storage it reads. */
export const shieldedPoolReads = (substrate: SubstrateClient) =>
    substrate.unsafe as unknown as ShieldedPoolStorage;
