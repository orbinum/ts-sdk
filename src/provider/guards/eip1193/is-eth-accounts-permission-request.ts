import { isRecord } from '../values';

/**
 * `wallet_requestPermissions` and `wallet_revokePermissions` params as Orbinum Wallet takes
 * them: exactly `[{ eth_accounts: {} }]`, the only capability it grants, with no caveats. Anything
 * else is refused, never partly granted.
 */
export function isEthAccountsPermissionRequest(
    value: unknown
): value is [{ eth_accounts: Record<string, never> }] {
    if (!Array.isArray(value) || value.length !== 1 || !isRecord(value[0])) return false;
    const keys = Object.keys(value[0]);
    const accounts = value[0]['eth_accounts'];
    return (
        keys.length === 1 &&
        keys[0] === 'eth_accounts' &&
        isRecord(accounts) &&
        Object.keys(accounts).length === 0
    );
}
