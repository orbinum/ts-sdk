import type { FieldGet } from '../../field-get';

/**
 * EVM and Ethereum event data by name, for event `e` (lowercase, no underscores); null
 * for another. `Executed` is declared by BOTH pallets with different shapes:
 * `pallet-evm` as `{ address }`, `pallet-ethereum` as `{ from, to, transaction_hash,
 * exit_reason }`. `section` tells them apart; without it the richer shape wins, and an
 * evm-only event resolves `from` from `address`.
 */
export function evmEvents(
    e: string,
    get: FieldGet,
    section?: string
): Record<string, unknown> | null {
    if (e === 'log') return { log: get(0, 'log') };
    if (e === 'created' || e === 'createdfailed' || e === 'executedfailed') {
        return { address: get(0, 'address') };
    }
    if (e === 'executed' && section?.toLowerCase() === 'evm') return { address: get(0, 'address') };
    if (e === 'executed') {
        return {
            from: get(0, 'from') ?? get(0, 'address'),
            to: get(1, 'to'),
            transaction_hash: get(2, 'transaction_hash'),
            exit_reason: get(3, 'exit_reason'),
        };
    }
    return null;
}
