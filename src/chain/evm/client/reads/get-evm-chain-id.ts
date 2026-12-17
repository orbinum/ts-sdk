import { hexToNumber } from '../../../../foundation';
import type { RpcRequester } from '../../../rpc';

/** The chain's EIP-155 id. */
export async function getEvmChainId(evm: RpcRequester): Promise<number> {
    return hexToNumber(await evm.request<string>('eth_chainId', []));
}
