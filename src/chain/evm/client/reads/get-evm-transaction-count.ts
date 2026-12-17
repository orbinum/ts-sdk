import { hexToNumber } from '../../../../foundation';
import type { RpcRequester } from '../../../rpc';

/** The transaction count (nonce) of an EVM address at the latest block. */
export async function getEvmTransactionCount(evm: RpcRequester, address: string): Promise<number> {
    return hexToNumber(await evm.request<string>('eth_getTransactionCount', [address, 'latest']));
}
