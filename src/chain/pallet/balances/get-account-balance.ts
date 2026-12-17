import type { SubstrateClient } from '../../substrate/client';
import { toSs58 } from '../shared';
import type { AccountBalance } from './account-balance';
import { accountBalanceOf, type RawAccount } from './account-balance-of';

/** `account`'s balance and nonce at the best block (zeros for an account never seen). */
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
