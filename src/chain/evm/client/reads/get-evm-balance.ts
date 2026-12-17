import { hexToBigint } from '../../../../foundation';
import type { RpcRequester } from '../../../rpc';

/** The native balance of an EVM address, in wei, at the latest block. */
export async function getEvmBalance(evm: RpcRequester, address: string): Promise<bigint> {
    return hexToBigint(await evm.request<string>('eth_getBalance', [address, 'latest']));
}
