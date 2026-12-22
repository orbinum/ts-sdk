import { fromHex } from '../../../../../foundation';
import type { RpcRequester } from '../../../../rpc';
import type { DynamicBuilder } from '../../../decoders';

/** `Session.Validators` at `blockHash`, or none when the read fails. */
export async function readSessionValidators(
    node: RpcRequester,
    builder: DynamicBuilder,
    blockHash: string
): Promise<string[]> {
    try {
        const store = builder.buildStorage('Session', 'Validators');
        const raw = await node.request<string | null>('state_getStorage', [
            store.keys.enc(),
            blockHash,
        ]);
        if (!raw) return [];
        const validators: string[] = store.value.dec(fromHex(raw));
        return validators;
    } catch {
        return [];
    }
}
