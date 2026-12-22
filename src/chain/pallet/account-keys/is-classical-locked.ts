import { toSs58 } from '../shared';
import type { SubstrateClient } from '../../substrate/client';

/**
 * Whether `account` locked classical signatures out (`AccountKeys.Locked`, `lockClassical`):
 * from then on only its registered post-quantum key signs for it, and an EVM account sends no
 * Ethereum transaction. Takes SS58, AccountId32 hex or an EVM address. The chain keeps the block
 * it locked at, so a lock reads as a number and no lock as nothing.
 *
 * SAFETY: `substrate.unsafe` is polkadot-api's untyped API, which has no descriptors to
 * type it; the cast names the shape of the storage (`AccountKeys.Locked`) the runtime's
 * metadata declares, and an entry the runtime lacks throws when it is read.
 */
export async function isClassicalLocked(
    substrate: SubstrateClient,
    account: string
): Promise<boolean> {
    const who = toSs58(account, 'accountKeys.isLocked');
    const query = (
        substrate.unsafe as unknown as {
            query: {
                AccountKeys: {
                    Locked: {
                        getValue(who: string, at: { at: 'best' }): Promise<number | undefined>;
                    };
                };
            };
        }
    ).query;
    const locked = await query.AccountKeys.Locked.getValue(who, { at: 'best' });
    return typeof locked === 'number';
}
