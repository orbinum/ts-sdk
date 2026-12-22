import type { PolkadotClient } from 'polkadot-api';
import type { MetadataCache } from '../../substrate/metadata-cache';

/**
 * Configuration passed to `OrbinumClient.connect()`. Either the client opens its own
 * WebSocket (`substrateWs`, e.g. `ws://localhost:9944`, with `connectTimeoutMs`
 * (15000), a `metadataCache` kept between connections, and `onSocketReopen`, called
 * each time the socket reopens after the first open since the node may have restarted,
 * possibly on another build), or it adopts a PAPI client the application already has
 * (`papi`, with `substrateHttp` enabling `batchRequest`). An application with its own
 * connection manager wants the second: two clients means two WebSockets and two views of
 * chain state; an adopted client is never destroyed by this one. `evmRpc` is the EVM
 * JSON-RPC endpoint (omit to disable EVM support); `evmRpcPeer` a second, independent
 * one, never used for submission, only to tell a pending transaction from one stranded
 * on `evmRpc`, which reports as pending forever but can never mine. `evmOverWs` sends
 * single EVM calls over the Substrate WebSocket, which serves `eth_*` too: no HTTP
 * request per call, and the same node as the Substrate reads. Batches stay on `evmRpc`,
 * one request for all of them, where a socket would count each call against its rate
 * limit. `expectedGenesis` pins the chain: a node serving another is refused, and no
 * signer is handed a transaction for another; without it the node's own genesis is
 * pinned at connect.
 */
type OrbinumClientCommon = {
    evmRpc?: string;
    evmRpcPeer?: string;
    evmOverWs?: boolean;
    expectedGenesis?: string;
};

export type OrbinumClientConfig = OrbinumClientCommon &
    (
        | {
              substrateWs: string;
              papi?: never;
              connectTimeoutMs?: number;
              metadataCache?: MetadataCache;
              onSocketReopen?: () => void;
              substrateHttp?: never;
          }
        | {
              substrateWs?: never;
              papi: PolkadotClient;
              connectTimeoutMs?: never;
              metadataCache?: never;
              onSocketReopen?: never;
              substrateHttp?: string;
          }
    );
