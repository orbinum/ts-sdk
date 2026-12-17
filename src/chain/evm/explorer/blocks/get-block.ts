import type { RpcRequester } from '../../../rpc';
import { fetchBlock, parseBlock } from '../node';
import type { EvmBlock } from '../types';

/** A block by number or hash, or null when not found. */
export async function getBlock(
    evm: RpcRequester,
    hashOrNumber: string | number
): Promise<EvmBlock | null> {
    const b = await fetchBlock(evm, hashOrNumber, false);
    return b ? parseBlock(b) : null;
}
