import { hexToNumber } from '../../../../foundation';
import type { RpcRequester } from '../../../rpc';

/** The latest block number. */
export async function getEvmBlockNumber(evm: RpcRequester): Promise<number> {
    return hexToNumber(await evm.request<string>('eth_blockNumber', []));
}
