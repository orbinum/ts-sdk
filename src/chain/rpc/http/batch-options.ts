/**
 * Retry tuning for a batch: `maxRetries` on a retryable status, 429 or 503 (5);
 * `baseBackoffMs`, doubled each attempt (250); `maxBackoffMs`, the cap, a server
 * `Retry-After` included (4000); `timeoutMs` per attempt, so a node that never
 * answers fails instead of hanging (30000); `maxResponseBytes`, past which a
 * response is refused rather than read (64 MiB).
 */
export interface BatchOptions {
    maxRetries?: number;
    baseBackoffMs?: number;
    maxBackoffMs?: number;
    timeoutMs?: number;
    maxResponseBytes?: number;
}
