import type { OrbinumClientConfig } from '../types';
import type { ClientProviderConfig } from './types';

/** The `OrbinumClient` config one attempt connects with, its socket-reopen hook and the genesis it must find given. */
export function connectConfigOf(
    config: ClientProviderConfig,
    connectTimeoutMs: number,
    onSocketReopen: () => void,
    expectedGenesis: string | undefined
): OrbinumClientConfig {
    const connectConfig: OrbinumClientConfig = {
        substrateWs: config.substrateWs,
        connectTimeoutMs,
    };
    if (config.evmRpc) connectConfig.evmRpc = config.evmRpc;
    if (config.evmRpcPeer) connectConfig.evmRpcPeer = config.evmRpcPeer;
    if (config.evmOverWs) connectConfig.evmOverWs = true;
    if (expectedGenesis !== undefined) connectConfig.expectedGenesis = expectedGenesis;
    if (config.metadataCache) connectConfig.metadataCache = config.metadataCache;
    connectConfig.onSocketReopen = onSocketReopen;
    return connectConfig;
}
