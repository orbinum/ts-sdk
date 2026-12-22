import { EVENT_FIELDS } from './generated';

/** The field names of `event` of `pallet`, or undefined for an event the runtime does not declare. */
export function eventFieldNames(pallet: string, event: string): readonly string[] | undefined {
    const byPallet: Readonly<Record<string, Readonly<Record<string, readonly string[]>>>> =
        EVENT_FIELDS;
    const events = byPallet[pallet];
    return events?.[event];
}
