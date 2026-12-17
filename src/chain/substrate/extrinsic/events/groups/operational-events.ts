import type { FieldGet } from '../../field-get';

/** Sudo, GRANDPA and transaction-payment event data by name, for event `e` (lowercase, no underscores); null for another. */
export function operationalEvents(e: string, get: FieldGet): Record<string, unknown> | null {
    if (e === 'sudid' || e === 'sudoasdone') return { sudo_result: get(0, 'sudo_result') };
    if (e === 'keychanged') return { old: get(0, 'old'), new: get(1, 'new') };
    if (e === 'newauthorities') return { authority_set: get(0, 'authority_set') };
    if (e === 'transactionfeepaid') {
        return {
            who: get(0, 'who'),
            actual_fee: get(1, 'actual_fee'),
            tip: get(2, 'tip'),
        };
    }
    return null;
}
