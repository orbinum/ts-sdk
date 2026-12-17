import type { FieldGet } from '../../field-get';

/**
 * `Balances` call args by name, for call `m` (lowercase); every `transfer*` call reads
 * as `recipient` and `amount`. Null for a call not known here.
 */
export function balancesArgs(m: string, get: FieldGet): Record<string, unknown> | null {
    const call = m.replace(/_/g, '');
    if (call.startsWith('transfer')) return { recipient: get(0, 'dest'), amount: get(1, 'value') };
    if (call === 'forcetransfer') {
        return {
            source: get(0, 'source'),
            dest: get(1, 'dest'),
            value: get(2, 'value'),
        };
    }
    if (call === 'forceunreserve') return { who: get(0, 'who'), amount: get(1, 'amount') };
    if (call === 'upgradeaccounts') return { who: get(0, 'who') };
    if (call === 'forcesetbalance') return { who: get(0, 'who'), new_free: get(1, 'new_free') };
    if (call === 'forceadjusttotalissuance') {
        return { direction: get(0, 'direction'), delta: get(1, 'delta') };
    }
    if (call === 'burn') return { value: get(0, 'value'), keep_alive: get(1, 'keep_alive') };
    return null;
}
