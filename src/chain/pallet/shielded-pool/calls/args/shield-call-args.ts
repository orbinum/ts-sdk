import type { ShieldParams } from '../../types';
import { assertShieldParams } from '../validation';

/** `ShieldedPool.shield`'s arguments, by name. */
export function shieldCallArgs(params: ShieldParams, where = 'shield') {
    assertShieldParams(params, where);
    return {
        asset_id: params.assetId,
        amount: params.amount,
        hidden_owner: params.hiddenOwner,
        encrypted_memo: params.encryptedMemo,
    };
}
