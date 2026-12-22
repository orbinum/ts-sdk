import type { TxFinalizedPayload } from 'polkadot-api';

const FAILED: ReadonlySet<string> = new Set(['ExecutedFailed', 'CreatedFailed']);

/**
 * `EVM.ExecutedFailed` or `EVM.CreatedFailed` when the transaction's events hold one, else
 * null. `EVM.call` and `EVM.create` dispatch successfully when the contract reverts (the gas
 * is spent), so the dispatch outcome alone would report a reverted call as done. Each event
 * is read flat (`type`/`value`) or under `event`, as polkadot-api gives it.
 */
export function evmFailureOf(payload: TxFinalizedPayload): string | null {
    const events = (payload as { events?: unknown }).events;
    if (!Array.isArray(events)) return null;
    for (const e of events) {
        const flat = e as { type?: unknown; value?: unknown; event?: unknown };
        const event = (flat.event ?? flat) as { type?: unknown; value?: { type?: unknown } };
        const kind = event.value?.type;
        if (event.type === 'EVM' && typeof kind === 'string' && FAILED.has(kind)) {
            return `EVM.${kind}`;
        }
    }
    return null;
}
