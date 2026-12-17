import type { EVENT_FIELDS } from '../generated';
import type { RuntimeEvent } from './runtime-event';
import type { RuntimePallet } from './runtime-pallet';

/** A field of event `E` of pallet `P`. */
export type EventFieldName<
    P extends RuntimePallet,
    E extends RuntimeEvent<P>,
> = (typeof EVENT_FIELDS)[P][E] extends readonly (infer F)[] ? F & string : never;
