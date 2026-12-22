import { assertU128, assertU32 } from '../../../../protocol/bound/fields/ints';
import type { SubstrateClient } from '../../../substrate/client';
import { u128FromNode } from '../../shared/answers';
import { shieldedPoolReads } from './shielded-pool-reads';

/** What `amount` of `asset` crossing the pool's boundary pays now, split 80/20 between the treasury and the era's reward pool; refused when the node answers more than the amount itself. */
export async function readBoundaryFee(
    substrate: SubstrateClient,
    asset: number,
    amount: bigint
): Promise<bigint> {
    assertU32(asset, 'readBoundaryFee.asset');
    assertU128(amount, 'readBoundaryFee.amount');
    const fee = u128FromNode(
        await shieldedPoolReads(substrate).apis.ShieldedPoolRuntimeApi.boundary_fee(asset, amount, {
            at: 'best',
        }),
        'readBoundaryFee'
    );
    if (fee > amount) throw new Error('readBoundaryFee: the node answered more than the amount');
    return fee;
}
