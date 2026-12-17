import { isHexOfLength } from '../../../foundation';
import { commitmentMemoKey, decodeCommitmentMemo } from '../../../protocol/chain-lookup';
import type { Finality } from '../../../protocol/chain-lookup';
import { withBusyRetry } from '../busy';
import type { RpcRequester } from '../types';

/**
 * The memo `ShieldedPool.CommitmentMemos` holds for the commitment, as hex, read at the
 * finalized head (or the best block for `finality: 'best'`); null when that state holds
 * none. The runtime writes it once, as the spender's proof bound it, so a payment
 * check compares the memo a payment proof carries against it.
 */
export async function getCommitmentMemo(
    node: RpcRequester,
    commitmentHex: string,
    finality: Finality = 'finalized'
): Promise<string | null> {
    const key = commitmentMemoKey(commitmentHex);
    if (finality === 'best') {
        return decodeCommitmentMemo(
            await withBusyRetry(() => node.request<string | null>('state_getStorage', [key]))
        );
    }
    const finalized = await withBusyRetry(() => node.request<string>('chain_getFinalizedHead', []));
    if (!isHexOfLength(finalized, 32)) {
        throw new Error('memo lookup: the node returned a malformed finalized head');
    }
    return decodeCommitmentMemo(
        await withBusyRetry(() => node.request<string | null>('state_getStorage', [key, finalized]))
    );
}
