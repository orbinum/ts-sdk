import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
    ConnectionSupersededError,
    OrbinumClientProvider,
} from '../../../src/chain/client/provider';
import { OrbinumClient } from '../../../src/chain/client/orbinum-client';
import type { ConnectionStatus } from '../../../src/chain/client/provider';

/**
 * Tests for `OrbinumClientProvider`: `connect`, `getOrbinumClient`, `onStatusChange`,
 * `reset`, `rpcSend`, `evmRpc` and `evmRpcBatch`.
 *
 * `makeProvider`: the heartbeat interval and the reconnect delay are so large that
 * neither fires on its own during a test.
 */
vi.mock('../../../src/chain/client/orbinum-client', () => ({
    OrbinumClient: {
        connect: vi.fn(),
    },
}));

const GENESIS = '0x' + '11'.repeat(32);

function makeOrbinumClient(
    requestResult: unknown = { peers: 1 },
    genesis: string = GENESIS
): OrbinumClient {
    return {
        substrate: {
            request: vi.fn().mockResolvedValue(requestResult),
            chainGenesis: vi.fn().mockResolvedValue(genesis),
        },
        evm: null,
        destroy: vi.fn(),
    } as unknown as OrbinumClient;
}

function makeProvider(
    overrides: Partial<ConstructorParameters<typeof OrbinumClientProvider>[0]> = {}
): OrbinumClientProvider {
    return new OrbinumClientProvider({
        substrateWs: 'ws://localhost:9944',
        connectTimeoutMs: 100,
        heartbeatIntervalMs: 999_999,
        heartbeatTimeoutMs: 50,
        reconnectBaseMs: 999_999,
        reconnectMaxMs: 999_999,
        ...overrides,
    });
}

beforeEach(() => {
    vi.clearAllMocks();
});

describe('OrbinumClientProvider — initial state', () => {
    it('starts in "idle" status', () => {
        const provider = makeProvider();
        expect(provider.status).toBe<ConnectionStatus>('idle');
    });

    it('getOrbinumClient throws when idle', async () => {
        const provider = makeProvider();
        await expect(provider.getOrbinumClient()).rejects.toThrow("status 'idle'");
    });

    it('tryGetOrbinumClient returns null when idle', async () => {
        const provider = makeProvider();
        const result = await provider.tryGetOrbinumClient();
        expect(result).toBeNull();
    });
});

describe('OrbinumClientProvider.connect', () => {
    it('transitions to "connecting" and then "connected" on success', async () => {
        const orbClient = makeOrbinumClient();
        vi.mocked(OrbinumClient.connect).mockResolvedValue(orbClient);

        const provider = makeProvider();
        provider.connect();

        expect(provider.status).toBe<ConnectionStatus>('connecting');

        await Promise.resolve();
        await Promise.resolve();

        expect(provider.status).toBe<ConnectionStatus>('connected');
    });

    it('calling connect() twice (while connecting) is a no-op', async () => {
        const orbClient = makeOrbinumClient();
        vi.mocked(OrbinumClient.connect).mockResolvedValue(orbClient);

        const provider = makeProvider();
        provider.connect();
        provider.connect();

        await Promise.resolve();
        await Promise.resolve();

        expect(vi.mocked(OrbinumClient.connect)).toHaveBeenCalledTimes(1);
    });

    it('transitions through "disconnected" then "reconnecting" when OrbinumClient.connect rejects', async () => {
        vi.mocked(OrbinumClient.connect).mockRejectedValue(new Error('unreachable'));

        const statuses: ConnectionStatus[] = [];
        const provider = makeProvider();
        provider.onStatusChange((ev) => statuses.push(ev.status));
        provider.connect();

        await new Promise((r) => setTimeout(r, 10));

        expect(statuses).toContain('disconnected');
        expect(statuses).toContain('reconnecting');
    });

    it('includes error message in the status event on failure', async () => {
        vi.mocked(OrbinumClient.connect).mockRejectedValue(new Error('node down'));

        const statuses: Array<{ status: ConnectionStatus; error?: string }> = [];
        const provider = makeProvider();
        provider.onStatusChange((ev) => statuses.push(ev));
        provider.connect();

        await new Promise((r) => setTimeout(r, 10));

        const disconnectedEv = statuses.find((s) => s.status === 'disconnected');
        expect(disconnectedEv?.error).toBe('node down');
    });

    it('transitions to "disconnected" then "reconnecting" when connection times out', async () => {
        vi.mocked(OrbinumClient.connect).mockReturnValue(new Promise(() => {}));

        const statuses: ConnectionStatus[] = [];
        const provider = makeProvider({ connectTimeoutMs: 20 });
        provider.onStatusChange((ev) => statuses.push(ev.status));
        provider.connect();

        await new Promise((r) => setTimeout(r, 50));

        expect(statuses).toContain('disconnected');
        expect(statuses).toContain('reconnecting');
    });
});

describe('OrbinumClientProvider.getOrbinumClient', () => {
    it('returns the connected client', async () => {
        const orbClient = makeOrbinumClient();
        vi.mocked(OrbinumClient.connect).mockResolvedValue(orbClient);

        const provider = makeProvider();
        provider.connect();

        await Promise.resolve();
        await Promise.resolve();

        const result = await provider.getOrbinumClient();
        expect(result).toBe(orbClient);
    });

    it('awaits the connecting promise if still connecting', async () => {
        const orbClient = makeOrbinumClient();
        vi.mocked(OrbinumClient.connect).mockResolvedValue(orbClient);

        const provider = makeProvider();
        provider.connect();

        const resultPromise = provider.getOrbinumClient();

        await Promise.resolve();
        await Promise.resolve();

        const result = await resultPromise;
        expect(result).toBe(orbClient);
    });
});

describe('OrbinumClientProvider.onStatusChange', () => {
    it('notifies listener on each status transition', async () => {
        const orbClient = makeOrbinumClient();
        vi.mocked(OrbinumClient.connect).mockResolvedValue(orbClient);

        const statuses: ConnectionStatus[] = [];
        const provider = makeProvider();
        provider.onStatusChange((ev) => statuses.push(ev.status));
        provider.connect();

        await Promise.resolve();
        await Promise.resolve();

        expect(statuses).toContain('connecting');
        expect(statuses).toContain('connected');
    });

    it('returned unsubscribe function stops further events', async () => {
        const orbClient = makeOrbinumClient();
        vi.mocked(OrbinumClient.connect).mockResolvedValue(orbClient);

        const statuses: ConnectionStatus[] = [];
        const provider = makeProvider();
        const unsub = provider.onStatusChange((ev) => statuses.push(ev.status));

        unsub();
        provider.connect();

        await Promise.resolve();
        await Promise.resolve();

        expect(statuses).toHaveLength(0);
    });

    it('listener errors do not break the provider', async () => {
        const orbClient = makeOrbinumClient();
        vi.mocked(OrbinumClient.connect).mockResolvedValue(orbClient);

        const provider = makeProvider();
        provider.onStatusChange(() => {
            throw new Error('listener error');
        });
        provider.connect();

        await Promise.resolve();
        await Promise.resolve();

        expect(provider.status).toBe<ConnectionStatus>('connected');
    });
});

describe('OrbinumClientProvider: a socket that reopens on its own', () => {
    const reopen = () =>
        (
            vi.mocked(OrbinumClient.connect).mock.calls.at(-1)![0] as { onSocketReopen: () => void }
        ).onSocketReopen();

    it("tells listeners 'connected' again, marked resumed, without changing the status", async () => {
        vi.mocked(OrbinumClient.connect).mockResolvedValue(makeOrbinumClient());
        const provider = makeProvider();
        const events: unknown[] = [];
        provider.onStatusChange((ev) => events.push(ev));
        provider.connect();
        await provider.getOrbinumClient();
        events.length = 0;

        reopen();
        expect(events).toEqual([{ status: 'connected', resumed: true }]);
        expect(provider.status).toBe<ConnectionStatus>('connected');
    });

    it('stays quiet for a client no longer in use', async () => {
        vi.mocked(OrbinumClient.connect).mockResolvedValue(makeOrbinumClient());
        const provider = makeProvider();
        provider.connect();
        await provider.getOrbinumClient();
        const events: unknown[] = [];
        provider.onStatusChange((ev) => events.push(ev));

        provider.reset();
        events.length = 0;
        reopen();
        expect(events).toEqual([]);
    });
});

describe('OrbinumClientProvider.reset', () => {
    async function connectProvider(): Promise<{
        provider: OrbinumClientProvider;
        client: OrbinumClient;
    }> {
        const orbClient = makeOrbinumClient();
        vi.mocked(OrbinumClient.connect).mockResolvedValue(orbClient);
        const provider = makeProvider();
        provider.connect();
        await Promise.resolve();
        await Promise.resolve();
        return { provider, client: orbClient };
    }

    it('stops heartbeat and resets to "idle"', async () => {
        const { provider } = await connectProvider();
        provider.reset();
        expect(provider.status).toBe<ConnectionStatus>('idle');
    });

    it('calls destroy on the active client', async () => {
        const { provider, client } = await connectProvider();
        provider.reset();
        expect(client.destroy).toHaveBeenCalledOnce();
    });
});

describe('OrbinumClientProvider.rpcSend', () => {
    it('delegates to substrate.request', async () => {
        const orbClient = makeOrbinumClient('orb-node');
        vi.mocked(OrbinumClient.connect).mockResolvedValue(orbClient);

        const provider = makeProvider();
        provider.connect();
        await Promise.resolve();
        await Promise.resolve();

        const result = await provider.rpcSend<string>('system_name', []);

        expect(result).toBe('orb-node');
        expect(orbClient.substrate.request).toHaveBeenCalledWith('system_name', []);
    });
});

describe('OrbinumClientProvider.evmRpc', () => {
    it('throws when EVM is not configured', async () => {
        const orbClient = makeOrbinumClient();
        vi.mocked(OrbinumClient.connect).mockResolvedValue(orbClient);

        const provider = makeProvider();
        provider.connect();
        await Promise.resolve();
        await Promise.resolve();

        await expect(provider.evmRpc('eth_chainId', [])).rejects.toThrow('EVM RPC not configured');
    });

    it('delegates to evm.request when EVM is configured', async () => {
        const evmMock = { request: vi.fn().mockResolvedValue('0x15') };
        const orbClient = {
            ...makeOrbinumClient(),
            evm: evmMock,
        } as unknown as OrbinumClient;
        vi.mocked(OrbinumClient.connect).mockResolvedValue(orbClient);

        const provider = makeProvider();
        provider.connect();
        await Promise.resolve();
        await Promise.resolve();

        const result = await provider.evmRpc<string>('eth_chainId', []);

        expect(result).toBe('0x15');
        expect(evmMock.request).toHaveBeenCalledWith('eth_chainId', []);
    });
});

describe('OrbinumClientProvider.evmRpcBatch', () => {
    it('throws when EVM is not configured', async () => {
        const orbClient = makeOrbinumClient();
        vi.mocked(OrbinumClient.connect).mockResolvedValue(orbClient);

        const provider = makeProvider();
        provider.connect();
        await Promise.resolve();
        await Promise.resolve();

        await expect(provider.evmRpcBatch([{ method: 'eth_chainId' }])).rejects.toThrow(
            'EVM RPC not configured'
        );
    });

    it('delegates batch to evm.batchRequest', async () => {
        const evmMock = { batchRequest: vi.fn().mockResolvedValue(['0x15', '0x1']) };
        const orbClient = {
            ...makeOrbinumClient(),
            evm: evmMock,
        } as unknown as OrbinumClient;
        vi.mocked(OrbinumClient.connect).mockResolvedValue(orbClient);

        const provider = makeProvider();
        provider.connect();
        await Promise.resolve();
        await Promise.resolve();

        const result = await provider.evmRpcBatch([
            { method: 'eth_chainId' },
            { method: 'eth_blockNumber' },
        ]);

        expect(result).toEqual(['0x15', '0x1']);
        expect(evmMock.batchRequest).toHaveBeenCalledWith([
            { method: 'eth_chainId' },
            { method: 'eth_blockNumber' },
        ]);
    });
});

describe('OrbinumClientProvider — flapping backoff', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });
    afterEach(() => {
        vi.useRealTimers();
    });

    it('does not reset backoff on a connect shorter than stableAfterMs', async () => {
        const orbClient = makeOrbinumClient({ peers: 1 });
        vi.mocked(OrbinumClient.connect).mockResolvedValue(orbClient);

        const provider = makeProvider({
            reconnectBaseMs: 1_000,
            reconnectMaxMs: 60_000,
            stableAfterMs: 10_000,
            heartbeatIntervalMs: 500,
            heartbeatTimeoutMs: 100,
            unresponsiveAfterMs: 0,
        });

        const setTimeoutSpy = vi.spyOn(globalThis, 'setTimeout');
        const reconnectDelays: number[] = [];
        const record = () => {
            for (const call of setTimeoutSpy.mock.calls) {
                const d = call[1] as number;
                if (d >= 500 && d !== 500 && d !== 10_000) reconnectDelays.push(d);
            }
            setTimeoutSpy.mockClear();
        };

        provider.connect();
        await vi.advanceTimersByTimeAsync(1);
        expect(provider.status).toBe<ConnectionStatus>('connected');

        (orbClient.substrate.request as ReturnType<typeof vi.fn>).mockRejectedValue(
            new Error('down')
        );

        for (let i = 0; i < 3; i++) {
            record();
            await vi.advanceTimersByTimeAsync(600);
            record();
            (orbClient.substrate.request as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
                peers: 1,
            });
            await vi.advanceTimersByTimeAsync(60_000);
        }

        record();
        expect(reconnectDelays.length).toBeGreaterThan(0);
        const maxDelay = Math.max(...reconnectDelays);
        expect(maxDelay).toBeGreaterThan(1_000);

        provider.reset();
        setTimeoutSpy.mockRestore();
    });
});

describe('OrbinumClientProvider — connect timeout cleanup', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });
    afterEach(() => {
        vi.useRealTimers();
    });

    it('passes its connectTimeoutMs down to OrbinumClient.connect', async () => {
        vi.mocked(OrbinumClient.connect).mockResolvedValue(makeOrbinumClient());
        const provider = makeProvider({ connectTimeoutMs: 123 });
        provider.connect();

        expect(OrbinumClient.connect).toHaveBeenCalledWith(
            expect.objectContaining({ connectTimeoutMs: 123 })
        );

        await vi.advanceTimersByTimeAsync(1);
        provider.reset();
    });

    it('destroys a client that resolves after the outer timeout', async () => {
        const lateClient = makeOrbinumClient();
        vi.mocked(OrbinumClient.connect).mockImplementation(
            () => new Promise((resolve) => setTimeout(() => resolve(lateClient), 200))
        );
        const provider = makeProvider({ connectTimeoutMs: 100 });
        provider.connect();

        await vi.advanceTimersByTimeAsync(150);
        expect(provider.status).toBe<ConnectionStatus>('reconnecting');
        expect(lateClient.destroy).not.toHaveBeenCalled();

        await vi.advanceTimersByTimeAsync(100);
        expect(lateClient.destroy).toHaveBeenCalledTimes(1);

        provider.reset();
    });

    it('does not destroy anything when the inner connect rejects after the outer timeout', async () => {
        vi.mocked(OrbinumClient.connect).mockImplementation(
            () =>
                new Promise((_, reject) =>
                    setTimeout(() => reject(new Error('inner timeout')), 200)
                )
        );
        const provider = makeProvider({ connectTimeoutMs: 100 });
        provider.connect();

        await vi.advanceTimersByTimeAsync(300);
        expect(provider.status).toBe<ConnectionStatus>('reconnecting');

        provider.reset();
    });
});

describe('OrbinumClientProvider — heartbeat probe tolerance', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });
    afterEach(() => {
        vi.useRealTimers();
    });

    const HEARTBEAT_MS = 500;
    const UNRESPONSIVE_MS = 2_000;

    async function connectProvider(orbClient: OrbinumClient): Promise<OrbinumClientProvider> {
        vi.mocked(OrbinumClient.connect).mockResolvedValue(orbClient);
        const provider = makeProvider({
            heartbeatIntervalMs: HEARTBEAT_MS,
            heartbeatTimeoutMs: 100,
            unresponsiveAfterMs: UNRESPONSIVE_MS,
        });
        provider.connect();
        await vi.advanceTimersByTimeAsync(1);
        expect(provider.status).toBe<ConnectionStatus>('connected');
        return provider;
    }

    const request = (c: OrbinumClient) => c.substrate.request as ReturnType<typeof vi.fn>;

    it('a single failed probe does NOT tear down the client', async () => {
        const orbClient = makeOrbinumClient();
        const provider = await connectProvider(orbClient);

        request(orbClient).mockRejectedValueOnce(new Error('blip')).mockResolvedValue({ peers: 1 });

        await vi.advanceTimersByTimeAsync(HEARTBEAT_MS * 3);
        expect(provider.status).toBe<ConnectionStatus>('connected');
        expect(orbClient.destroy).not.toHaveBeenCalled();

        provider.reset();
    });

    it('rides out a node that stalls for less than unresponsiveAfterMs', async () => {
        const orbClient = makeOrbinumClient();
        const provider = await connectProvider(orbClient);

        request(orbClient).mockImplementation(() => new Promise(() => {}));
        await vi.advanceTimersByTimeAsync(UNRESPONSIVE_MS - HEARTBEAT_MS);
        request(orbClient).mockResolvedValue({ peers: 1 });
        await vi.advanceTimersByTimeAsync(UNRESPONSIVE_MS * 2);

        expect(provider.status).toBe<ConnectionStatus>('connected');
        expect(orbClient.destroy).not.toHaveBeenCalled();

        provider.reset();
    });

    it('does not send a probe while the last one is still pending', async () => {
        const orbClient = makeOrbinumClient();
        request(orbClient).mockImplementation(() => new Promise(() => {}));
        vi.mocked(OrbinumClient.connect).mockResolvedValue(orbClient);
        const provider = makeProvider({
            heartbeatIntervalMs: HEARTBEAT_MS,
            heartbeatTimeoutMs: HEARTBEAT_MS * 4,
        });
        provider.connect();
        await vi.advanceTimersByTimeAsync(HEARTBEAT_MS * 4);

        expect(request(orbClient)).toHaveBeenCalledTimes(1);

        provider.reset();
    });

    it('tears down once probes have failed for unresponsiveAfterMs with no tx in flight', async () => {
        const orbClient = makeOrbinumClient();
        const provider = await connectProvider(orbClient);

        request(orbClient).mockRejectedValue(new Error('down'));

        await vi.advanceTimersByTimeAsync(UNRESPONSIVE_MS);
        expect(provider.status).toBe<ConnectionStatus>('connected');

        await vi.advanceTimersByTimeAsync(HEARTBEAT_MS + 10);
        expect(provider.status).not.toBe<ConnectionStatus>('connected');
        expect(orbClient.destroy).toHaveBeenCalledTimes(1);

        provider.reset();
    });

    it('tolerates three times as long while a tx is in flight', async () => {
        const orbClient = makeOrbinumClient();
        (orbClient.substrate as unknown as { hasInflightTx: boolean }).hasInflightTx = true;
        const provider = await connectProvider(orbClient);

        request(orbClient).mockRejectedValue(new Error('node busy verifying zk proof'));

        await vi.advanceTimersByTimeAsync(UNRESPONSIVE_MS * 3);
        expect(provider.status).toBe<ConnectionStatus>('connected');
        expect(orbClient.destroy).not.toHaveBeenCalled();

        await vi.advanceTimersByTimeAsync(HEARTBEAT_MS + 10);
        expect(provider.status).not.toBe<ConnectionStatus>('connected');
        expect(orbClient.destroy).toHaveBeenCalledTimes(1);

        provider.reset();
    });
});

describe('OrbinumClientProvider — reset while an attempt is in flight', () => {
    it('destroys the late client and never comes back connected with it', async () => {
        let land!: (c: OrbinumClient) => void;
        const late = makeOrbinumClient();
        vi.mocked(OrbinumClient.connect).mockReturnValueOnce(
            new Promise<OrbinumClient>((resolve) => (land = resolve))
        );
        const provider = makeProvider({ connectTimeoutMs: 10_000 });
        const statuses: ConnectionStatus[] = [];
        provider.onStatusChange((e) => statuses.push(e.status));
        provider.connect();
        const waiting = provider.getOrbinumClient();
        provider.reset();
        land(late);
        await expect(waiting).rejects.toBeInstanceOf(ConnectionSupersededError);
        await new Promise((r) => setTimeout(r, 0));
        expect(late.destroy).toHaveBeenCalled();
        expect(provider.status).toBe<ConnectionStatus>('idle');
        expect(statuses).not.toContain('connected');
        await expect(provider.getOrbinumClient()).rejects.toThrow("status 'idle'");
    });

    it('a stale attempt does not disturb a newer one', async () => {
        let landStale!: (c: OrbinumClient) => void;
        const stale = makeOrbinumClient();
        const fresh = makeOrbinumClient();
        vi.mocked(OrbinumClient.connect)
            .mockReturnValueOnce(new Promise<OrbinumClient>((resolve) => (landStale = resolve)))
            .mockResolvedValueOnce(fresh);
        const provider = makeProvider({ connectTimeoutMs: 10_000 });
        provider.connect();
        provider.reset();
        provider.connect();
        expect(await provider.getOrbinumClient()).toBe(fresh);
        landStale(stale);
        await new Promise((r) => setTimeout(r, 0));
        expect(stale.destroy).toHaveBeenCalled();
        expect(provider.status).toBe<ConnectionStatus>('connected');
        expect(await provider.getOrbinumClient()).toBe(fresh);
    });

    it('a listener that asks for the client on "connecting" awaits this attempt', async () => {
        const client = makeOrbinumClient();
        vi.mocked(OrbinumClient.connect).mockResolvedValueOnce(client);
        const provider = makeProvider();
        let asked: Promise<OrbinumClient> | null = null;
        provider.onStatusChange((e) => {
            if (e.status === 'connecting') asked = provider.getOrbinumClient();
        });
        provider.connect();
        expect(await asked).toBe(client);
        expect(OrbinumClient.connect).toHaveBeenCalledTimes(1);
    });

    it('passes the metadata cache to each connection', async () => {
        vi.mocked(OrbinumClient.connect).mockResolvedValueOnce(makeOrbinumClient());
        const metadataCache = { get: async () => null, set: () => {} };
        const provider = makeProvider({ metadataCache });
        provider.connect();
        await provider.getOrbinumClient();
        expect(vi.mocked(OrbinumClient.connect).mock.calls[0]![0]).toMatchObject({ metadataCache });
    });

    it('pins the genesis the first connection found for every later one', async () => {
        vi.mocked(OrbinumClient.connect).mockResolvedValueOnce(makeOrbinumClient());
        const provider = makeProvider();
        provider.connect();
        await provider.getOrbinumClient();
        expect(vi.mocked(OrbinumClient.connect).mock.calls[0]![0].expectedGenesis).toBeUndefined();
        provider.reset();
        vi.mocked(OrbinumClient.connect).mockResolvedValueOnce(makeOrbinumClient());
        provider.connect();
        await provider.getOrbinumClient();
        expect(vi.mocked(OrbinumClient.connect).mock.calls[1]![0]).toMatchObject({
            expectedGenesis: GENESIS,
        });
    });

    it('connects with the expectedGenesis it is given', async () => {
        vi.mocked(OrbinumClient.connect).mockResolvedValueOnce(makeOrbinumClient());
        const expectedGenesis = '0x' + '22'.repeat(32);
        const provider = makeProvider({ expectedGenesis });
        provider.connect();
        await provider.getOrbinumClient();
        expect(vi.mocked(OrbinumClient.connect).mock.calls[0]![0]).toMatchObject({
            expectedGenesis,
        });
    });
});

describe('OrbinumClientProvider — reset from status listeners', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });
    afterEach(() => {
        vi.useRealTimers();
    });

    it.each(['connected', 'disconnected', 'reconnecting'] as const)(
        'stays idle without pending timers after reset on %s',
        async (target) => {
            const client = makeOrbinumClient();
            vi.mocked(client.substrate.request).mockRejectedValue(new Error('offline'));
            vi.mocked(OrbinumClient.connect).mockResolvedValue(client);
            const provider = makeProvider({ heartbeatIntervalMs: 500, unresponsiveAfterMs: 0 });
            provider.onStatusChange(({ status }) => {
                if (status === target) provider.reset();
            });

            provider.connect();
            await vi.advanceTimersByTimeAsync(500);

            expect(provider.status).toBe('idle');
            expect(client.destroy).toHaveBeenCalledTimes(1);
            expect(vi.getTimerCount()).toBe(0);
        }
    );
});
