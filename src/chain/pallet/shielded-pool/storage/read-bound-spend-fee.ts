import { assertU32 } from '../../../../protocol/bound/fields/ints';
import type { SubstrateClient } from '../../../substrate/client';
import { assertMemoLen, feeQuoteFromNode } from './fees';
import { shieldedPoolReads } from './shielded-pool-reads';

/** The least fee a bound spend of `action` (SCALE-encoded, `encodeBoundAction`) must carry now, its price plus the gas a private call routes, or null for one the pool would refuse. */
export async function readBoundSpendFee(
    substrate: SubstrateClient,
    asset: number,
    action: Uint8Array,
    changeMemoLen?: number
): Promise<bigint | null> {
    assertU32(asset, 'readBoundSpendFee.asset');
    if (!(action instanceof Uint8Array) || action.length === 0) {
        throw new Error('readBoundSpendFee.action: expected the encoded action bytes');
    }
    if (changeMemoLen !== undefined)
        assertMemoLen(changeMemoLen, 'readBoundSpendFee.changeMemoLen');
    return feeQuoteFromNode(
        await shieldedPoolReads(substrate).apis.ShieldedPoolRuntimeApi.bound_spend_fee(
            asset,
            changeMemoLen,
            action,
            { at: 'best' }
        ),
        'readBoundSpendFee'
    );
}
