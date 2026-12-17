import { ERC_EVENT_TOPICS } from './erc-event-topics';

const EVENT_BY_TOPIC = new Map(Object.entries(ERC_EVENT_TOPICS).map(([name, t]) => [t, name]));

/** The token-standard event a log's first topic names, or null. */
export function ercEventName(topic0: string | null | undefined): string | null {
    return (topic0 && EVENT_BY_TOPIC.get(topic0.toLowerCase())) || null;
}
