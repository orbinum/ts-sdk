/** What a JSON-RPC endpoint needs of a client: a raw request by method name. `SubstrateClient` is one. */
export interface RpcRequester {
    request<T>(method: string, params?: unknown[]): Promise<T>;
}
