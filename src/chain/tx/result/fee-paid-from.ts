import type { TxFinalizedPayload } from 'polkadot-api';
import { transactionFeePaid } from './transaction-fee-paid';

/**
 * The fee a signed extrinsic was charged, from its block's
 * `TransactionPayment.TransactionFeePaid` event, the only place it exists: it depends
 * on the real weight and the block's congestion. Null when the event is absent, as for
 * an unsigned spend, which pays no fee.
 *
 * SAFETY: each record is read only through optional chaining and compared to known strings,
 * so a record of any other shape compares unequal and is passed over.
 */
export function feePaidFrom(payload: TxFinalizedPayload): string | null {
    const events: unknown = payload.events;
    if (!Array.isArray(events)) return null;
    for (const record of events) {
        const ev = record as {
            type?: string;
            value?: { type?: string; value?: unknown };
        };
        if (ev?.type !== 'TransactionPayment') continue;
        if (ev.value?.type !== 'TransactionFeePaid') continue;
        return transactionFeePaid(ev.value.value);
    }
    return null;
}
