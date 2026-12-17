/** The provider's timings, every default applied. */
export type ProviderSettings = {
    connectTimeoutMs: number;
    heartbeatIntervalMs: number;
    heartbeatTimeoutMs: number;
    unresponsiveAfterMs: number;
    reconnectBaseMs: number;
    reconnectMaxMs: number;
    stableAfterMs: number;
};
