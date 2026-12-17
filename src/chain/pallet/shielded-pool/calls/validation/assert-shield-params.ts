import { MemoFormat } from '../../../../../protocol/memo/envelope';
import type { ShieldParams } from '../../types';
import { assertHiddenOwnerHex, assertPositiveU128, assertU32 } from './primitives';

/**
 * `shield(asset_id: u32, amount: u128, hidden_owner: [u8; 32], encrypted_memo)`, with
 * a positive amount, a canonical non-zero hidden owner and a valid memo.
 */
export function assertShieldParams(params: ShieldParams, where: string): void {
    assertU32(params.assetId, `${where}.assetId`);
    assertPositiveU128(params.amount, `${where}.amount`);
    assertHiddenOwnerHex(params.hiddenOwner, `${where}.hiddenOwner`);
    MemoFormat.validate(params.encryptedMemo, `${where}.encryptedMemo`);
}
