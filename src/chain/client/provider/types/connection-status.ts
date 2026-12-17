/**
 * Lifecycle state of the provider's `OrbinumClient` connection: `idle`, not yet
 * connected (`connect()` not called); `connecting`, the first attempt in progress;
 * `connected`, live with the heartbeat running; `disconnected`, lost, with a reconnect
 * scheduled automatically; `reconnecting`, waiting for the next attempt (exponential
 * backoff).
 */
export type ConnectionStatus =
    | 'idle'
    | 'connecting'
    | 'connected'
    | 'disconnected'
    | 'reconnecting';
