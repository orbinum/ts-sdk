import type { StateMachineId } from '../identity';

/**
 * `SourceAccepted { source }` / `SourceRemoved { source }`, from the root-only
 * `accept_source()` and `remove_source()`: the gate deciding whether an inbound message
 * is handled at all. A source not accepted makes the callback return `Err`, which emits
 * NOTHING, so these are the only on-chain record of why traffic from a chain starts or
 * stops.
 */
export type SourceChangedEvent = {
    source: StateMachineId;
};
