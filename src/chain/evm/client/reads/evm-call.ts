import type { RpcRequester } from '../../../rpc';

/** A read-only call at the latest block, no transaction: the raw ABI-encoded response. */
export function evmCall(
    evm: RpcRequester,
    to: string,
    data: string,
    from?: string
): Promise<string> {
    const txObj: Record<string, string> = { to, data };
    if (from) txObj['from'] = from;
    return evm.request<string>('eth_call', [txObj, 'latest']);
}
