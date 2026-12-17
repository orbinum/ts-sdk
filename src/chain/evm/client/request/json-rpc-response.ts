/** One JSON-RPC 2.0 response object. */
export type JsonRpcResponse<T> = {
    jsonrpc: '2.0';
    id: number;
    result?: T;
    error?: { code: number; message: string };
};
