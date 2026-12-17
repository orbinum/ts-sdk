import { keccak_256 } from '@noble/hashes/sha3.js';
import { fromHex, toHex } from '../../../../foundation';
import type { RpcRequester } from '../../../rpc';

/**
 * Submits a signed raw transaction; resolves to its hash, which must be the keccak-256
 * of the bytes sent or this throws: a node answering another hash would have the
 * caller wait on, and report, a transaction it never submitted.
 */
export async function sendRawTransaction(evm: RpcRequester, signedHex: string): Promise<string> {
    const expected = toHex(keccak_256(fromHex(signedHex)));
    const hash = await evm.request<unknown>('eth_sendRawTransaction', [signedHex]);
    if (typeof hash !== 'string' || hash.toLowerCase() !== expected) {
        throw new Error(`eth_sendRawTransaction: the node answered another hash than ${expected}`);
    }
    return expected;
}
