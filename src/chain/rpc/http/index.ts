/**
 * Minimal JSON-RPC 2.0 over HTTP, for batches. PAPI's WebSocket transport does not
 * expose batch requests, so high-throughput callers (an indexer backfill) fetch many
 * results in one round-trip with this instead of N.
 */
export type { BatchOptions } from './batch-options';
export { batchResults } from './batch-results';
export type { JsonRpcCall } from './json-rpc-call';
export { jsonRpcBatch } from './json-rpc-batch';
export { postJsonWithRetry } from './post-json-with-retry';
export { readJsonCapped } from './read-json-capped';
export { wsUrlToHttp } from './ws-url-to-http';
