import type { MetadataCache } from '../../../substrate/metadata-cache';

/**
 * `evmRpc`, `evmRpcPeer` and `evmOverWs` are as in `OrbinumClientConfig`. `expectedGenesis`
 * pins the chain; without it, the genesis the first connection finds is pinned, so a
 * reconnect to a node serving another chain (a reset testnet, a host that now points
 * elsewhere) fails instead of signing for it.
 * Connection tuning; every field but `substrateWs` has a default, to override for a
 * network whose latency or stability differs from a normal browser-to-node link.
 * `connectTimeoutMs` bounds the handshake (8000); `metadataCache` keeps the runtime
 * metadata by code hash between connections. Probes go every `heartbeatIntervalMs`
 * (5000), each failing after `heartbeatTimeoutMs` (4000). `unresponsiveAfterMs`
 * (30000, tripled while a transaction is in flight) is how long probes must keep failing,
 * from the first failed one, before the client is torn down: a slow node is not a dead
 * one, and tearing down rejects every read and transaction in flight with "ChainHead
 * disjointed" though the socket was fine (a socket that really closes PAPI reopens, and
 * its own 30 s heartbeat catches one that dies silently). Reconnects start at
 * `reconnectBaseMs` (3000), doubling up to `reconnectMaxMs` (30000); the backoff resets
 * only after a connection stays live `stableAfterMs` (10000), so a flapping node does not
 * get hammered every base delay.
 */
export interface ClientProviderConfig {
    substrateWs: string;
    evmRpc?: string;
    evmRpcPeer?: string;
    evmOverWs?: boolean;
    connectTimeoutMs?: number;
    metadataCache?: MetadataCache;
    expectedGenesis?: string;
    heartbeatIntervalMs?: number;
    heartbeatTimeoutMs?: number;
    unresponsiveAfterMs?: number;
    reconnectBaseMs?: number;
    reconnectMaxMs?: number;
    stableAfterMs?: number;
}
