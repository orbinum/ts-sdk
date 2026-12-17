/**
 * One EVM JSON-RPC call, resolving to its raw result (`null` is a valid answer) and
 * throwing on a transport or RPC error. The default posts to the HTTP endpoint; one over
 * the Substrate WebSocket costs no HTTP request, since the node serves `eth_*` there too.
 */
export type EvmSend = (method: string, params: unknown[]) => Promise<unknown>;
