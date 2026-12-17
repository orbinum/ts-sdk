/** A single JSON-RPC call: method name plus positional params. */
export interface JsonRpcCall {
    method: string;
    params?: unknown[];
}
