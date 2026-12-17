import type { SubstrateClient } from '../../../../substrate/client';
import type { PrivateStakingStorage } from './private-staking-storage';

/** `substrate`'s untyped API, typed as the private staking storage it reads. */
export const privateStakingReads = (substrate: SubstrateClient) =>
    substrate.unsafe as unknown as PrivateStakingStorage;
