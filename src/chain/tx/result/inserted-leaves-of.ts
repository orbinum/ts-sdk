import type { TxFinalizedPayload } from 'polkadot-api';
import type { TxLeaf } from '../../client/types';
import { insertedLeaves } from '../../pallet/shielded-pool/leaves';
import { toEventRecords } from '../../substrate/reads/events';

/**
 * The commitments the transaction put in the tree, each with its leaf, read from its own events
 * (`Shielded`, `CommitmentsInserted`, a spend's change, `NoteMinted`): what the inclusion already
 * carries, so a wallet places the notes it just created without another request. polkadot-api
 * gives each event flattened (`type`/`value`) beside its `phase` and `event`; one given flat only
 * counts as part of this transaction.
 *
 * SAFETY: each event's four fields are read without being trusted: whatever they hold goes
 * to `toEventRecords`, which skips an entry that does not fit.
 */
export function insertedLeavesOf(payload: TxFinalizedPayload): TxLeaf[] {
    const events: unknown = payload.events;
    if (!Array.isArray(events)) return [];
    const records = toEventRecords(
        events.map((e) => {
            const flat = e as {
                type?: string;
                value?: unknown;
                phase?: unknown;
                event?: unknown;
            };
            return {
                phase: flat.phase ?? {
                    type: 'ApplyExtrinsic',
                    value: payload.block.index,
                },
                event: flat.event ?? { type: flat.type, value: flat.value },
            };
        })
    );
    return [...insertedLeaves(records)].map(([commitment, leafIndex]) => ({
        commitment,
        leafIndex,
    }));
}
