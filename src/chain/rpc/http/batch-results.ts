/**
 * The results of a batch response, in the order of `ids`. Reindexed by id, not
 * sorted: JSON-RPC does not guarantee response order, allows a server to omit a
 * response, and gives a parse error `id: null`, so sorting would pack the survivors
 * together and every later result would answer the wrong call, silently. A missing or
 * failed call is `null` in its own slot. A body that is not an array, or that answers
 * one id twice, is refused: the server answered something other than the batch, and
 * picking either duplicate would let it choose which answer a call gets.
 *
 * SAFETY: `T` is the caller's declaration of what the batched calls return, one slot per id
 * in order; the results are not checked here, so the caller that names `T` vouches for it.
 */
interface JsonRpcResponse<T> {
    jsonrpc: '2.0';
    id: number;
    result?: T;
    error?: { code: number; message: string };
}

export function batchResults<T extends unknown[]>(body: unknown, ids: readonly number[]): T {
    if (!Array.isArray(body)) throw new Error('JSON-RPC batch: expected an array response');
    const byId = new Map<unknown, JsonRpcResponse<unknown>>();
    const responses: Array<JsonRpcResponse<unknown> | null> = body;
    for (const r of responses) {
        if (!r || typeof r !== 'object' || r.id === null || r.id === undefined) continue;
        if (byId.has(r.id)) throw new Error(`JSON-RPC batch: id ${String(r.id)} answered twice`);
        byId.set(r.id, r);
    }
    return ids.map((id) => {
        const r = byId.get(id);
        return r && r.error === undefined ? (r.result ?? null) : null;
    }) as T;
}
