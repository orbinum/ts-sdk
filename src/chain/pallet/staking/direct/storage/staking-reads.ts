import type { SubstrateClient } from '../../../../substrate/client';
import type { StakingStorage } from './staking-storage';

/** `substrate`'s untyped API, typed as the staking storage it reads. */
export const stakingReads = (substrate: SubstrateClient) =>
    substrate.unsafe as unknown as StakingStorage;
