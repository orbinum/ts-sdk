import type { SubstrateClient } from '../../../../substrate/client';
import { privateExitRefusal } from '../redeem';
import { readPrivateExitState } from '../storage';
import type { PrivateExitRefusal } from '../types';

/**
 * What the chain would refuse an exit of `shares` from pool `poolId` with, paying `fee`
 * shares and asking at least `minValue` planck, or null: `privateExitRefusal` over the
 * state read now, checked before proving.
 */
export async function privateExitRefusalOf(
    substrate: SubstrateClient,
    poolId: number,
    shares: bigint,
    fee: bigint,
    minValue: bigint
): Promise<PrivateExitRefusal | null> {
    const state = await readPrivateExitState(substrate, poolId);
    return state ? privateExitRefusal(state, shares, fee, minValue) : 'NoSuchPool';
}
