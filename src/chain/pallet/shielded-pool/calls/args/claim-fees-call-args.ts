import type { ClaimFeesParams } from '../../types';
import { assertClaimFeesParams } from '../validation';

/** `ShieldedPool.claim_fees`'s arguments, by name. */
export function claimFeesCallArgs(params: ClaimFeesParams) {
    assertClaimFeesParams(params, 'claimFees');
    return { asset_id: params.assetId, amount: params.amount };
}
