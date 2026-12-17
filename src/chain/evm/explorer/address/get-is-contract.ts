import type { RpcRequester } from '../../../rpc';

/** Whether `address` has non-empty deployed code; false on error. */
export async function getIsContract(evm: RpcRequester, address: string): Promise<boolean> {
    try {
        const code = await evm.request<string>('eth_getCode', [address, 'latest']);
        return code !== '0x' && code !== '0x0' && code.length > 2;
    } catch {
        return false;
    }
}
