import { EVENT_FIELDS } from './generated';

/** The field names of `event` of `pallet`, or undefined for an event the runtime does not declare. */
export function eventFieldNames(pallet: string, event: string): readonly string[] | undefined {
    const events = (EVENT_FIELDS as Record<string, Record<string, readonly string[]>>)[pallet];
    return events?.[event];
}
