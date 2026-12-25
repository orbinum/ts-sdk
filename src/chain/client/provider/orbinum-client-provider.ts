import { urlOrigin } from '../../../foundation';
import { OrbinumClient } from '../orbinum-client';
import { connectConfigOf } from './connect-config-of';
import { ConnectionSupersededError } from './connection-superseded-error';
import { notifyListeners } from './notify-listeners';
import { probeClient } from './probe-client';
import { providerSettings } from './provider-settings';
import { reconnectDelay } from './reconnect-delay';
import type {
    ClientProviderConfig,
    ConnectionStatus,
    ProviderSettings,
    StatusChangeEvent,
    StatusListener,
} from './types';

/**
 * Manages one `OrbinumClient`'s lifecycle: heartbeat monitoring, exponential-backoff
 * reconnection and status events; one per application. `connect()` is a no-op unless
 * idle, so a second call cannot open a second connection; `reset()` returns to idle,
 * dropping the client, any pending reconnect and any attempt in flight (an attempt that
 * lands after a reset is stale, and its client is destroyed instead of adopted).
 *
 * A connect races `connectTimeoutMs`, and the loser is destroyed: a timed-out connect
 * is not cancelled by PAPI, and a client that succeeds later would belong to nobody and
 * reconnect forever. The heartbeat probes every `heartbeatIntervalMs` and tears the
 * client down once probes have failed for `unresponsiveAfterMs` straight, measured in
 * time, not probes (a node stalling 15 s answers again on its own); a pending probe is
 * not doubled, and with a transaction in flight the node may stay unresponsive three
 * times longer, since an unsigned spend makes it CPU-bound on proof verification, which
 * is exactly when probes time out. The backoff resets only after `stableAfterMs` live.
 *
 * Every connection after the first must find the chain it found (or `expectedGenesis`):
 * a node serving another chain is refused like a dead one, and nothing is signed for it.
 *
 * `getOrbinumClient()` returns the live client or the attempt in flight, and throws when
 * there is neither, deliberately not waiting out a backoff that could last 30 s;
 * `tryGetOrbinumClient()` returns null instead. `rpcSend`, `rpcBatch`, `evmRpc` and
 * `evmRpcBatch` call through the current client (the EVM ones throw without `evmRpc`).
 *
 *     const provider = new OrbinumClientProvider({ substrateWs: 'ws://localhost:9944' });
 *     provider.connect();
 *     const client = await provider.getOrbinumClient();
 */
const INFLIGHT_TOLERANCE_FACTOR = 3;

export class OrbinumClientProvider {
    private readonly config: ClientProviderConfig;
    private readonly settings: ProviderSettings;
    private _status: ConnectionStatus = 'idle';
    private _orbinumClient: OrbinumClient | null = null;
    private _connectingPromise: Promise<OrbinumClient> | null = null;
    private _generation = 0;
    private _heartbeatTimer: ReturnType<typeof setInterval> | null = null;
    private _reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    private _stableTimer: ReturnType<typeof setTimeout> | null = null;
    private _reconnectAttempt = 0;
    private _listeners: Set<StatusListener> = new Set();
    private _genesis: string | undefined;

    constructor(config: ClientProviderConfig) {
        this.config = config;
        this._genesis = config.expectedGenesis;
        this.settings = providerSettings(config);
    }

    get status(): ConnectionStatus {
        return this._status;
    }

    private setStatus(status: ConnectionStatus, error?: string): void {
        this._status = status;
        this.emit({ status, ...(error ? { error } : {}) });
    }

    private emit(event: StatusChangeEvent): void {
        notifyListeners(this._listeners, event);
    }

    onStatusChange(listener: StatusListener): () => void {
        this._listeners.add(listener);
        return () => {
            this._listeners.delete(listener);
        };
    }

    connect(): void {
        if (this._status !== 'idle') return;
        this.startConnectAttempt();
    }

    reset(): void {
        this._generation++;
        this.cancelReconnect();
        this.teardownClient();
        this._reconnectAttempt = 0;
        this.setStatus('idle');
    }

    private startConnectAttempt(): void {
        const generation = this._generation;
        this._connectingPromise = this.attemptConnect(generation);
        this._connectingPromise.catch(() => {
            if (generation === this._generation && this._status !== 'idle')
                this.scheduleReconnect();
        });
        this.setStatus('connecting');
    }

    private async attemptConnect(generation: number): Promise<OrbinumClient> {
        const { connectTimeoutMs } = this.settings;
        let timeoutId: ReturnType<typeof setTimeout> | null = null;
        let orphanClient: OrbinumClient | null = null;

        const timeoutPromise = new Promise<never>((_, reject) => {
            timeoutId = setTimeout(
                () =>
                    reject(
                        new Error(
                            `Node unavailable — could not connect to ${urlOrigin(this.config.substrateWs)} within ${connectTimeoutMs / 1000}s`
                        )
                    ),
                connectTimeoutMs
            );
        });

        let clientPromise: Promise<OrbinumClient> | null = null;
        let own: OrbinumClient | null = null;
        try {
            const connectConfig = connectConfigOf(
                this.config,
                connectTimeoutMs,
                () => {
                    if (own && this._orbinumClient === own && this._status === 'connected')
                        this.emit({ status: 'connected', resumed: true });
                },
                this._genesis
            );
            clientPromise = OrbinumClient.connect(connectConfig);
            const client = await Promise.race([clientPromise, timeoutPromise]);
            orphanClient = client;

            clearTimeout(timeoutId!);
            if (generation !== this._generation) throw new ConnectionSupersededError();
            orphanClient = null;
            if (this._genesis === undefined) {
                client.substrate.chainGenesis().then(
                    (genesis) => {
                        this._genesis ??= genesis;
                    },
                    () => undefined
                );
            }

            this._orbinumClient = client;
            own = client;
            this._connectingPromise = null;
            this.startHeartbeat();
            this.startStableTimer();
            this.setStatus('connected');

            return client;
        } catch (err) {
            clearTimeout(timeoutId!);
            if (orphanClient) {
                try {
                    orphanClient.destroy();
                } catch {
                    orphanClient = null;
                }
            } else if (clientPromise) {
                clientPromise.then(
                    (c) => {
                        try {
                            c.destroy();
                        } catch {
                            return;
                        }
                    },
                    () => undefined
                );
            }
            if (err instanceof ConnectionSupersededError || generation !== this._generation)
                throw err;
            this._connectingPromise = null;
            this.setStatus(
                'disconnected',
                err instanceof Error ? err.message : 'Connection failed'
            );
            throw err;
        }
    }

    private startHeartbeat(): void {
        this.stopHeartbeat();
        const { heartbeatIntervalMs, heartbeatTimeoutMs, unresponsiveAfterMs } = this.settings;
        let probing = false;
        let failingSince: number | null = null;
        this._heartbeatTimer = setInterval(async () => {
            const client = this._orbinumClient;
            if (this._status !== 'connected' || !client || probing) return;
            probing = true;
            const sentAt = Date.now();
            const alive = await probeClient(this._orbinumClient, heartbeatTimeoutMs);
            probing = false;
            if (this._status !== 'connected' || this._orbinumClient !== client) return;
            if (alive) {
                failingSince = null;
                return;
            }
            failingSince ??= sentAt;
            const limit = client.substrate.hasInflightTx
                ? unresponsiveAfterMs * INFLIGHT_TOLERANCE_FACTOR
                : unresponsiveAfterMs;
            if (Date.now() - failingSince >= limit) {
                const generation = this._generation;
                this.setStatus('disconnected', 'Node is unreachable');
                // A listener may have reset the provider and started a new attempt.
                if (generation !== this._generation) return;
                this.teardownClient();
                this.scheduleReconnect();
            }
        }, heartbeatIntervalMs);
    }

    private stopHeartbeat(): void {
        if (this._heartbeatTimer) {
            clearInterval(this._heartbeatTimer);
            this._heartbeatTimer = null;
        }
    }

    private startStableTimer(): void {
        this.stopStableTimer();
        this._stableTimer = setTimeout(() => {
            this._stableTimer = null;
            if (this._status === 'connected') this._reconnectAttempt = 0;
        }, this.settings.stableAfterMs);
    }

    private stopStableTimer(): void {
        if (this._stableTimer) {
            clearTimeout(this._stableTimer);
            this._stableTimer = null;
        }
    }

    private scheduleReconnect(): void {
        if (this._reconnectTimer) clearTimeout(this._reconnectTimer);
        const delay = reconnectDelay(
            this._reconnectAttempt,
            this.settings.reconnectBaseMs,
            this.settings.reconnectMaxMs
        );
        this._reconnectAttempt++;
        this._reconnectTimer = setTimeout(() => {
            this._reconnectTimer = null;
            if (this._status !== 'idle') this.startConnectAttempt();
        }, delay);
        this.setStatus('reconnecting');
    }

    private cancelReconnect(): void {
        if (this._reconnectTimer) {
            clearTimeout(this._reconnectTimer);
            this._reconnectTimer = null;
        }
    }

    private teardownClient(): void {
        this.stopHeartbeat();
        this.stopStableTimer();
        try {
            this._orbinumClient?.destroy();
        } catch {
            this._orbinumClient = null;
        }
        this._orbinumClient = null;
        this._connectingPromise = null;
    }

    async getOrbinumClient(): Promise<OrbinumClient> {
        if (this._orbinumClient) return this._orbinumClient;
        if (this._connectingPromise) return this._connectingPromise;
        throw new Error(`OrbinumClientProvider: cannot get client in status '${this._status}'`);
    }

    async tryGetOrbinumClient(): Promise<OrbinumClient | null> {
        try {
            return await this.getOrbinumClient();
        } catch {
            return null;
        }
    }

    async rpcSend<T>(method: string, params: unknown[] = []): Promise<T> {
        const client = await this.getOrbinumClient();
        return client.substrate.request<T>(method, params);
    }

    async rpcBatch<T extends unknown[]>(
        calls: Array<{ method: string; params?: unknown[] }>
    ): Promise<T> {
        const client = await this.getOrbinumClient();
        return client.substrate.batchRequest<T>(calls);
    }

    async evmRpc<T>(method: string, params: unknown[] = []): Promise<T> {
        const client = await this.getOrbinumClient();
        if (!client.evm) throw new Error('EVM RPC not configured');
        return client.evm.request<T>(method, params);
    }

    async evmRpcBatch<T extends unknown[]>(
        calls: Array<{ method: string; params?: unknown[] }>
    ): Promise<T> {
        const client = await this.getOrbinumClient();
        if (!client.evm) throw new Error('EVM RPC not configured');
        return client.evm.batchRequest<T>(calls);
    }
}
