import { assertU128, assertU32 } from '../../../../protocol/bound/fields/ints';
import type { FeeParameters } from '../types/fee-parameters';

const PARTS = 1_000_000n;

/**
 * What `amount` of the native asset crossing the pool's boundary pays, as the runtime
 * counts it: `boundaryFee` parts per million of it, rounded up, at most `boundaryFeeCap`,
 * split like any fee: 80 % to the treasury, 20 % to the era's reward pool. Another asset
 * pays none. A shield pays it on top of its amount; an unshield's recipient, a private
 * call and a validator collecting its fees from the pool receive the amount less it.
 */
export function boundaryFeeOf(params: FeeParameters, amount: bigint, assetId = 0): bigint {
    assertU128(amount, 'boundaryFeeOf.amount');
    assertU32(assetId, 'boundaryFeeOf.assetId');
    assertU128(params.boundaryFeeCap, 'boundaryFeeOf.boundaryFeeCap');
    if (
        !Number.isInteger(params.boundaryFee) ||
        params.boundaryFee < 0 ||
        params.boundaryFee > 1_000_000
    ) {
        throw new Error('boundaryFeeOf.boundaryFee: expected parts per million, at most 1 000 000');
    }
    if (assetId !== 0 || params.boundaryFee === 0) return 0n;
    const fee = (amount * BigInt(params.boundaryFee) + PARTS - 1n) / PARTS;
    return fee < params.boundaryFeeCap ? fee : params.boundaryFeeCap;
}
