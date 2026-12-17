import { fromHex } from '../../../../foundation';
import type { RpcRequester } from '../../../rpc';

/**
 * Trie nodes proving `keys` in the ISMP child trie at `height`, through the RPC Tesseract
 * uses (`tesseract/messaging/substrate/src/provider.rs:314-325`; public nodes generally
 * lack `childstate_getChildReadProof`). The keys go over the wire as arrays of bytes,
 * not hex (a hex string is refused); the `proof` returned is a `Vec<u8>` CONTAINING a
 * SCALE `Vec<Vec<u8>>`, given back raw: decode it with SCALE, not per element. Null when
 * the node has no state at that height (pruned, or not synced that far).
 */
export async function ismpChildTrieProof(
    node: RpcRequester,
    height: number,
    keys: string[]
): Promise<Uint8Array | null> {
    const asBytes = keys.map((k) => Array.from(fromHex(k)));
    try {
        const res = await node.request<{ proof: number[] | string }>('ismp_queryChildTrieProof', [
            height,
            asBytes,
        ]);
        return typeof res.proof === 'string' ? fromHex(res.proof) : Uint8Array.from(res.proof);
    } catch {
        return null;
    }
}
