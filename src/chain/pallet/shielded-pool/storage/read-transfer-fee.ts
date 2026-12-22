import { assertU32 } from '../../../../protocol/bound/fields/ints';
import type { SubstrateClient } from '../../../substrate/client';
import { TRANSFER_SHAPES } from '../constants/transfer-shapes';
import { assertMemoLen, feeQuoteFromNode } from './fees';
import { shieldedPoolReads } from './shielded-pool-reads';

const MAX_OUTPUTS = Math.max(...TRANSFER_SHAPES);

/**
 * The least fee a transfer of `asset` must carry now, its outputs' memos `memoLens` bytes
 * long (one per note of its shape), or null for one the pool would refuse. The chain's fee
 * multiplier can move before it is included: add a margin, which tips the author.
 */
export async function readTransferFee(
    substrate: SubstrateClient,
    asset: number,
    memoLens: readonly number[]
): Promise<bigint | null> {
    assertU32(asset, 'readTransferFee.asset');
    if (!Array.isArray(memoLens) || memoLens.length > MAX_OUTPUTS) {
        throw new Error(`readTransferFee.memoLens: expected at most ${MAX_OUTPUTS} memo lengths`);
    }
    memoLens.forEach((len) => assertMemoLen(len, 'readTransferFee.memoLens'));
    return feeQuoteFromNode(
        await shieldedPoolReads(substrate).apis.ShieldedPoolRuntimeApi.transfer_fee(
            asset,
            [...memoLens],
            { at: 'best' }
        ),
        'readTransferFee'
    );
}
