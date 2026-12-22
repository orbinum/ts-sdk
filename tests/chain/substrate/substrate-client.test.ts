import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { SubstrateClient } from '../../../src/chain/substrate/client';
import { buildDataProxy, toEventRecords } from '../../../src/chain/substrate/reads/events';

/**
 * Tests for `SubstrateClient`: `connect`, `request`, `batchRequest`, `getChainInfo`,
 * `getHealth`, `getNodeVersion`, `getGenesisHash`, `polkadotClient`, `blocks$`,
 * `getBlockHeader` and more; also toEventRecords and buildDataProxy. The connection
 * timeout case uses a `system_name` probe that never resolves.
 */

vi.mock('polkadot-api/ws', () => ({
    getWsProvider: vi.fn().mockReturnValue('mock-provider'),
    WsEvent: { CONNECTING: 'CONNECTING', CONNECTED: 'CONNECTED', ERROR: 'ERROR', CLOSE: 'CLOSE' },
}));

vi.mock('polkadot-api', () => ({
    createClient: vi.fn(),
    Binary: {
        fromHex: vi.fn((h: string) => ({ _tag: 'Binary', hex: h })),
    },
}));

vi.mock('@polkadot-api/metadata-builders', () => ({
    getDynamicBuilder: vi.fn(),
    getLookupFn: vi.fn(),
}));

vi.mock('@polkadot-api/tx-utils', () => ({
    getExtrinsicDecoder: vi.fn().mockReturnValue('ext-decoder'),
}));

vi.mock('@polkadot-api/substrate-bindings', async (importOriginal) => ({
    ...(await importOriginal<object>()),
    decAnyMetadata: vi.fn(),
    unifyMetadata: vi.fn(),
    AccountId: vi.fn().mockReturnValue({
        dec: vi.fn().mockReturnValue('5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY'),
    }),
}));

import { createClient } from 'polkadot-api';
import { getWsProvider } from 'polkadot-api/ws';
import { getDynamicBuilder, getLookupFn } from '@polkadot-api/metadata-builders';
import { decAnyMetadata, unifyMetadata } from '@polkadot-api/substrate-bindings';
import type { EventRecord } from '../../../src/chain/substrate/types/index';

type MockPapi = {
    _request: ReturnType<typeof vi.fn>;
    getMetadata: ReturnType<typeof vi.fn>;
    getUnsafeApi: ReturnType<typeof vi.fn>;
    submit: ReturnType<typeof vi.fn>;
    submitAndWatch: ReturnType<typeof vi.fn>;
    destroy: ReturnType<typeof vi.fn>;
    getBlockHeader?: ReturnType<typeof vi.fn>;
    blocks$?: unknown;
};

const GENESIS = '0x' + 'ab'.repeat(32);

function makeMockPapi(overrides: Partial<MockPapi> = {}): MockPapi {
    return {
        _request: vi.fn(async (method: string) =>
            method === 'chain_getBlockHash' ? GENESIS : 'orbinum'
        ),
        getMetadata: vi.fn().mockResolvedValue(new Uint8Array([1, 2, 3, 4])),
        getUnsafeApi: vi.fn().mockReturnValue({}),
        submit: vi.fn(),
        submitAndWatch: vi.fn(),
        destroy: vi.fn(),
        ...overrides,
    };
}

function makeBuilderMock(decResult: unknown[] = []) {
    const dec = vi.fn().mockReturnValue(decResult);
    const enc = vi
        .fn()
        .mockReturnValue('0x26aa394eea5630e07c48ae0c9558cef780d41e5e16056765bc8461851072c9d7');
    const buildStorage = vi.fn().mockReturnValue({ keys: { enc }, value: { dec } });
    const builder = { buildStorage };
    vi.mocked(getDynamicBuilder).mockReturnValue(builder as never);
    vi.mocked(getLookupFn).mockReturnValue((() => {}) as never);
    vi.mocked(decAnyMetadata).mockReturnValue({} as never);
    vi.mocked(unifyMetadata).mockReturnValue({} as never);
    return { builder, buildStorage, enc, dec };
}

async function makeClient(papiOverrides: Partial<MockPapi> = {}): Promise<{
    client: SubstrateClient;
    papi: MockPapi;
}> {
    const papi = makeMockPapi(papiOverrides);
    vi.mocked(createClient).mockReturnValue(papi as never);
    const client = await SubstrateClient.connect('ws://localhost:9944');
    return { client, papi };
}

const FINALIZED = { txHash: '0xabc', ok: true, block: { hash: '0xblock', number: 5 } };

beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getWsProvider).mockReturnValue('mock-provider' as never);
});

describe('SubstrateClient.connect', () => {
    it('returns a SubstrateClient instance on successful connection', async () => {
        const { client } = await makeClient();
        expect(client).toBeInstanceOf(SubstrateClient);
    });

    it('calls getWsProvider with the provided wsUrl and a ws-level heartbeat', async () => {
        await makeClient();
        expect(vi.mocked(getWsProvider)).toHaveBeenCalledWith(
            'ws://localhost:9944',
            expect.objectContaining({ heartbeatTimeout: expect.any(Number) })
        );
    });

    it('gives the socket as long to open as the whole connect, not the PAPI default of 5 s', async () => {
        await SubstrateClient.connect('ws://localhost:9944', 12_000);
        expect(vi.mocked(getWsProvider)).toHaveBeenLastCalledWith(
            'ws://localhost:9944',
            expect.objectContaining({ timeout: 12_000 })
        );
    });

    it('reports each time the socket reopens after the first open, and only then', async () => {
        const onSocketReopen = vi.fn();
        await SubstrateClient.connect('ws://localhost:9944', 1_000, { onSocketReopen });
        const { onStatusChanged } = vi.mocked(getWsProvider).mock.calls.at(-1)![1] as {
            onStatusChanged: (s: { type: string }) => void;
        };
        onStatusChanged({ type: 'CONNECTING' });
        onStatusChanged({ type: 'CONNECTED' });
        expect(onSocketReopen).not.toHaveBeenCalled();

        onStatusChanged({ type: 'CLOSE' });
        onStatusChanged({ type: 'CONNECTING' });
        onStatusChanged({ type: 'CONNECTED' });
        onStatusChanged({ type: 'CLOSE' });
        onStatusChanged({ type: 'CONNECTED' });
        expect(onSocketReopen).toHaveBeenCalledTimes(2);
    });

    it('calls createClient with the provider', async () => {
        await makeClient();
        expect(vi.mocked(createClient)).toHaveBeenCalledWith('mock-provider', {});
    });

    it('hands createClient the metadata cache hooks when given one', async () => {
        vi.mocked(createClient).mockClear();
        const metadataCache = { get: async () => new Uint8Array([7]), set: () => {} };
        await SubstrateClient.connect('ws://localhost:9944', 1_000, { metadataCache }).catch(
            () => {}
        );
        const options = vi.mocked(createClient).mock.calls.at(-1)![1] as {
            getMetadata: (h: string) => Promise<Uint8Array | null>;
        };
        expect(await options.getMetadata('0xaa')).toEqual(new Uint8Array([7]));
    });

    it('performs a system_name probe to verify connectivity', async () => {
        const { papi } = await makeClient();
        expect(papi._request).toHaveBeenCalledWith('system_name', []);
    });

    it('throws on connection timeout', async () => {
        const hangingPapi = makeMockPapi({
            _request: vi.fn().mockReturnValue(new Promise(() => {})),
        });
        vi.mocked(createClient).mockReturnValue(hangingPapi as never);

        await expect(SubstrateClient.connect('ws://localhost', 1)).rejects.toThrow(
            'Connection timeout (1ms) to ws://localhost'
        );
    });

    it('timeout message includes wsUrl and duration', async () => {
        const hangingPapi = makeMockPapi({
            _request: vi.fn().mockReturnValue(new Promise(() => {})),
        });
        vi.mocked(createClient).mockReturnValue(hangingPapi as never);

        await expect(SubstrateClient.connect('ws://my-node.example.com', 1)).rejects.toThrow(
            'ws://my-node.example.com'
        );
    });
});

describe('SubstrateClient.request', () => {
    it('delegates to _papi._request with method and params', async () => {
        const { client, papi } = await makeClient();
        papi._request.mockResolvedValueOnce({ foo: 'bar' });
        const result = await client.request<{ foo: string }>('custom_method', ['arg1', 2]);
        expect(papi._request).toHaveBeenCalledWith('custom_method', ['arg1', 2]);
        expect(result).toEqual({ foo: 'bar' });
    });

    it('defaults params to empty array', async () => {
        const { client, papi } = await makeClient();
        papi._request.mockResolvedValueOnce(null);
        await client.request('no_params_method');
        expect(papi._request).toHaveBeenCalledWith('no_params_method', []);
    });

    it('propagates RPC errors', async () => {
        const { client, papi } = await makeClient();
        papi._request.mockRejectedValueOnce(new Error('RPC failure'));
        await expect(client.request('broken_method')).rejects.toThrow('RPC failure');
    });

    it('returns the typed result directly', async () => {
        const { client, papi } = await makeClient();
        const expected = [1, 2, 3];
        papi._request.mockResolvedValueOnce(expected);
        const result = await client.request<number[]>('list_method');
        expect(result).toBe(expected);
    });
});

describe('SubstrateClient.batchRequest', () => {
    afterEach(() => vi.unstubAllGlobals());

    it('POSTs the batch to the HTTP URL derived from the WS URL', async () => {
        const { client } = await makeClient();
        const fetchMock = vi.fn().mockResolvedValue({
            ok: true,
            json: async () => [
                { jsonrpc: '2.0', id: 0, result: '0xh1' },
                { jsonrpc: '2.0', id: 1, result: '0xh2' },
            ],
        });
        vi.stubGlobal('fetch', fetchMock);

        const out = await client.batchRequest<string[]>([
            { method: 'chain_getBlockHash', params: [1] },
            { method: 'chain_getBlockHash', params: [2] },
        ]);

        expect(out).toEqual(['0xh1', '0xh2']);
        expect(fetchMock.mock.calls[0]![0]).toBe('http://localhost:9944');
    });

    it('returns [] for an empty batch without calling fetch', async () => {
        const { client } = await makeClient();
        const fetchMock = vi.fn();
        vi.stubGlobal('fetch', fetchMock);
        expect(await client.batchRequest([])).toEqual([]);
        expect(fetchMock).not.toHaveBeenCalled();
    });
});

describe('SubstrateClient.getChainInfo', () => {
    it('returns name, version, ss58Prefix, symbol and decimals from parallel RPC calls', async () => {
        const { client, papi } = await makeClient();
        papi._request
            .mockResolvedValueOnce('Orbinum Testnet')
            .mockResolvedValueOnce({
                specName: 'orbinum',
                specVersion: 10042,
                implName: 'orbinum',
                ss58Prefix: 10,
            })
            .mockResolvedValueOnce({ tokenSymbol: 'ORB', tokenDecimals: 18 });

        expect(await client.getChainInfo()).toEqual({
            name: 'Orbinum Testnet',
            version: '10042',
            ss58Prefix: 10,
            symbol: 'ORB',
            decimals: 18,
        });
    });

    it('defaults ss58Prefix to 42 when absent', async () => {
        const { client, papi } = await makeClient();
        papi._request
            .mockResolvedValueOnce('TestNet')
            .mockResolvedValueOnce({ specName: 'test', specVersion: 1, implName: 'test' })
            .mockResolvedValueOnce({});

        expect((await client.getChainInfo()).ss58Prefix).toBe(42);
    });

    it('handles array tokenSymbol and tokenDecimals', async () => {
        const { client, papi } = await makeClient();
        papi._request
            .mockResolvedValueOnce('Multi Token Chain')
            .mockResolvedValueOnce({
                specName: 'multi',
                specVersion: 5,
                implName: 'multi',
                ss58Prefix: 42,
            })
            .mockResolvedValueOnce({ tokenSymbol: ['ORB', 'DOT'], tokenDecimals: [18, 10] });

        const info = await client.getChainInfo();
        expect(info.symbol).toBe('ORB');
        expect(info.decimals).toBe(18);
    });

    it('defaults symbol to ORB and decimals to 18 when properties absent', async () => {
        const { client, papi } = await makeClient();
        papi._request
            .mockResolvedValueOnce('NoProps Chain')
            .mockResolvedValueOnce({
                specName: 'noprops',
                specVersion: 1,
                implName: 'noprops',
                ss58Prefix: 42,
            })
            .mockResolvedValueOnce({});

        const info = await client.getChainInfo();
        expect(info.symbol).toBe('ORB');
        expect(info.decimals).toBe(18);
    });
});

describe('SubstrateClient.getHealth', () => {
    it('returns the raw health object', async () => {
        const health = { peers: 5, isSyncing: false, shouldHavePeers: true };
        const { client, papi } = await makeClient();
        papi._request.mockResolvedValueOnce(health);

        expect(await client.getHealth()).toEqual(health);
    });
});

describe('SubstrateClient.getNodeVersion', () => {
    it('returns the version string', async () => {
        const { client, papi } = await makeClient();
        papi._request.mockResolvedValueOnce('0.9.42-dev');

        expect(await client.getNodeVersion()).toBe('0.9.42-dev');
    });
});

describe('SubstrateClient.getGenesisHash', () => {
    it('returns the genesis hash hex', async () => {
        const hash = '0x' + 'a'.repeat(64);
        const { client, papi } = await makeClient();
        papi._request.mockResolvedValueOnce(hash);

        expect(await client.getGenesisHash()).toBe(hash);
    });
});

describe('SubstrateClient.polkadotClient', () => {
    it('returns the underlying PolkadotClient (_papi)', async () => {
        const { client, papi } = await makeClient();
        expect(client.polkadotClient).toBe(papi);
    });
});

describe('SubstrateClient.blocks$', () => {
    it('delegates blocks$ to the underlying PolkadotClient', async () => {
        const fakeBlocks$ = { subscribe: vi.fn() };
        const { client, papi } = await makeClient();
        (papi as unknown as Record<string, unknown>)['blocks$'] = fakeBlocks$;
        expect(client.blocks$).toBe(fakeBlocks$);
    });
});

describe('SubstrateClient.getBlockHeader', () => {
    it('delegates getBlockHeader to the underlying PolkadotClient', async () => {
        const fakeHeader = { number: 42, hash: '0xabc', parent: '0x000' };
        const mockGetBlockHeader = vi.fn().mockResolvedValue(fakeHeader);
        const { client, papi } = await makeClient();
        (papi as unknown as Record<string, unknown>)['getBlockHeader'] = mockGetBlockHeader;
        const result = await client.getBlockHeader('best');
        expect(mockGetBlockHeader).toHaveBeenCalledWith('best');
        expect(result).toBe(fakeHeader);
    });
});

describe('SubstrateClient.unsafe', () => {
    it('returns the result of _papi.getUnsafeApi()', async () => {
        const unsafeApi = { tx: { shieldedPool: {} } };
        const { client, papi } = await makeClient({
            getUnsafeApi: vi.fn().mockReturnValue(unsafeApi),
        });
        expect(client.unsafe).toBe(unsafeApi);
        expect(papi.getUnsafeApi).toHaveBeenCalled();
    });

    it('calls getUnsafeApi on each access', async () => {
        const { client, papi } = await makeClient({
            getUnsafeApi: vi.fn().mockReturnValue({}),
        });
        void client.unsafe;
        void client.unsafe;
        expect(papi.getUnsafeApi).toHaveBeenCalledTimes(2);
    });
});

describe('SubstrateClient.signAndSubmit', () => {
    it('refuses call data that decodes to a shielded-pool spend, before signing', async () => {
        const mockTx = {
            decodedCall: { type: 'ShieldedPool', value: { type: 'unshield', value: {} } },
            createAndSubmit: vi.fn(),
        };
        const unsafeApi = { txFromCallData: vi.fn().mockResolvedValue(mockTx) };
        const { client } = await makeClient({
            getUnsafeApi: vi.fn().mockReturnValue(unsafeApi),
        });

        await expect(client.signAndSubmit(new Uint8Array([1]), {} as never)).rejects.toThrow(
            /submitted unsigned/
        );
        expect(mockTx.createAndSubmit).not.toHaveBeenCalled();
    });
});

describe('SubstrateClient.txFromCallData', () => {
    it('calls unsafeApi.txFromCallData with the callData directly', async () => {
        const mockTx = { createAndSubmit: vi.fn() };
        const unsafeApi = { txFromCallData: vi.fn().mockResolvedValue(mockTx) };
        const { client } = await makeClient({
            getUnsafeApi: vi.fn().mockReturnValue(unsafeApi),
        });

        const callData = new Uint8Array([0x01, 0x02, 0x03]);
        await client.txFromCallData(callData);

        expect(unsafeApi.txFromCallData).toHaveBeenCalledWith(callData);
    });

    it('calls unsafeApi.txFromCallData with the Binary result', async () => {
        const mockTx = { createAndSubmit: vi.fn() };
        const unsafeApi = { txFromCallData: vi.fn().mockResolvedValue(mockTx) };
        const { client } = await makeClient({
            getUnsafeApi: vi.fn().mockReturnValue(unsafeApi),
        });

        const callData = new Uint8Array([0xab]);
        await client.txFromCallData(callData);

        expect(unsafeApi.txFromCallData).toHaveBeenCalled();
    });

    it('returns the tx object from UnsafeApi', async () => {
        const mockTx = { createAndSubmit: vi.fn() };
        const unsafeApi = { txFromCallData: vi.fn().mockResolvedValue(mockTx) };
        const { client } = await makeClient({
            getUnsafeApi: vi.fn().mockReturnValue(unsafeApi),
        });

        const tx = await client.txFromCallData(new Uint8Array([0x01]));
        expect(tx).toBe(mockTx);
    });
});

describe('SubstrateClient.submit', () => {
    it('calls _papi.submit with the signed hex', async () => {
        const { client, papi } = await makeClient({
            submit: vi.fn().mockResolvedValue(FINALIZED),
        });
        await client.submit('0xsignedtx');
        expect(papi.submit).toHaveBeenCalledWith(
            expect.objectContaining({ _tag: 'Binary', hex: '0xsignedtx' })
        );
    });

    it('returns the TxFinalizedPayload from _papi.submit', async () => {
        const { client } = await makeClient({
            submit: vi.fn().mockResolvedValue(FINALIZED),
        });
        const result = await client.submit('0xsigned');
        expect(result).toBe(FINALIZED);
    });

    it('propagates errors from _papi.submit', async () => {
        const { client } = await makeClient({
            submit: vi.fn().mockRejectedValue(new Error('submit failed')),
        });
        await expect(client.submit('0xbad')).rejects.toThrow('submit failed');
    });
});

describe('SubstrateClient.submitAndWatch', () => {
    it('calls _papi.submitAndWatch with the signed hex', async () => {
        const obs = { subscribe: vi.fn() };
        const { client, papi } = await makeClient({
            submitAndWatch: vi.fn().mockReturnValue(obs),
        });
        client.submitAndWatch('0xsignedtx');
        expect(papi.submitAndWatch).toHaveBeenCalledWith(
            expect.objectContaining({ _tag: 'Binary', hex: '0xsignedtx' })
        );
    });

    it('returns the Observable from _papi.submitAndWatch', async () => {
        const obs = { subscribe: vi.fn() };
        const { client } = await makeClient({
            submitAndWatch: vi.fn().mockReturnValue(obs),
        });
        const result = client.submitAndWatch('0xsigned');
        expect(result).toBe(obs);
    });
});

describe('SubstrateClient chain pinning', () => {
    it('refuses at connect a node serving another chain than expectedGenesis', async () => {
        const papi = makeMockPapi();
        vi.mocked(createClient).mockReturnValue(papi as never);
        await expect(
            SubstrateClient.connect('ws://localhost:9944', 1_000, {
                expectedGenesis: '0x' + 'cd'.repeat(32),
            })
        ).rejects.toThrow(/another chain/);
        expect(papi.destroy).toHaveBeenCalled();
    });

    it('pins the node genesis, lowercase, read once', async () => {
        const papi = makeMockPapi();
        vi.mocked(createClient).mockReturnValue(papi as never);
        const client = await SubstrateClient.connect('ws://localhost:9944', 1_000, {
            expectedGenesis: GENESIS.toUpperCase().replace('0X', '0x'),
        });
        expect(await client.chainGenesis()).toBe(GENESIS);
        await client.chainGenesis();
        const reads = papi._request.mock.calls.filter(([m]) => m === 'chain_getBlockHash');
        expect(reads).toHaveLength(1);
    });

    it('refuses a node that answers no genesis hash, and asks again next time', async () => {
        const papi = makeMockPapi({ _request: vi.fn().mockResolvedValue(null) });
        const client = SubstrateClient.adopt(papi as never);
        await expect(client.chainGenesis()).rejects.toThrow(/genesis hash/);
        papi._request.mockResolvedValue(GENESIS);
        expect(await client.chainGenesis()).toBe(GENESIS);
    });
});

describe('SubstrateClient.signAndSubmit', () => {
    it('builds the tx from callData and signs+submits with the signer', async () => {
        const mockSignAndSubmit = vi.fn().mockResolvedValue(FINALIZED);
        const mockTx = { createAndSubmit: mockSignAndSubmit };
        const unsafeApi = { txFromCallData: vi.fn().mockResolvedValue(mockTx) };
        const { client } = await makeClient({
            getUnsafeApi: vi.fn().mockReturnValue(unsafeApi),
        });

        const inner = Object.assign(vi.fn().mockResolvedValue('0xsigned'), {
            publicKey: new Uint8Array(32),
        });
        await client.signAndSubmit(new Uint8Array([0x01, 0x02]), inner as never);

        expect(unsafeApi.txFromCallData).toHaveBeenCalled();
        const guarded = mockSignAndSubmit.mock.calls[0]![0];
        expect(guarded.publicKey).toBe(inner.publicKey);
        const payload = (genesisHash: string) => ({ context: { genesisHash } });
        await guarded(payload(GENESIS.toUpperCase().replace('0X', '0x')), {}, {}, false);
        expect(inner).toHaveBeenCalledTimes(1);
        await expect(async () =>
            guarded(payload('0x' + 'cd'.repeat(32)), {}, {}, false)
        ).rejects.toThrow(/another chain/);
        expect(inner).toHaveBeenCalledTimes(1);
    });

    it('returns the TxFinalizedPayload', async () => {
        const mockSignAndSubmit = vi.fn().mockResolvedValue(FINALIZED);
        const mockTx = { createAndSubmit: mockSignAndSubmit };
        const unsafeApi = { txFromCallData: vi.fn().mockResolvedValue(mockTx) };
        const { client } = await makeClient({
            getUnsafeApi: vi.fn().mockReturnValue(unsafeApi),
        });

        const result = await client.signAndSubmit(new Uint8Array([0x01]), {} as never);
        expect(result).toBe(FINALIZED);
    });

    it('propagates errors from createAndSubmit', async () => {
        const mockSignAndSubmit = vi.fn().mockRejectedValue(new Error('sign failed'));
        const mockTx = { createAndSubmit: mockSignAndSubmit };
        const unsafeApi = { txFromCallData: vi.fn().mockResolvedValue(mockTx) };
        const { client } = await makeClient({
            getUnsafeApi: vi.fn().mockReturnValue(unsafeApi),
        });

        await expect(client.signAndSubmit(new Uint8Array([0x01]), {} as never)).rejects.toThrow(
            'sign failed'
        );
    });
});

describe('SubstrateClient.destroy', () => {
    it('calls _papi.destroy()', async () => {
        const { client, papi } = await makeClient();
        client.destroy();
        expect(papi.destroy).toHaveBeenCalledTimes(1);
    });

    it('can be called multiple times without error', async () => {
        const { client } = await makeClient();
        expect(() => {
            client.destroy();
            client.destroy();
        }).not.toThrow();
    });
});

function makeRawEvent(
    phaseType: string,
    phaseValue: number | undefined,
    eventType: string,
    methodType: string,
    dataValue: unknown
) {
    return {
        phase: { type: phaseType, value: phaseValue },
        event: { type: eventType, value: { type: methodType, value: dataValue } },
    };
}

const FAKE_SCALE_HEX = '0x0000' as `0x${string}`;

describe('SubstrateClient.queryBlockEvents', () => {
    const BLOCK_HASH = '0xdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeefdeadbeef';

    function nodeRpc(papi: MockPapi, events: string | null = FAKE_SCALE_HEX, spec = 17) {
        papi._request.mockImplementation((method: string) => {
            if (method === 'state_getRuntimeVersion') return Promise.resolve({ specVersion: spec });
            if (method === 'state_getMetadata') return Promise.resolve('0x6d657461');
            if (method === 'state_getStorage') return Promise.resolve(events);
            return Promise.resolve(null);
        });
    }

    it('returns an array of EventRecord on success', async () => {
        makeBuilderMock([
            makeRawEvent('ApplyExtrinsic', 1, 'ShieldedPool', 'Shielded', { amount: 1000n }),
        ]);
        const { client, papi } = await makeClient();
        nodeRpc(papi);

        const result = await client.queryBlockEvents(BLOCK_HASH);

        expect(result).not.toBeNull();
        expect(result).toHaveLength(1);
        expect(result![0]!.event.section).toBe('shieldedPool');
        expect(result![0]!.event.method).toBe('Shielded');
    });

    it('calls state_getStorage with the encoded key and blockHash', async () => {
        const { enc } = makeBuilderMock([]);
        const { client, papi } = await makeClient();
        nodeRpc(papi);

        await client.queryBlockEvents(BLOCK_HASH);

        expect(papi._request).toHaveBeenCalledWith('state_getStorage', [
            enc.mock.results[0]?.value,
            BLOCK_HASH,
        ]);
    });

    it('calls buildStorage with "System" and "Events"', async () => {
        const { buildStorage } = makeBuilderMock([]);
        const { client, papi } = await makeClient();
        nodeRpc(papi);

        await client.queryBlockEvents(BLOCK_HASH);

        expect(buildStorage).toHaveBeenCalledWith('System', 'Events');
    });

    it('returns null when state_getStorage returns null', async () => {
        makeBuilderMock([]);
        const { client, papi } = await makeClient();
        nodeRpc(papi, null);

        expect(await client.queryBlockEvents(BLOCK_HASH)).toBeNull();
    });

    it('returns null when the metadata cannot be fetched, and retries next time', async () => {
        makeBuilderMock([]);
        const { client, papi } = await makeClient();
        nodeRpc(papi);
        papi._request.mockImplementationOnce(() => Promise.resolve({ specVersion: 17 }));
        papi._request.mockImplementationOnce(() => Promise.reject(new Error('unavailable')));

        expect(await client.queryBlockEvents(BLOCK_HASH)).toBeNull();
        expect(await client.queryBlockEvents(BLOCK_HASH)).toEqual([]);
    });

    it('returns null when state_getStorage RPC rejects', async () => {
        makeBuilderMock([]);
        const { client, papi } = await makeClient();
        nodeRpc(papi);
        papi._request.mockImplementation((method: string) =>
            method === 'state_getStorage'
                ? Promise.reject(new Error('RPC error'))
                : Promise.resolve(method === 'state_getRuntimeVersion' ? { specVersion: 17 } : '0x')
        );

        expect(await client.queryBlockEvents(BLOCK_HASH)).toBeNull();
    });

    it('returns null when decode throws', async () => {
        const { dec } = makeBuilderMock([]);
        const { client, papi } = await makeClient();
        nodeRpc(papi);
        dec.mockImplementationOnce(() => {
            throw new Error('bad SCALE');
        });

        expect(await client.queryBlockEvents(BLOCK_HASH)).toBeNull();
    });

    it('returns empty array when decoded block has no events', async () => {
        makeBuilderMock([]);
        const { client, papi } = await makeClient();
        nodeRpc(papi);

        expect(await client.queryBlockEvents(BLOCK_HASH)).toEqual([]);
    });

    it("decodes with the block's own runtime metadata, not the connected one", async () => {
        makeBuilderMock([]);
        const { client, papi } = await makeClient();
        nodeRpc(papi);

        await client.queryBlockEvents(BLOCK_HASH);

        expect(papi._request).toHaveBeenCalledWith('state_getRuntimeVersion', [BLOCK_HASH]);
        expect(papi._request).toHaveBeenCalledWith('state_getMetadata', [BLOCK_HASH]);
        expect(papi.getMetadata).not.toHaveBeenCalled();
    });

    it('fetches the metadata once per runtime, and the version once per block', async () => {
        makeBuilderMock([]);
        const { client, papi } = await makeClient();
        nodeRpc(papi);
        const OTHER = '0x' + '11'.repeat(32);

        await client.queryBlockEvents(BLOCK_HASH);
        await client.queryBlockEvents(BLOCK_HASH);
        await client.queryBlockEvents(OTHER);

        const calls = (m: string) => papi._request.mock.calls.filter(([x]) => x === m).length;
        expect(calls('state_getRuntimeVersion')).toBe(2);
        expect(calls('state_getMetadata')).toBe(1);
    });

    it('fetches the metadata once when two blocks of a new runtime arrive together', async () => {
        makeBuilderMock([]);
        const { client, papi } = await makeClient();
        nodeRpc(papi);

        await Promise.all([
            client.queryBlockEvents(BLOCK_HASH),
            client.queryBlockEvents('0x' + '33'.repeat(32)),
        ]);

        const calls = papi._request.mock.calls.filter(([x]) => x === 'state_getMetadata');
        expect(calls).toHaveLength(1);
    });

    it('fetches new metadata for a block under another runtime', async () => {
        makeBuilderMock([]);
        const { client, papi } = await makeClient();
        nodeRpc(papi, FAKE_SCALE_HEX, 16);
        await client.queryBlockEvents(BLOCK_HASH);
        nodeRpc(papi, FAKE_SCALE_HEX, 17);
        await client.queryBlockEvents('0x' + '22'.repeat(32));

        const calls = papi._request.mock.calls.filter(([x]) => x === 'state_getMetadata');
        expect(calls).toHaveLength(2);
    });

    it('decodes multi-event blocks correctly', async () => {
        makeBuilderMock([
            makeRawEvent('ApplyExtrinsic', 0, 'System', 'ExtrinsicSuccess', {}),
            makeRawEvent('ApplyExtrinsic', 1, 'Balances', 'Transfer', { amount: 500n }),
            makeRawEvent('ApplyExtrinsic', 1, 'System', 'ExtrinsicSuccess', {}),
        ]);
        const { client, papi } = await makeClient();
        nodeRpc(papi);

        const result = await client.queryBlockEvents(BLOCK_HASH);

        expect(result).toHaveLength(3);
        expect(result![1]!.event.section).toBe('balances');
        expect(result![1]!.event.method).toBe('Transfer');
    });
});

describe('SubstrateClient.getExtrinsicDecoder', () => {
    it("builds the decoder from the block's runtime when given a hash", async () => {
        makeBuilderMock([]);
        const { client, papi } = await makeClient();
        papi._request.mockImplementation((method: string) =>
            Promise.resolve(method === 'state_getRuntimeVersion' ? { specVersion: 17 } : '0x6d65')
        );

        expect(await client.getExtrinsicDecoder('0x' + 'ab'.repeat(32))).toBe('ext-decoder');
        expect(papi.getMetadata).not.toHaveBeenCalled();
    });

    it('keeps the connected runtime without a hash', async () => {
        const { client, papi } = await makeClient();
        await client.getExtrinsicDecoder();
        expect(papi.getMetadata).toHaveBeenCalledWith('best');
    });
});

describe('toEventRecords', () => {
    it('maps ApplyExtrinsic phase correctly', () => {
        const raw = [makeRawEvent('ApplyExtrinsic', 3, 'ShieldedPool', 'Shielded', {})];
        const rec = toEventRecords(raw)[0]!;

        expect(rec.phase.isApplyExtrinsic).toBe(true);
        expect(rec.phase.asApplyExtrinsic.toNumber()).toBe(3);
        expect(rec.phase.asApplyExtrinsic.toString()).toBe('3');
        expect(rec.phase.asApplyExtrinsic.eq(3)).toBe(true);
        expect(rec.phase.asApplyExtrinsic.eq(0)).toBe(false);
    });

    it('maps non-ApplyExtrinsic phase correctly (Initialization)', () => {
        const raw = [makeRawEvent('Initialization', undefined, 'System', 'NewAccount', {})];
        const rec = toEventRecords(raw)[0]!;

        expect(rec.phase.isApplyExtrinsic).toBe(false);
        expect(rec.phase.asApplyExtrinsic.toNumber()).toBe(0);
    });

    it('lowercases the first char of event.type to form section', () => {
        const raw = [makeRawEvent('ApplyExtrinsic', 0, 'ShieldedPool', 'Shielded', {})];
        const rec = toEventRecords(raw)[0]!;
        expect(rec.event.section).toBe('shieldedPool');
    });

    it('preserves the method name as-is', () => {
        const raw = [makeRawEvent('ApplyExtrinsic', 0, 'ShieldedPool', 'Unshielded', {})];
        const rec = toEventRecords(raw)[0]!;
        expect(rec.event.method).toBe('Unshielded');
    });

    it('section stays unchanged when already lowercase', () => {
        const raw = [makeRawEvent('ApplyExtrinsic', 0, 'system', 'ExtrinsicFailed', {})];
        const rec = toEventRecords(raw)[0]!;
        expect(rec.event.section).toBe('system');
    });

    it('skips malformed entries without throwing', () => {
        const malformed = [null, undefined, {}, { phase: null }];
        const result = toEventRecords(malformed as unknown[]);
        expect(result).toEqual([]);
    });

    it('returns an empty array for an empty input', () => {
        expect(toEventRecords([])).toEqual([]);
    });

    it('skips malformed entries but keeps valid ones', () => {
        const mixed = [
            makeRawEvent('ApplyExtrinsic', 0, 'System', 'ExtrinsicSuccess', {}),
            null,
            makeRawEvent('ApplyExtrinsic', 1, 'Balances', 'Transfer', {}),
        ];
        const result = toEventRecords(mixed as unknown[]);
        expect(result).toHaveLength(2);
        expect(result[0]!.event.section).toBe('system');
        expect(result[1]!.event.section).toBe('balances');
    });

    it('asApplyExtrinsic.eq is index-specific per record', () => {
        const raw = [
            makeRawEvent('ApplyExtrinsic', 2, 'System', 'ExtrinsicSuccess', {}),
            makeRawEvent('ApplyExtrinsic', 5, 'ShieldedPool', 'Shielded', {}),
        ];
        const [r0, r1] = toEventRecords(raw) as [EventRecord, EventRecord];
        expect(r0.phase.asApplyExtrinsic.eq(2)).toBe(true);
        expect(r0.phase.asApplyExtrinsic.eq(5)).toBe(false);
        expect(r1.phase.asApplyExtrinsic.eq(5)).toBe(true);
        expect(r1.phase.asApplyExtrinsic.eq(2)).toBe(false);
    });
});

describe('buildDataProxy', () => {
    it('wraps an array as an array-like with element accessors', () => {
        const proxy = buildDataProxy([42n, 'hello']);
        expect(proxy.length).toBe(2);
        expect(proxy[0]!.toString()).toBe('42');
        expect(proxy[1]!.toString()).toBe('hello');
    });

    it('wraps an object using Object.values', () => {
        const proxy = buildDataProxy({ amount: 1000n, who: 'alice' });
        expect(proxy.length).toBe(2);
        expect(proxy[0]!.toString()).toBe('1000');
        expect(proxy[1]!.toString()).toBe('alice');
    });

    it('wraps a scalar value (non-array, non-object) as length-1', () => {
        const proxy = buildDataProxy(999n);
        expect(proxy.length).toBe(1);
        expect(proxy[0]!.toString()).toBe('999');
    });

    it('toJSON on the proxy returns the jsonified value', () => {
        const proxy = buildDataProxy({ amount: 500n });
        const json = proxy.toJSON() as Record<string, unknown>;
        expect(json).toBeDefined();
        expect(typeof json).toBe('object');
    });

    it('toHuman returns the same as toJSON', () => {
        const proxy = buildDataProxy([100n]);
        expect(proxy.toHuman()).toEqual(proxy.toJSON());
    });

    it('bigint values serialize to string via toString()', () => {
        const proxy = buildDataProxy([1_000_000_000_000n]);
        expect(proxy[0]!.toString()).toBe('1000000000000');
    });

    it('toJSON serializes bigint as string', () => {
        const proxy = buildDataProxy([999n]);
        const json = proxy.toJSON() as unknown[];
        expect(json[0]!).toBe('999');
    });

    it('null value is wrapped as scalar', () => {
        const proxy = buildDataProxy(null);
        expect(proxy.length).toBe(1);
    });

    it('element toJSON/toHuman are callable', () => {
        const proxy = buildDataProxy(['value']);
        expect(() => proxy[0]!.toJSON()).not.toThrow();
        expect(() => proxy[0]!.toHuman()).not.toThrow();
    });

    it('serializes an object with asHex() by calling asHex — not returning {}', () => {
        const binary = { asHex: () => '0xdeadbeef' };
        const proxy = buildDataProxy([binary]);
        const json = proxy.toJSON() as unknown[];
        expect(json[0]).toBe('0xdeadbeef');
    });

    it('toJSON of a Binary element returns the hex string from asHex()', () => {
        const binary = { asHex: () => '0x1234567890abcdef1234567890abcdef12345678' };
        const proxy = buildDataProxy([binary]);
        const json = proxy.toJSON() as unknown[];
        expect(json[0]).toBe('0x1234567890abcdef1234567890abcdef12345678');
    });

    it('falls through to object traversal when asHex() throws', () => {
        const broken = {
            asHex: () => {
                throw new Error('broken');
            },
            field: 'value',
        };
        const proxy = buildDataProxy([broken]);
        const json = proxy.toJSON() as { field: string }[];
        expect(json[0]).toMatchObject({ field: 'value' });
    });

    it('serializes Uint8Array with 0x prefix in toJSON', () => {
        const bytes = new Uint8Array([0xab, 0xcd, 0xef]);
        const proxy = buildDataProxy([bytes]);
        const json = proxy.toJSON() as string[];
        expect(json[0]).toBe('0xabcdef');
    });

    it('Uint8Array with a single zero byte produces 0x00', () => {
        const proxy = buildDataProxy([new Uint8Array([0x00])]);
        const json = proxy.toJSON() as string[];
        expect(json[0]).toBe('0x00');
    });

    it('handles positional [from, to, txHash] array of Binary objects (ethereum.Executed)', () => {
        const binaryFrom = { asHex: () => '0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa' };
        const binaryTo = { asHex: () => '0xbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb' };
        const binaryTxHash = { asHex: () => '0x' + 'cc'.repeat(32) };

        const proxy = buildDataProxy([binaryFrom, binaryTo, binaryTxHash]);
        const json = proxy.toJSON() as string[];

        expect(json[0]).toBe('0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa');
        expect(json[1]).toBe('0xbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb');
        expect(json[2]).toBe('0x' + 'cc'.repeat(32));
    });

    it('handles named { from, to, transactionHash } object of Binary objects (ethereum.Executed)', () => {
        const proxy = buildDataProxy({
            from: { asHex: () => '0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa' },
            to: { asHex: () => '0xbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb' },
            transactionHash: { asHex: () => '0x' + 'cc'.repeat(32) },
        });
        const json = proxy.toJSON() as Record<string, unknown>;
        const topJson = json as unknown;
        expect(JSON.stringify(topJson)).toContain('0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa');
        expect(JSON.stringify(topJson)).toContain('0xbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb');
        expect(JSON.stringify(topJson)).toContain('0x' + 'cc'.repeat(32));
    });

    it('nested Binary inside object is recursively serialized via asHex()', () => {
        const inner = { asHex: () => '0xdeadbeef' };
        const proxy = buildDataProxy([{ nested: inner, label: 'test' }]);
        const json = proxy.toJSON() as { nested: string; label: string }[];
        expect(json[0]!.nested).toBe('0xdeadbeef');
        expect(json[0]!.label).toBe('test');
    });

    it('plain string is preserved as-is through jsonifyValue', () => {
        const proxy = buildDataProxy(['0xplainstring']);
        const json = proxy.toJSON() as string[];
        expect(json[0]).toBe('0xplainstring');
    });
});

const VALID_HASH = '0x' + 'ab'.repeat(32);
const ZERO_HASH = '0x' + '00'.repeat(32);

describe('SubstrateClient.getBlockHash', () => {
    it('returns hash string for a valid block number', async () => {
        const { client, papi } = await makeClient();
        papi._request.mockImplementation((method: string) => {
            if (method === 'chain_getBlockHash') return Promise.resolve(VALID_HASH);
            return Promise.resolve('orbinum');
        });
        expect(await client.getBlockHash(100)).toBe(VALID_HASH);
    });

    it('calls chain_getBlockHash with the provided block number', async () => {
        const { client, papi } = await makeClient();
        papi._request.mockImplementation((method: string) => {
            if (method === 'chain_getBlockHash') return Promise.resolve(VALID_HASH);
            return Promise.resolve('orbinum');
        });
        await client.getBlockHash(42);
        expect(papi._request).toHaveBeenCalledWith('chain_getBlockHash', [42]);
    });

    it('returns null for all-zero hash', async () => {
        const { client, papi } = await makeClient();
        papi._request.mockImplementation((method: string) => {
            if (method === 'chain_getBlockHash') return Promise.resolve(ZERO_HASH);
            return Promise.resolve('orbinum');
        });
        expect(await client.getBlockHash(9999)).toBeNull();
    });

    it('returns null for empty hash response', async () => {
        const { client, papi } = await makeClient();
        papi._request.mockImplementation((method: string) => {
            if (method === 'chain_getBlockHash') return Promise.resolve('');
            return Promise.resolve('orbinum');
        });
        expect(await client.getBlockHash(1)).toBeNull();
    });
});

const BLOCK_HEADER = {
    parentHash: '0x' + '00'.repeat(32),
    number: '0x64',
    stateRoot: '0x' + '11'.repeat(32),
    extrinsicsRoot: '0x' + '22'.repeat(32),
    digest: { logs: [] as string[] },
};

describe('SubstrateClient.getBlock', () => {
    it('returns BlockInfo for a valid block hash', async () => {
        const { dec } = makeBuilderMock();
        dec.mockReturnValue(1700000000000n);
        const { client, papi } = await makeClient();
        papi._request.mockImplementation((method: string) => {
            if (method === 'chain_getBlock')
                return Promise.resolve({ block: { header: BLOCK_HEADER, extrinsics: [] } });
            if (method === 'state_getStorage') return Promise.resolve('0x0000000000000000');
            return Promise.resolve(null);
        });
        const result = await client.getBlock(VALID_HASH);
        expect(result).not.toBeNull();
        expect(result!.header).toEqual(BLOCK_HEADER);
        expect(result!.extrinsics).toEqual([]);
        expect(result!.author).toBeNull();
    });

    it('resolves a block number to hash before fetching', async () => {
        makeBuilderMock();
        const { client, papi } = await makeClient();
        papi._request.mockImplementation((method: string) => {
            if (method === 'chain_getBlockHash') return Promise.resolve(VALID_HASH);
            if (method === 'chain_getBlock')
                return Promise.resolve({ block: { header: BLOCK_HEADER, extrinsics: [] } });
            if (method === 'state_getStorage') return Promise.resolve(null);
            return Promise.resolve(null);
        });
        const result = await client.getBlock(100);
        expect(papi._request).toHaveBeenCalledWith('chain_getBlockHash', [100]);
        expect(result).not.toBeNull();
    });

    it('returns null when getBlockHash resolves to null', async () => {
        makeBuilderMock();
        const { client, papi } = await makeClient();
        papi._request.mockImplementation((method: string) => {
            if (method === 'chain_getBlockHash') return Promise.resolve(ZERO_HASH);
            return Promise.resolve(null);
        });
        expect(await client.getBlock(99999)).toBeNull();
    });

    it('returns null when chain_getBlock returns no block', async () => {
        makeBuilderMock();
        const { client, papi } = await makeClient();
        papi._request.mockImplementation((method: string) => {
            if (method === 'chain_getBlock') return Promise.resolve(null);
            return Promise.resolve(null);
        });
        expect(await client.getBlock(VALID_HASH)).toBeNull();
    });

    it('returns null on unexpected RPC error', async () => {
        makeBuilderMock();
        const { client, papi } = await makeClient();
        papi._request.mockImplementation((method: string) => {
            if (method === 'chain_getBlock') return Promise.reject(new Error('rpc error'));
            return Promise.resolve(null);
        });
        expect(await client.getBlock(VALID_HASH)).toBeNull();
    });

    it('populates timestampMs from Timestamp.Now storage', async () => {
        const { dec } = makeBuilderMock();
        dec.mockReturnValue(1700000000000n);
        const { client, papi } = await makeClient();
        papi._request.mockImplementation((method: string) => {
            if (method === 'chain_getBlock')
                return Promise.resolve({ block: { header: BLOCK_HEADER, extrinsics: [] } });
            if (method === 'state_getStorage') return Promise.resolve('0x0000000000000000');
            return Promise.resolve(null);
        });
        const result = await client.getBlock(VALID_HASH);
        expect(result!.timestampMs).toBe(1700000000000);
    });

    it('sets timestampMs to null when storage and heuristic both miss', async () => {
        makeBuilderMock();
        const { client, papi } = await makeClient();
        papi._request.mockImplementation((method: string) => {
            if (method === 'chain_getBlock')
                return Promise.resolve({
                    block: { header: BLOCK_HEADER, extrinsics: ['0x01020304'] },
                });
            if (method === 'state_getStorage') return Promise.resolve(null);
            return Promise.resolve(null);
        });
        const result = await client.getBlock(VALID_HASH);
        expect(result!.timestampMs).toBeNull();
    });

    it('LEE la hora del bloque del `timestamp.set` cuando el storage falla', async () => {
        makeBuilderMock();
        const { client, papi } = await makeClient();
        papi._request.mockImplementation((method: string) => {
            if (method === 'chain_getBlock')
                return Promise.resolve({
                    block: {
                        header: BLOCK_HEADER,
                        extrinsics: ['0x280401000b0068e5cf8b01'],
                    },
                });
            if (method === 'state_getStorage') return Promise.resolve(null);
            return Promise.resolve(null);
        });

        const result = await client.getBlock(VALID_HASH);

        expect(result!.timestampMs).toBe(1_700_000_000_000);
    });

    it('uses dynamic builder cache — getMetadata called only once across two getBlock calls', async () => {
        const { dec } = makeBuilderMock();
        dec.mockReturnValue(1700000000000n);
        const { client, papi } = await makeClient();
        papi._request.mockImplementation((method: string) => {
            if (method === 'chain_getBlock')
                return Promise.resolve({ block: { header: BLOCK_HEADER, extrinsics: [] } });
            if (method === 'state_getStorage') return Promise.resolve('0x0000000000000000');
            return Promise.resolve(null);
        });
        await client.getBlock(VALID_HASH);
        await client.getBlock(VALID_HASH);
        expect(papi.getMetadata).toHaveBeenCalledTimes(1);
    });
});

describe('SubstrateClient.connect — cleanup on failure', () => {
    afterEach(() => {
        vi.useRealTimers();
    });

    it('destroys the papi client when the handshake times out', async () => {
        vi.useFakeTimers();
        const papi = makeMockPapi({ _request: vi.fn().mockReturnValue(new Promise(() => {})) });
        vi.mocked(createClient).mockReturnValue(papi as never);

        const p = SubstrateClient.connect('ws://localhost:9944', 50);
        const assertion = expect(p).rejects.toThrow(/Connection timeout/);
        await vi.advanceTimersByTimeAsync(51);
        await assertion;

        expect(papi.destroy).toHaveBeenCalledTimes(1);
    });

    it('destroys the papi client when the handshake request rejects', async () => {
        const papi = makeMockPapi({ _request: vi.fn().mockRejectedValue(new Error('boom')) });
        vi.mocked(createClient).mockReturnValue(papi as never);

        await expect(SubstrateClient.connect('ws://localhost:9944')).rejects.toThrow('boom');
        expect(papi.destroy).toHaveBeenCalledTimes(1);
    });

    it('does not destroy the client on a successful connect', async () => {
        const { papi } = await makeClient();
        expect(papi.destroy).not.toHaveBeenCalled();
    });
});

describe('SubstrateClient.hasInflightTx', () => {
    it('is true while a bare submit is pending and false after it settles', async () => {
        let resolveSubmit!: (v: unknown) => void;
        const { client, papi } = await makeClient();
        papi.submit.mockReturnValue(new Promise((r) => (resolveSubmit = r)));

        expect(client.hasInflightTx).toBe(false);
        const pending = client.submitUnsignedAndWatch(new Uint8Array([1]));
        expect(client.hasInflightTx).toBe(true);

        resolveSubmit(FINALIZED);
        await pending;
        expect(client.hasInflightTx).toBe(false);
    });

    it('clears the flag when the submit rejects', async () => {
        const { client, papi } = await makeClient();
        papi.submit.mockRejectedValue(new Error('Client destroyed'));

        await expect(client.submit('0xdead')).rejects.toThrow('Client destroyed');
        expect(client.hasInflightTx).toBe(false);
    });

    it('stays true while any of several concurrent submits is pending', async () => {
        const { client, papi } = await makeClient();
        let resolveSlow!: (v: unknown) => void;
        papi.submit
            .mockReturnValueOnce(Promise.resolve(FINALIZED))
            .mockReturnValueOnce(new Promise((r) => (resolveSlow = r)));

        const fast = client.submitUnsignedAndWatch(new Uint8Array([1]));
        const slow = client.submitUnsignedAndWatch(new Uint8Array([2]));
        await fast;
        expect(client.hasInflightTx).toBe(true);

        resolveSlow(FINALIZED);
        await slow;
        expect(client.hasInflightTx).toBe(false);
    });
});

describe('SubstrateClient.adopt', () => {
    it('wraps an existing client without opening a connection', async () => {
        const papi = makeMockPapi();

        const client = SubstrateClient.adopt(papi as never);
        await client.request('system_name');

        expect(papi._request).toHaveBeenCalledWith('system_name', []);
        expect(vi.mocked(getWsProvider)).not.toHaveBeenCalled();
    });

    it('leaves an adopted client running on destroy', () => {
        const papi = makeMockPapi();

        SubstrateClient.adopt(papi as never).destroy();

        expect(papi.destroy).not.toHaveBeenCalled();
    });

    it('still closes a connection it opened itself', async () => {
        const papi = makeMockPapi();
        vi.mocked(createClient).mockReturnValue(papi as never);

        const client = await SubstrateClient.connect('ws://localhost:9944');
        client.destroy();

        expect(papi.destroy).toHaveBeenCalled();
    });

    it('rejects batchRequest without an HTTP endpoint, and allows it with one', async () => {
        await expect(
            SubstrateClient.adopt(makeMockPapi() as never).batchRequest([
                { method: 'x', params: [] },
            ])
        ).rejects.toThrow(/HTTP RPC endpoint/);

        const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
            new Response(JSON.stringify([{ jsonrpc: '2.0', id: 0, result: 'ok' }]), {
                status: 200,
                headers: { 'Content-Type': 'application/json' },
            })
        );
        try {
            const withHttp = SubstrateClient.adopt(
                makeMockPapi() as never,
                'http://localhost:9944'
            );

            await expect(withHttp.batchRequest([{ method: 'x', params: [] }])).resolves.toEqual([
                'ok',
            ]);
            expect(fetchSpy).toHaveBeenCalledWith(
                'http://localhost:9944',
                expect.objectContaining({ method: 'POST' })
            );
        } finally {
            fetchSpy.mockRestore();
        }
    });
});
