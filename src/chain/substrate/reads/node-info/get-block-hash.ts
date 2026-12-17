import type { RpcRequester } from '../../../rpc';

/** The hash of block `blockNumber`, or null when it does not exist or was pruned. */
export async function getBlockHash(
    node: RpcRequester,
    blockNumber: number
): Promise<string | null> {
    const hash = await node.request<string>('chain_getBlockHash', [blockNumber]);
    if (!hash || /^0x0+$/.test(hash)) return null;
    return hash;
}
