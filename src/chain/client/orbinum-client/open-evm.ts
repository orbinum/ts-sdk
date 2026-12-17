import { EvmClient } from '../../evm';
import type { SubstrateClient } from '../../substrate/client';
import type { OrbinumClientConfig } from '../types';

/**
 * The EVM client `config` asks for, null without `evmRpc`. With `evmOverWs` its single
 * calls ride `substrate`'s WebSocket, which serves `eth_*` too; batches stay on `evmRpc`.
 */
export function openEvm(config: OrbinumClientConfig, substrate: SubstrateClient): EvmClient | null {
    if (!config.evmRpc) return null;
    const send = config.evmOverWs
        ? (method: string, params: unknown[]) => substrate.request(method, params)
        : undefined;
    return new EvmClient(config.evmRpc, config.evmRpcPeer, send);
}
