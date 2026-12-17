import type { SubstrateClient } from '../../substrate/client';

type RawPolicy = { type: 'Accepted' | 'Refused' } | 'Accepted' | 'Refused';

/**
 * Whether classical keys (sr25519, ed25519, secp256k1) still sign for accounts that did not
 * lock them out (`AccountKeys.Classical`). `Refused` is the switch for the day they break:
 * from then on registered accounts sign with their post-quantum key, and the rest cannot move
 * their funds.
 */
export async function classicalSignatures(
    substrate: SubstrateClient
): Promise<'Accepted' | 'Refused'> {
    const query = (
        substrate.unsafe as unknown as {
            query: {
                AccountKeys: {
                    Classical: { getValue(at: { at: 'best' }): Promise<RawPolicy> };
                };
            };
        }
    ).query;
    const policy = await query.AccountKeys.Classical.getValue({ at: 'best' });
    return typeof policy === 'string' ? policy : policy.type;
}
