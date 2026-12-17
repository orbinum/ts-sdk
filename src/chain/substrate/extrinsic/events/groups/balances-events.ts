import type { FieldGet } from '../../field-get';

const WHO_AMOUNT = new Set([
    'reserved',
    'unreserved',
    'deposit',
    'withdraw',
    'slashed',
    'minted',
    'burned',
    'suspended',
    'restored',
    'locked',
    'unlocked',
    'frozen',
    'thawed',
]);

/** Balances event data by name, for event `e` (lowercase, no underscores); null for another. */
export function balancesEvents(e: string, get: FieldGet): Record<string, unknown> | null {
    if (e === 'endowed')
        return { account: get(0, 'account'), free_balance: get(1, 'free_balance') };
    if (e === 'dustlost') return { account: get(0, 'account'), amount: get(1, 'amount') };
    if (e === 'transfer')
        return { from: get(0, 'from'), to: get(1, 'to'), amount: get(2, 'amount') };
    if (e === 'balanceset') return { who: get(0, 'who'), free: get(1, 'free') };
    if (WHO_AMOUNT.has(e)) return { who: get(0, 'who'), amount: get(1, 'amount') };
    if (e === 'reserverepatriated') {
        return {
            from: get(0, 'from'),
            to: get(1, 'to'),
            amount: get(2, 'amount'),
            destination_status: get(3, 'destination_status'),
        };
    }
    if (e === 'upgraded') return { who: get(0, 'who') };
    if (e === 'issued' || e === 'rescinded') return { amount: get(0, 'amount') };
    if (e === 'totalissuanceforced') return { old: get(0, 'old'), new: get(1, 'new') };
    return null;
}
