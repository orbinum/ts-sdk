import type { FieldGet } from '../../field-get';

const txFields = (get: FieldGet, from: number) => ({
    gas_limit: get(from, 'gas_limit'),
    max_fee_per_gas: get(from + 1, 'max_fee_per_gas'),
    max_priority_fee_per_gas: get(from + 2, 'max_priority_fee_per_gas'),
    nonce: get(from + 3, 'nonce'),
    access_list: get(from + 4, 'access_list'),
    authorization_list: get(from + 5, 'authorization_list'),
});

/** `EVM` call args by name, for call `m` (lowercase); null for a call not known here. */
export function evmArgs(m: string, get: FieldGet): Record<string, unknown> | null {
    if (m === 'withdraw') return { address: get(0, 'address'), value: get(1, 'value') };
    if (m === 'call') {
        return {
            source: get(0, 'source'),
            target: get(1, 'target'),
            input: get(2, 'input'),
            value: get(3, 'value'),
            ...txFields(get, 4),
        };
    }
    if (m === 'create') {
        return {
            source: get(0, 'source'),
            init: get(1, 'init'),
            value: get(2, 'value'),
            ...txFields(get, 3),
        };
    }
    if (m === 'create2') {
        return {
            source: get(0, 'source'),
            init: get(1, 'init'),
            salt: get(2, 'salt'),
            value: get(3, 'value'),
            ...txFields(get, 4),
        };
    }
    return null;
}
