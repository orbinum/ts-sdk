import type { BatchOptions } from './batch-options';

const DEFAULT_MAX_RETRIES = 5;
const DEFAULT_BASE_BACKOFF_MS = 250;
const DEFAULT_MAX_BACKOFF_MS = 4000;
const DEFAULT_TIMEOUT_MS = 30_000;

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * POSTs a JSON payload, retrying on 429/503 with exponential backoff and honoring
 * `Retry-After` up to `maxBackoffMs`: the server picks the delay, so an uncapped one
 * lets it stall the client for as long as it likes. Returns the first non-retryable
 * response, ok or not; HTTP-status handling stays with the caller.
 */
export async function postJsonWithRetry(
    httpUrl: string,
    payload: string,
    options: BatchOptions = {}
): Promise<Response> {
    const maxRetries = options.maxRetries ?? DEFAULT_MAX_RETRIES;
    const baseBackoffMs = options.baseBackoffMs ?? DEFAULT_BASE_BACKOFF_MS;
    const maxBackoffMs = options.maxBackoffMs ?? DEFAULT_MAX_BACKOFF_MS;
    const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;

    let attempt = 0;
    for (;;) {
        const res = await fetch(httpUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: payload,
            signal: AbortSignal.timeout(timeoutMs),
        });

        const retryable = res.status === 429 || res.status === 503;
        if (!retryable || attempt >= maxRetries) return res;

        const retryAfter = Number(res.headers.get('retry-after'));
        const delayMs =
            Number.isFinite(retryAfter) && retryAfter > 0
                ? retryAfter * 1000
                : baseBackoffMs * 2 ** attempt;
        await sleep(Math.min(delayMs, maxBackoffMs));
        attempt++;
    }
}
