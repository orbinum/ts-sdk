import { fromHex } from '../../../foundation';
import type { SubstrateClient } from '../../substrate/client';
import { toSs58 } from '../shared';

/**
 * The post-quantum key bound to `account` at the best block (`AccountKeys.Keys`), or
 * null when none is: a classical account still signed by its classical key, or a
 * post-quantum account that carries its key in each signature.
 *
 * SAFETY: `substrate.unsafe` is polkadot-api's untyped API, which has no descriptors to
 * type it; the cast names the shape of the storage (`AccountKeys.Keys`) the runtime's
 * metadata declares, and an entry the runtime lacks throws when it is read.
 */
type RawKey = { type: 'MlDsa44'; value: string | Uint8Array } | undefined;

export async function getAccountKey(
    substrate: SubstrateClient,
    account: string
): Promise<{ scheme: 'MlDsa44'; publicKey: Uint8Array } | null> {
    const who = toSs58(account, 'accountKeys.key');
    const query = (
        substrate.unsafe as unknown as {
            query: {
                AccountKeys: {
                    Keys: { getValue(who: string, at: { at: 'best' }): Promise<RawKey> };
                };
            };
        }
    ).query;
    const key = await query.AccountKeys.Keys.getValue(who, { at: 'best' });
    if (!key) return null;
    const value = typeof key.value === 'string' ? fromHex(key.value) : key.value;
    return { scheme: key.type, publicKey: value };
}
