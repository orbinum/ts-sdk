import { describe, it, expect, vi, afterEach } from 'vitest';
import { keccak_256 } from '@noble/hashes/sha3.js';
import { EvmClient } from '../../../../src/chain/evm';
import { waitForReceipt } from '../../../../src/chain/evm/client/receipt';
import { fromHex, toHex } from '../../../../src/foundation';

/**
 * Tests for `EvmClient`: `getChainId`, `getBalance`, `getBlockNumber`,
 * `getTransactionCount`, `getGasPrice`, `sendRawTransaction`, `batchRequest`, `call`,
 * `estimateGas`, `getTransactionReceipt` and more.
 */
function mockFetchOk(result: unknown): void {
    vi.stubGlobal(
        'fetch',
        vi.fn().mockResolvedValue({
            ok: true,
            json: async () => ({ jsonrpc: '2.0', id: 1, result }),
        })
    );
}

function mockFetchError(status: number, statusText: string): void {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status, statusText }));
}

function mockFetchRpcError(code: number, message: string): void {
    vi.stubGlobal(
        'fetch',
        vi.fn().mockResolvedValue({
            ok: true,
            json: async () => ({ jsonrpc: '2.0', id: 1, error: { code, message } }),
        })
    );
}

afterEach(() => {
    vi.unstubAllGlobals();
});

describe('EvmClient.getChainId', () => {
    it('parses hex response to number', async () => {
        mockFetchOk('0x15');
        expect(await new EvmClient('http://localhost').getChainId()).toBe(21);
    });

    it('calls eth_chainId method', async () => {
        mockFetchOk('0x1');
        await new EvmClient('http://localhost').getChainId();
        const body = JSON.parse((vi.mocked(fetch).mock.calls[0]?.[1]?.body ?? '') as string) as {
            method: string;
        };
        expect(body.method).toBe('eth_chainId');
    });
});

describe('EvmClient.getBalance', () => {
    it('returns a bigint', async () => {
        mockFetchOk('0xde0b6b3a7640000');
        const balance = await new EvmClient('http://localhost').getBalance('0xabc');
        expect(typeof balance).toBe('bigint');
        expect(balance).toBe(1_000_000_000_000_000_000n);
    });

    it('handles zero balance', async () => {
        mockFetchOk('0x0');
        expect(await new EvmClient('http://localhost').getBalance('0xabc')).toBe(0n);
    });
});

describe('EvmClient.getBlockNumber', () => {
    it('parses hex block number to number', async () => {
        mockFetchOk('0x64');
        expect(await new EvmClient('http://localhost').getBlockNumber()).toBe(100);
    });
});

describe('EvmClient.getTransactionCount', () => {
    it('parses nonce to number', async () => {
        mockFetchOk('0x5');
        expect(await new EvmClient('http://localhost').getTransactionCount('0xabc')).toBe(5);
    });
});

describe('EvmClient.getGasPrice', () => {
    it('pads the reported price so a rising base fee does not evict the tx', async () => {
        mockFetchOk('0x3b9aca00');
        expect(await new EvmClient('http://localhost').getGasPrice()).toBe(1_250_000_000n);
    });

    it('returns the raw price as bigint with the pad disabled', async () => {
        mockFetchOk('0x3b9aca00');
        expect(await new EvmClient('http://localhost').getGasPrice(0)).toBe(1_000_000_000n);
    });
});

describe('EvmClient.sendRawTransaction', () => {
    const raw = '0x02f86b2a';
    const hash = toHex(keccak_256(fromHex(raw)));

    it('returns the transaction hash, the keccak-256 of the bytes sent', async () => {
        mockFetchOk(hash.toUpperCase().replace('0X', '0x'));
        expect(await new EvmClient('http://localhost').sendRawTransaction(raw)).toBe(hash);
    });

    it('refuses a node that answers another hash', async () => {
        mockFetchOk('0x' + '11'.repeat(32));
        await expect(new EvmClient('http://localhost').sendRawTransaction(raw)).rejects.toThrow(
            /another hash/
        );
    });
});

describe('EvmClient with a custom send', () => {
    it('routes single calls through send and keeps batches on HTTP', async () => {
        const fetch = vi.fn().mockResolvedValue({
            ok: true,
            json: async () => [{ jsonrpc: '2.0', id: 1, result: '0x15' }],
        });
        vi.stubGlobal('fetch', fetch);
        const send = vi.fn(async (method: string) =>
            method === 'eth_getTransactionReceipt' ? null : '0x64'
        );
        const client = new EvmClient('http://localhost', undefined, send);

        expect(await client.getBlockNumber()).toBe(100);
        expect(await client.getTransactionReceipt('0xab')).toBeNull();
        await expect(client.request('eth_getTransactionReceipt', ['0xab'])).rejects.toThrow(
            'null result'
        );
        expect(send.mock.calls).toEqual([
            ['eth_blockNumber', []],
            ['eth_getTransactionReceipt', ['0xab']],
            ['eth_getTransactionReceipt', ['0xab']],
        ]);
        expect(fetch).not.toHaveBeenCalled();

        const [chainId] = await client.batchRequest<[string]>([{ method: 'eth_chainId' }]);
        expect(chainId).toBe('0x15');
        expect(fetch).toHaveBeenCalledOnce();
    });
});

describe('EvmClient.batchRequest', () => {
    it('sends all calls in a single request and returns ordered results', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn().mockResolvedValue({
                ok: true,
                json: async () => [
                    { jsonrpc: '2.0', id: 2, result: '0x64' },
                    { jsonrpc: '2.0', id: 1, result: '0x15' },
                ],
            })
        );

        const client = new EvmClient('http://localhost');
        const [chainId, blockNumber] = await client.batchRequest<[string, string]>([
            { method: 'eth_chainId' },
            { method: 'eth_blockNumber' },
        ]);

        expect(chainId).toBe('0x15');
        expect(blockNumber).toBe('0x64');
    });

    it('una respuesta OMITIDA deja null en su hueco, no desplaza', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn().mockResolvedValue({
                ok: true,
                json: async () => [
                    { jsonrpc: '2.0', id: 1, result: '0x15' },
                    { jsonrpc: '2.0', id: 3, result: '0xdead' },
                ],
            })
        );

        const client = new EvmClient('http://localhost');
        const [a, b, c] = await client.batchRequest<[string, string, string]>([
            { method: 'eth_chainId' },
            { method: 'eth_blockNumber' },
            { method: 'eth_gasPrice' },
        ]);

        expect(a).toBe('0x15');
        expect(b).toBeNull();
        expect(c).toBe('0xdead');
    });

    it('un `id: null` no se cuela como el primer resultado', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn().mockResolvedValue({
                ok: true,
                json: async () => [
                    { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'parse error' } },
                    { jsonrpc: '2.0', id: 1, result: '0x15' },
                ],
            })
        );

        const client = new EvmClient('http://localhost');
        const [first] = await client.batchRequest<[string]>([{ method: 'eth_chainId' }]);

        expect(first).toBe('0x15');
    });
});

describe('EvmClient error handling', () => {
    it('throws on non-OK HTTP response', async () => {
        mockFetchError(500, 'Internal Server Error');
        await expect(new EvmClient('http://localhost').getChainId()).rejects.toThrow(
            'EVM HTTP 500'
        );
    });

    it('throws on JSON-RPC error response', async () => {
        mockFetchRpcError(-32602, 'invalid params');
        await expect(new EvmClient('http://localhost').getChainId()).rejects.toThrow(
            'EVM RPC [-32602]: invalid params'
        );
    });

    it('strips control characters from and shortens the node error message', async () => {
        mockFetchRpcError(-1, 'bad\u202e\u0007 ' + 'x'.repeat(500));
        const err = await new EvmClient('http://localhost').getChainId().catch((e: Error) => e);
        expect(String(err)).not.toContain('\u202e');
        expect(String(err)).not.toContain('\u0007');
        expect(String(err).length).toBeLessThan(260);
    });

    it('refuses a body that does not answer the call', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn().mockResolvedValue({
                ok: true,
                json: async () => ({ jsonrpc: '2.0', id: 7, result: '0x1' }),
            })
        );
        await expect(new EvmClient('http://localhost').getChainId()).rejects.toThrow(
            'malformed response'
        );
    });

    it('throws when result is null', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn().mockResolvedValue({
                ok: true,
                json: async () => ({ jsonrpc: '2.0', id: 1, result: null }),
            })
        );
        await expect(new EvmClient('http://localhost').getChainId()).rejects.toThrow(
            'EVM RPC returned null result'
        );
    });

    it('sends the request to the configured URL', async () => {
        mockFetchOk('0x1');
        const url = 'http://my-node:9933';
        await new EvmClient(url).getChainId();
        expect(vi.mocked(fetch).mock.calls[0]?.[0]).toBe(url);
    });

    it('sets Content-Type header to application/json', async () => {
        mockFetchOk('0x1');
        await new EvmClient('http://localhost').getChainId();
        const headers = vi.mocked(fetch).mock.calls[0]?.[1]?.headers as Record<string, string>;
        expect(headers?.['Content-Type']).toBe('application/json');
    });
});

describe('EvmClient.call', () => {
    it('returns the hex result from eth_call', async () => {
        mockFetchOk('0xdeadbeef');
        const result = await new EvmClient('http://localhost').call('0xto', '0xdata');
        expect(result).toBe('0xdeadbeef');
    });

    it('includes from field when provided', async () => {
        mockFetchOk('0x0');
        await new EvmClient('http://localhost').call('0xto', '0xdata', '0xfrom');
        const body = JSON.parse((vi.mocked(fetch).mock.calls[0]?.[1]?.body ?? '') as string) as {
            params: [{ to: string; data: string; from?: string }, string];
        };
        expect(body.params[0].from).toBe('0xfrom');
    });

    it('omits from field when not provided', async () => {
        mockFetchOk('0x0');
        await new EvmClient('http://localhost').call('0xto', '0xdata');
        const body = JSON.parse((vi.mocked(fetch).mock.calls[0]?.[1]?.body ?? '') as string) as {
            params: [{ to: string; data: string; from?: string }, string];
        };
        expect(body.params[0].from).toBeUndefined();
    });

    it('issues eth_call with latest block tag', async () => {
        mockFetchOk('0x0');
        await new EvmClient('http://localhost').call('0xto', '0xdata');
        const body = JSON.parse((vi.mocked(fetch).mock.calls[0]?.[1]?.body ?? '') as string) as {
            method: string;
            params: unknown[];
        };
        expect(body.method).toBe('eth_call');
        expect(body.params[1]).toBe('latest');
    });
});

describe('EvmClient.estimateGas', () => {
    it('returns estimated gas as bigint', async () => {
        mockFetchOk('0x5208');
        const gas = await new EvmClient('http://localhost').estimateGas({ to: '0xto' });
        expect(gas).toBe(21_000n);
    });

    it('passes params object to eth_estimateGas', async () => {
        mockFetchOk('0x5208');
        const params = { from: '0xfrom', to: '0xto', data: '0xdata', value: '0x1' };
        await new EvmClient('http://localhost').estimateGas(params);
        const body = JSON.parse((vi.mocked(fetch).mock.calls[0]?.[1]?.body ?? '') as string) as {
            method: string;
            params: unknown[];
        };
        expect(body.method).toBe('eth_estimateGas');
        expect(body.params[0]).toEqual(params);
    });
});

describe('EvmClient.getTransactionReceipt', () => {
    it('returns the receipt object when found', async () => {
        const receipt = {
            transactionHash: '0xabc',
            blockNumber: '0x1',
            status: '0x1',
        };
        vi.stubGlobal(
            'fetch',
            vi.fn().mockResolvedValue({
                ok: true,
                json: async () => ({ jsonrpc: '2.0', id: 1, result: receipt }),
            })
        );
        const result = await new EvmClient('http://localhost').getTransactionReceipt('0xabc');
        expect(result).toEqual(receipt);
    });

    it('issues eth_getTransactionReceipt with the tx hash', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn().mockResolvedValue({
                ok: true,
                json: async () => ({ jsonrpc: '2.0', id: 1, result: { status: '0x1' } }),
            })
        );
        await new EvmClient('http://localhost').getTransactionReceipt('0xhash');
        const body = JSON.parse((vi.mocked(fetch).mock.calls[0]?.[1]?.body ?? '') as string) as {
            method: string;
            params: string[];
        };
        expect(body.method).toBe('eth_getTransactionReceipt');
        expect(body.params[0]).toBe('0xhash');
    });

    it('returns null for a pending transaction (result is null)', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn().mockResolvedValue({
                ok: true,
                json: async () => ({ jsonrpc: '2.0', id: 1, result: null }),
            })
        );
        const result = await new EvmClient('http://localhost').getTransactionReceipt('0xpending');
        expect(result).toBeNull();
    });
});

describe('EvmClient rate-limit retry', () => {
    afterEach(() => {
        vi.useRealTimers();
    });

    function rateLimited(status: number) {
        return {
            ok: false,
            status,
            statusText: 'rate limited',
            headers: { get: () => null },
        };
    }

    it('request retries a 429 then returns the result', async () => {
        vi.useFakeTimers();
        const f = vi
            .fn()
            .mockResolvedValueOnce(rateLimited(429))
            .mockResolvedValueOnce({
                ok: true,
                json: async () => ({ jsonrpc: '2.0', id: 1, result: '0x15' }),
            });
        vi.stubGlobal('fetch', f);

        const p = new EvmClient('http://localhost').request<string>('eth_chainId');
        await vi.runAllTimersAsync();
        expect(await p).toBe('0x15');
        expect(f).toHaveBeenCalledTimes(2);
    });

    it('request gives up after exhausting retries and throws', async () => {
        vi.useFakeTimers();
        const f = vi.fn().mockResolvedValue(rateLimited(429));
        vi.stubGlobal('fetch', f);

        const p = new EvmClient('http://localhost').request('eth_chainId');
        const assertion = expect(p).rejects.toThrow(/429/);
        await vi.runAllTimersAsync();
        await assertion;
        expect(f).toHaveBeenCalledTimes(6);
    });

    it('batchRequest retries a 503 then succeeds', async () => {
        vi.useFakeTimers();
        const f = vi
            .fn()
            .mockResolvedValueOnce(rateLimited(503))
            .mockResolvedValueOnce({
                ok: true,
                json: async () => [{ jsonrpc: '2.0', id: 1, result: 'a' }],
            });
        vi.stubGlobal('fetch', f);

        const p = new EvmClient('http://localhost').batchRequest([{ method: 'm' }]);
        await vi.runAllTimersAsync();
        expect(await p).toEqual(['a']);
        expect(f).toHaveBeenCalledTimes(2);
    });

    it('getTransactionReceipt retries a 429 then succeeds', async () => {
        vi.useFakeTimers();
        const f = vi
            .fn()
            .mockResolvedValueOnce(rateLimited(429))
            .mockResolvedValueOnce({
                ok: true,
                json: async () => ({ jsonrpc: '2.0', id: 1, result: { status: '0x1' } }),
            });
        vi.stubGlobal('fetch', f);

        const p = new EvmClient('http://localhost').getTransactionReceipt('0xabc');
        await vi.runAllTimersAsync();
        expect(await p).toEqual({ status: '0x1' });
        expect(f).toHaveBeenCalledTimes(2);
    });

    it('does not retry a non-retryable HTTP error', async () => {
        mockFetchError(500, 'Internal Server Error');
        await expect(new EvmClient('http://localhost').request('eth_chainId')).rejects.toThrow(
            /500/
        );
        expect(vi.mocked(fetch)).toHaveBeenCalledTimes(1);
    });
});

describe('EvmClient.waitForReceipt timeout handling', () => {
    function mockFetchByMethod(handlers: Record<string, () => unknown>): void {
        vi.stubGlobal(
            'fetch',
            vi.fn().mockImplementation(async (_url: string, init: { body: string }) => {
                const { method } = JSON.parse(init.body) as { method: string };
                const handler = handlers[method];
                return {
                    ok: true,
                    json: async () => ({
                        jsonrpc: '2.0',
                        id: 1,
                        result: handler ? handler() : null,
                    }),
                };
            })
        );
    }

    afterEach(() => {
        vi.useRealTimers();
    });

    it('throws "dropped" when the pool no longer knows the tx after the soft timeout', async () => {
        vi.useFakeTimers();
        mockFetchByMethod({
            eth_getTransactionReceipt: () => null,
            eth_getTransactionByHash: () => null,
        });

        const p = new EvmClient('http://localhost').waitForReceipt('0xabc', 100, 1_000).then(
            () => null,
            (e: Error) => e
        );
        await vi.advanceTimersByTimeAsync(1_500);
        const err = await p;
        expect(err?.message).toMatch(/dropped from the tx pool/);
    });

    it('keeps waiting past the soft timeout while the pool knows the tx, and resolves when mined late', async () => {
        vi.useFakeTimers();
        let receiptPolls = 0;
        mockFetchByMethod({
            eth_getTransactionReceipt: () =>
                ++receiptPolls > 15
                    ? {
                          status: '0x1',
                          transactionHash: '0xABC',
                          blockHash: '0x1',
                          blockNumber: '0x2',
                      }
                    : null,
            eth_getTransactionByHash: () => ({ hash: '0xabc' }),
        });

        const p = new EvmClient('http://localhost').waitForReceipt('0xabc', 100, 1_000);
        await vi.advanceTimersByTimeAsync(4_000);
        const receipt = await p;
        expect(receipt['status']).toBe('0x1');
    });

    it('throws "still pending" at the hard cap when the tx never leaves the pool', async () => {
        vi.useFakeTimers();
        mockFetchByMethod({
            eth_getTransactionReceipt: () => null,
            eth_getTransactionByHash: () => ({ hash: '0xabc' }),
        });

        const p = new EvmClient('http://localhost').waitForReceipt('0xabc', 100, 1_000).then(
            () => null,
            (e: Error) => e
        );
        await vi.advanceTimersByTimeAsync(5_000);
        const err = await p;
        expect(err?.message).toMatch(/still pending after \d+ms/);
        expect(err?.message).toMatch(/check the hash/);
    });

    it('treats a pool-check RPC failure as still-pending, never as dropped', async () => {
        vi.useFakeTimers();
        vi.stubGlobal(
            'fetch',
            vi.fn().mockImplementation(async (_url: string, init: { body: string }) => {
                const { method } = JSON.parse(init.body) as { method: string };
                if (method === 'eth_getTransactionByHash') {
                    return { ok: false, status: 500, statusText: 'boom' };
                }
                return { ok: true, json: async () => ({ jsonrpc: '2.0', id: 1, result: null }) };
            })
        );

        const p = new EvmClient('http://localhost').waitForReceipt('0xabc', 100, 1_000).then(
            () => null,
            (e: Error) => e
        );
        await vi.advanceTimersByTimeAsync(5_000);
        const err = await p;
        expect(err?.message).toMatch(/still pending/);
        expect(err?.message).not.toMatch(/dropped/);
    });
});

function mockStrandedScenario(peerSees: boolean, peerOk = true): void {
    vi.stubGlobal(
        'fetch',
        vi.fn().mockImplementation(async (url: string, init: { body: string }) => {
            const { method } = JSON.parse(init.body) as { method: string };
            if (url === 'http://peer') {
                if (!peerOk) return { ok: false, status: 500, statusText: 'boom' };
                return {
                    ok: true,
                    json: async () => ({
                        jsonrpc: '2.0',
                        id: 1,
                        result: peerSees ? { hash: '0xabc' } : null,
                    }),
                };
            }
            return {
                ok: true,
                json: async () => ({
                    jsonrpc: '2.0',
                    id: 1,
                    result: method === 'eth_getTransactionByHash' ? { hash: '0xabc' } : null,
                }),
            };
        })
    );
}

describe('EvmClient.waitForReceipt stranded-tx detection', () => {
    async function runToHardCap(client: EvmClient): Promise<Error | null> {
        const p = client.waitForReceipt('0xabc', 100, 1_000).then(
            () => null,
            (e: Error) => e
        );
        await vi.advanceTimersByTimeAsync(5_000);
        return p;
    }

    it('reports a tx no peer can see as dropped, not pending', async () => {
        vi.useFakeTimers();
        mockStrandedScenario(false);
        const err = await runToHardCap(new EvmClient('http://node', 'http://peer'));
        expect(err?.message).toMatch(/never propagated/);
        expect(err?.message).toMatch(/dropped from the tx pool/);
    });

    it('keeps reporting pending when the peer also sees the tx', async () => {
        vi.useFakeTimers();
        mockStrandedScenario(true);
        const err = await runToHardCap(new EvmClient('http://node', 'http://peer'));
        expect(err?.message).toMatch(/still pending/);
    });

    it('keeps reporting pending when the peer is unreachable', async () => {
        vi.useFakeTimers();
        mockStrandedScenario(false, false);
        const err = await runToHardCap(new EvmClient('http://node', 'http://peer'));
        expect(err?.message).toMatch(/still pending/);
    });

    it('keeps reporting pending when no peer is configured', async () => {
        vi.useFakeTimers();
        mockStrandedScenario(false);
        const err = await runToHardCap(new EvmClient('http://node'));
        expect(err?.message).toMatch(/still pending/);
    });
});

describe('waitForReceipt believes only an explicit success for the transaction asked about', () => {
    const source = (receipt: Record<string, unknown>) => ({
        request: vi.fn(),
        getTransactionReceipt: vi.fn(async () => receipt),
        getTransactionByHash: vi.fn(async () => null),
    });

    it('refuses a receipt for another transaction, or with no hash', async () => {
        await expect(
            waitForReceipt(source({ status: '0x1', transactionHash: '0xdef' }), '0xabc')
        ).rejects.toThrow(/another transaction/);
        await expect(waitForReceipt(source({ status: '0x1' }), '0xabc')).rejects.toThrow(
            /another transaction/
        );
    });

    it('refuses a status that is neither 0x0 nor 0x1', async () => {
        for (const status of [undefined, '0x2', '1', true]) {
            await expect(
                waitForReceipt(source({ status, transactionHash: '0xabc' }), '0xabc')
            ).rejects.toThrow(/unknown status/);
        }
    });
});
