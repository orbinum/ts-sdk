import { assertU32 } from '../../../../protocol/bound/fields/ints';
import type { SubstrateClient } from '../../../substrate/client';
import { assertMemoLen, feeQuoteFromNode } from './fees';
import { shieldedPoolReads } from './shielded-pool-reads';

/** The least fee an unshield of `asset` must carry now, with a change memo of `changeMemoLen` bytes (none for a total one), or null for one the pool would refuse. */
export async function readUnshieldFee(
    substrate: SubstrateClient,
    asset: number,
    changeMemoLen?: number
): Promise<bigint | null> {
    assertU32(asset, 'readUnshieldFee.asset');
    if (changeMemoLen !== undefined) assertMemoLen(changeMemoLen, 'readUnshieldFee.changeMemoLen');
    return feeQuoteFromNode(
        await shieldedPoolReads(substrate).apis.ShieldedPoolRuntimeApi.unshield_fee(
            asset,
            changeMemoLen,
            { at: 'best' }
        ),
        'readUnshieldFee'
    );
}
