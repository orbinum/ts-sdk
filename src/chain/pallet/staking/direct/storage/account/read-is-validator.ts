import type { SubstrateClient } from '../../../../../substrate/client';

/**
 * Whether `Staking.Validators` holds `stash`. The map's default value reads like
 * zero-commission prefs, so presence is checked on the raw key, at the best block like
 * the rest of the account.
 */
export async function readIsValidator(substrate: SubstrateClient, stash: string): Promise<boolean> {
    const builder = await substrate.getDynamicBuilder();
    const key = builder.buildStorage('Staking', 'Validators').keys.enc(stash);
    return (await substrate.request<string | null>('state_getStorage', [key])) !== null;
}
