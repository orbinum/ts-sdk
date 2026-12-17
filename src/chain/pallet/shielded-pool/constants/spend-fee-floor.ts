import { DIGEST_BYTES } from '../../../../foundation';
import { MIN_SPEND_FEE } from './min-spend-fee';
import { SPEND_FEE_BYTES } from './spend-fee-bytes';

/**
 * The smallest fee a spend pays, as the runtime counts it: `minSpendFee` for each
 * `feeBytes` (rounded up, at least one) of the permanent state the spend writes. That is
 * 48 bytes for each nullifier (`nullifiers`: a transfer spends one per input of its shape,
 * dummies included), and 48 plus the memo's bytes for each note it inserts (`memos`, one per new commitment: a
 * transfer's outputs, an unshield's change if it has one). In units of the spent asset when
 * `minSpendFee` is that asset's floor.
 */
export function spendFeeFloor(
    spend: { nullifiers: number; memos: readonly Uint8Array[] },
    minSpendFee: bigint = MIN_SPEND_FEE,
    feeBytes: number = SPEND_FEE_BYTES
): bigint {
    if (!Number.isInteger(spend.nullifiers) || spend.nullifiers < 0) {
        throw new Error('spendFeeFloor.nullifiers: expected a count');
    }
    if (!Number.isInteger(feeBytes) || feeBytes <= 0) {
        throw new Error('spendFeeFloor.feeBytes: expected a positive integer');
    }
    const stored =
        spend.nullifiers * DIGEST_BYTES +
        spend.memos.reduce((sum, memo) => sum + DIGEST_BYTES + memo.length, 0);
    const units = Math.max(1, Math.ceil(stored / feeBytes));
    return minSpendFee * BigInt(units);
}
