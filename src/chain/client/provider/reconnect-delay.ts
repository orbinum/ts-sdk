/**
 * The wait before reconnect attempt `attempt`: exponential backoff from `baseMs`,
 * capped at `maxMs`, with EQUAL jitter, landing in `[capped/2, capped]`. That spreads a
 * shared outage's reconnects over a `capped/2` window instead of every client retrying
 * in lockstep, while keeping a floor so the first attempts do not pile up near zero as
 * full jitter allows.
 */
export function reconnectDelay(attempt: number, baseMs: number, maxMs: number): number {
    const capped = Math.min(baseMs * 2 ** attempt, maxMs);
    return capped / 2 + Math.random() * (capped / 2);
}
