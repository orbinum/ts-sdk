import { batchResults, postJsonWithRetry, readJsonCapped } from '../../../rpc/http';
import type { JsonRpcCall } from '../../../rpc/http';

/**
 * Several JSON-RPC calls in one HTTP request to the EVM endpoint at `rpcUrl`, results
 * in the order of `calls` as a typed tuple. A call the server answered with an error,
 * or did not answer, lands as `null` in its own slot, never shifting the ones after it.
 */
export async function evmBatchRequest<T extends unknown[]>(
    rpcUrl: string,
    calls: JsonRpcCall[]
): Promise<T> {
    const body = calls.map((c, i) => ({
        id: i + 1,
        jsonrpc: '2.0',
        method: c.method,
        params: c.params ?? [],
    }));
    const res = await postJsonWithRetry(rpcUrl, JSON.stringify(body));
    if (!res.ok) throw new Error(`EVM HTTP ${res.status}: ${res.statusText}`);
    return batchResults<T>(
        await readJsonCapped(res),
        calls.map((_, i) => i + 1)
    );
}
