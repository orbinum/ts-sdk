import type { RpcRequester } from '../../../rpc';
import { getBlockHash } from '../node-info';

/** A block hash as given, or the hash of a block number (a number or decimal text). */
export async function resolveBlockHash(
    node: RpcRequester,
    hashOrNumber: string | number
): Promise<string | null> {
    if (typeof hashOrNumber === 'number') return getBlockHash(node, hashOrNumber);
    return /^\d+$/.test(hashOrNumber)
        ? getBlockHash(node, parseInt(hashOrNumber, 10))
        : hashOrNumber;
}
