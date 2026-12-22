import type { BatchOptions } from './batch-options';
import { batchResults } from './batch-results';
import type { JsonRpcCall } from './json-rpc-call';
import { postJsonWithRetry } from './post-json-with-retry';
import { readJsonCapped } from './read-json-capped';

/**
 * Sends `calls` as one JSON-RPC 2.0 batch to `httpUrl` and returns the results in the
 * order of `calls`; a null, missing or failed result is `null` in its slot. Retries on
 * 429/503 with exponential backoff (honoring `Retry-After`): public nodes rate-limit
 * bursty batches, so a serious client backs off rather than dropping the window.
 * Rejects only on a non-retryable HTTP failure or after exhausting retries.
 */
export async function jsonRpcBatch<T extends unknown[]>(
    httpUrl: string,
    calls: JsonRpcCall[],
    options: BatchOptions = {}
): Promise<T> {
    if (calls.length === 0) return batchResults<T>([], []);

    const body = calls.map((c, i) => ({
        id: i,
        jsonrpc: '2.0',
        method: c.method,
        params: c.params ?? [],
    }));

    const res = await postJsonWithRetry(httpUrl, JSON.stringify(body), options);
    if (!res.ok) throw new Error(`JSON-RPC HTTP ${res.status}: ${res.statusText}`);

    return batchResults<T>(
        await readJsonCapped(res, options.maxResponseBytes),
        calls.map((_, i) => i)
    );
}
