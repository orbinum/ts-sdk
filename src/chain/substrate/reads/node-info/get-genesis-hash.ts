import type { RpcRequester } from '../../../rpc';

/** The genesis block hash, `0x` hex. */
export function getGenesisHash(node: RpcRequester): Promise<string> {
    return node.request<string>('chain_getBlockHash', [0]);
}
