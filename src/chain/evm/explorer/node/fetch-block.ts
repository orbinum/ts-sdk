import type { RpcRequester } from '../../../rpc';
import type { RawEvmBlock } from './raw';

/**
 * A raw block by number (an integer or decimal text) or by `0x` hash, with full
 * transaction objects when `withTxObjects`; null on any RPC error.
 */
export async function fetchBlock(
    evm: RpcRequester,
    hashOrNumber: string | number,
    withTxObjects: boolean
): Promise<RawEvmBlock | null> {
    try {
        if (typeof hashOrNumber === 'number' || /^\d+$/.test(String(hashOrNumber))) {
            const hexN = `0x${parseInt(String(hashOrNumber), 10).toString(16)}`;
            return await evm.request<RawEvmBlock | null>('eth_getBlockByNumber', [
                hexN,
                withTxObjects,
            ]);
        }
        return await evm.request<RawEvmBlock | null>('eth_getBlockByHash', [
            hashOrNumber,
            withTxObjects,
        ]);
    } catch {
        return null;
    }
}
