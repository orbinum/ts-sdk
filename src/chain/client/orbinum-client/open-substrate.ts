import { SubstrateClient } from '../../substrate/client';
import { assertSupportedRuntime } from '../runtime-guard';
import type { OrbinumClientConfig } from '../types';

/**
 * The Substrate transport `config` asks for, checked to run `MIN_SPEC_VERSION` or
 * later (destroyed and rethrown otherwise): an adopted `papi` client skips the
 * handshake, already connected, but not the runtime check; otherwise a WebSocket is
 * opened, failing after `connectTimeoutMs` (15000).
 */
export async function openSubstrate(config: OrbinumClientConfig): Promise<SubstrateClient> {
    const substrate = config.papi
        ? SubstrateClient.adopt(config.papi, config.substrateHttp, config.expectedGenesis)
        : await SubstrateClient.connect(config.substrateWs, config.connectTimeoutMs ?? 15_000, {
              metadataCache: config.metadataCache,
              onSocketReopen: config.onSocketReopen,
              expectedGenesis: config.expectedGenesis,
          });
    try {
        await assertSupportedRuntime(substrate);
    } catch (e) {
        substrate.destroy();
        throw e;
    }
    return substrate;
}
