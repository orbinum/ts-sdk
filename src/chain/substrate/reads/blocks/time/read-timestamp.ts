import { fromHex } from '../../../../../foundation';
import type { RpcRequester } from '../../../../rpc';
import type { DynamicBuilder } from '../../../decoders';

/** `Timestamp.Now` at `blockHash`, in milliseconds, or null when the read fails or is empty. */
export async function readTimestamp(
    node: RpcRequester,
    builder: DynamicBuilder,
    blockHash: string
): Promise<number | null> {
    try {
        const store = builder.buildStorage('Timestamp', 'Now');
        const raw = await node.request<string | null>('state_getStorage', [
            store.keys.enc(),
            blockHash,
        ]);
        return raw ? Number(store.value.dec(fromHex(raw as `0x${string}`))) : null;
    } catch {
        return null;
    }
}
