/**
 * Native ORB balances: an account's balance and nonce (`System.Account`), read over the
 * client, over any JSON-RPC transport (`readAccountBalance`, plain HTTP) or watched at
 * every best block, and transfers. Accounts are taken as SS58, AccountId32 hex or an EVM
 * address (its mapped account).
 */
export type { AccountBalance } from './account-balance';
export { BalancesModule } from './balances-module';
export { getAccountBalance } from './get-account-balance';
export { readAccountBalance } from './read-account-balance';
export { decodeAccountInfo, systemAccountKey } from './storage';
export { transferKeepAlive } from './transfer-keep-alive';
export { watchAccountBalance } from './watch-account-balance';
