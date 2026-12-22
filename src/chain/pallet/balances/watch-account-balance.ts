import type { SubstrateClient } from '../../substrate/client';
import { toSs58 } from '../shared';
import type { AccountBalance } from './account-balance';
import { accountBalanceOf } from './account-balance-of';
import type { RawAccount } from './raw-account';

/**
 * Pushes `account`'s balance and nonce to `onBalance` at every best block that changes
 * it, starting with the current one, over the client's open connection. Returns the
 * function that stops it. `onError` hears a broken subscription: the caller falls back
 * to reading, it does not end with a balance that silently stopped moving.
 *
 * SAFETY: `substrate.unsafe` is polkadot-api's untyped API, which has no descriptors to
 * type it; the cast names the shape of the storage (`System.Account`, watched) the
 * runtime's metadata declares, and an entry the runtime lacks throws when it is read.
 */
type Subscription = { unsubscribe(): void };
type Watchable = {
    query: {
        System: {
            Account: {
                watchValue(
                    who: string,
                    at: { at: 'best' }
                ): {
                    subscribe(observer: {
                        next(change: { value: RawAccount }): void;
                        error(err: unknown): void;
                    }): Subscription;
                };
            };
        };
    };
};

export function watchAccountBalance(
    substrate: SubstrateClient,
    account: string,
    onBalance: (balance: AccountBalance) => void,
    onError: (err: unknown) => void = () => {}
): () => void {
    const who = toSs58(account, 'balances.watch');
    const query = (substrate.unsafe as unknown as Watchable).query;
    const subscription = query.System.Account.watchValue(who, { at: 'best' }).subscribe({
        next: ({ value }) => onBalance(accountBalanceOf(value)),
        error: onError,
    });
    return () => subscription.unsubscribe();
}
