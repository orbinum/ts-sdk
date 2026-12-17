import type { ClientProviderConfig, ProviderSettings } from './types';

/** `config`'s timings with their defaults: 8 s handshake, 5 s probes failing after 4 s, 30 s unresponsive, 3–30 s backoff, 10 s to stable. */
export function providerSettings(config: ClientProviderConfig): ProviderSettings {
    return {
        connectTimeoutMs: config.connectTimeoutMs ?? 8_000,
        heartbeatIntervalMs: config.heartbeatIntervalMs ?? 5_000,
        heartbeatTimeoutMs: config.heartbeatTimeoutMs ?? 4_000,
        unresponsiveAfterMs: config.unresponsiveAfterMs ?? 30_000,
        reconnectBaseMs: config.reconnectBaseMs ?? 3_000,
        reconnectMaxMs: config.reconnectMaxMs ?? 30_000,
        stableAfterMs: config.stableAfterMs ?? 10_000,
    };
}
