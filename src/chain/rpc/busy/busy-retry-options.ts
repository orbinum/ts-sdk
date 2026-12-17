/**
 * Retry policy for `withBusyRetry`: `attempts` in all, the first included;
 * `baseDelayMs` before the first retry, doubled each time with up to 50% jitter;
 * `sleep` injected for tests.
 */
export interface BusyRetryOptions {
    attempts?: number;
    baseDelayMs?: number;
    sleep?: (ms: number) => Promise<void>;
}
