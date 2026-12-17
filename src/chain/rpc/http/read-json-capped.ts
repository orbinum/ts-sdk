const DEFAULT_MAX_RESPONSE_BYTES = 64 * 1024 * 1024;

/**
 * The JSON body of `res`, read as a stream and refused once past `maxBytes` (64 MiB):
 * the node chooses the size, so reading it whole would let a hostile or broken one
 * exhaust the client's memory. A declared `Content-Length` over the cap is refused
 * before any of the body is read. A response without a body stream is read whole.
 */
export async function readJsonCapped(
    res: Response,
    maxBytes: number = DEFAULT_MAX_RESPONSE_BYTES
): Promise<unknown> {
    const declared = Number(res.headers?.get('content-length') ?? undefined);
    if (Number.isFinite(declared) && declared > maxBytes) {
        await res.body?.cancel();
        throw new Error(`JSON-RPC: response over ${maxBytes} bytes`);
    }
    if (!res.body) return res.json();
    const reader = res.body.getReader();
    const chunks: Uint8Array[] = [];
    let total = 0;
    for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > maxBytes) {
            await reader.cancel();
            throw new Error(`JSON-RPC: response over ${maxBytes} bytes`);
        }
        chunks.push(value);
    }
    const body = new Uint8Array(total);
    let at = 0;
    for (const chunk of chunks) {
        body.set(chunk, at);
        at += chunk.byteLength;
    }
    return JSON.parse(new TextDecoder().decode(body));
}
