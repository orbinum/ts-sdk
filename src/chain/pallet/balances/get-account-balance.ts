import type { SubstrateClient } from '../../substrate/client';
import { toSs58 } from '../shared';
import type { AccountBalance } from './account-balance';
import { accountBalanceOf } from './account-balance-of';
import type { RawAccount } from './raw-account';

/**
 * `account`'s balance and nonce at the best block (zeros for an account never seen).
 *
 * SAFETY: `substrate.unsafe` is polkadot-api's untyped API, which has no descriptors to
 * type it; the cast names the shape of the storage (`System.Account`) the runtime's
 * metadata declares, and an entry the runtime lacks throws when it is read.
 */
export async function getAccountBalance(
    substrate: SubstrateClient,
    account: string
): Promise<AccountBalance> {
    const who = toSs58(account, 'balances.account');
    const query = (
        substrate.unsafe as unknown as {
            query: {
                System: {
                    Account: {
                        getValue(who: string, at: { at: 'best' }): Promise<RawAccount>;
                    };
                };
            };
        }
    ).query;
    return accountBalanceOf(await query.System.Account.getValue(who, { at: 'best' }));
}
