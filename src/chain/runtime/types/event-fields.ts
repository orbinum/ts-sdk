import type { EventFieldName } from './event-field-name';
import type { RuntimeEvent } from './runtime-event';
import type { RuntimePallet } from './runtime-pallet';

/**
 * Event `E`'s data by field name. Values are `unknown`: a decoder gives bigint and
 * `Binary`, an indexer gives JSON, so each consumer reads its own representation.
 */
export type EventFields<P extends RuntimePallet, E extends RuntimeEvent<P>> = {
    readonly [K in EventFieldName<P, E>]?: unknown;
};
