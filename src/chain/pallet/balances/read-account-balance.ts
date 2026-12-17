import { withBusyRetry } from '../../rpc/busy';
import type { RpcRequester } from '../../rpc/types';
import type { AccountBalance } from './account-balance';
import { decodeAccountInfo, systemAccountKey } from './storage';

/**
 * `account`'s balance and nonce at the node's best block, read with one `state_getStorage`
 * of `System.Account` over any JSON-RPC transport: plain HTTP is enough, so a page can
 * show a fresh balance without opening a WebSocket. Zeros for an account never seen;
 * throws when the node cannot be read or answers something that is not an `AccountInfo`.
 */
export async function readAccountBalance(
    node: RpcRequester,
    account: string
): Promise<AccountBalance> {
    const key = systemAccountKey(account);
    return decodeAccountInfo(
        await withBusyRetry(() => node.request<string | null>('state_getStorage', [key]))
    );
}
