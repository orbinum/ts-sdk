import type { EventData } from './event-data';
import type { EventPhase } from './event-phase';

/** A decoded `System.Events` entry: its phase, and the event's section, method and data. */
export interface EventRecord {
    phase: EventPhase;
    event: {
        section: string;
        method: string;
        data: EventData;
    };
}
