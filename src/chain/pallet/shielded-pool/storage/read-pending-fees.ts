import { accountIdHexToSs58, addressToAccountIdHex } from '../../../../foundation';
import type { SubstrateClient } from '../../../substrate/client';
import { assertU32 } from '../calls/validation';
import { shieldedPoolReads } from './shielded-pool-reads';

/**
 * Spend fees credited to `account` in `assetId` and not yet claimed, in planck
 * (`ShieldedPool.PendingFees`): every spend's fee is credited to the validator account
 * of the block's author, so it is zero for any other account. `account` is SS58 or `0x`
 * AccountId32 hex (an EVM H160 reads its mapped account).
 */
export async function readPendingFees(
    substrate: SubstrateClient,
    account: string,
    assetId: number
): Promise<bigint> {
    const accountHex = addressToAccountIdHex(account);
    const ss58 = accountHex ? accountIdHexToSs58(accountHex) : null;
    if (!ss58) throw new Error(`pendingFees.account: not an account address: ${account}`);
    assertU32(assetId, 'pendingFees.assetId');
    return BigInt(
        await shieldedPoolReads(substrate).query.ShieldedPool.PendingFees.getValue(ss58, assetId)
    );
}
