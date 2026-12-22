import { ERC_EVENT_TOPICS } from './erc-event-topics';

/** The token-standard event a log's first topic names, or null. */
export function ercEventName(topic0: string | null | undefined): string | null {
    if (!topic0) return null;
    const lower = topic0.toLowerCase();
    return Object.entries(ERC_EVENT_TOPICS).find(([, t]) => t === lower)?.[0] ?? null;
}
