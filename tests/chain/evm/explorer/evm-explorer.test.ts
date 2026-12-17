import { describe, it, expect, vi } from 'vitest';
import { EvmExplorer } from '../../../../src/chain/evm';
import type { EvmClient } from '../../../../src/chain/evm';

/** Minimal raw block the parser accepts. Only fields read by parseBlock matter. */
function rawBlock(n: number) {
    return {
        hash: `0x${n.toString(16).padStart(2, '0')}`,
        parentHash: '0x00',
        number: `0x${n.toString(16)}`,
        timestamp: '0x0',
        miner: '0x0000000000000000000000000000000000000000',
        transactions: [],
        gasUsed: '0x0',
        gasLimit: '0x0',
    };
}

function makeExplorer(latest: number) {
    const request = vi.fn(async (method: string, params: unknown[] = []) => {
        if (method === 'eth_blockNumber') return `0x${latest.toString(16)}`;
        if (method === 'eth_getBlockByNumber') {
            const n = parseInt(params[0] as string, 16);
            return rawBlock(n);
        }
        return null;
    });
    const batchRequest = vi.fn(async (calls: Array<{ method: string; params?: unknown[] }>) =>
        calls.map((c) =>
            c.method === 'eth_getBlockByNumber'
                ? rawBlock(parseInt((c.params?.[0] as string) ?? '0x0', 16))
                : null
        )
    );
    const getBlockNumber = vi.fn(async () => latest);
    const evm = { request, batchRequest, getBlockNumber } as unknown as EvmClient;
    return { explorer: new EvmExplorer(evm), request, batchRequest };
}

describe('EvmExplorer.getLatestBlocks — batches block fetches', () => {
    it('uses ONE batch request, not one request per block', async () => {
        const { explorer, request, batchRequest } = makeExplorer(100);

        const blocks = await explorer.getLatestBlocks(10);

        expect(blocks).toHaveLength(10);
        expect(batchRequest).toHaveBeenCalledTimes(1);
        expect(batchRequest.mock.calls[0]![0]).toHaveLength(10);
        const perBlockSingles = request.mock.calls.filter((c) => c[0] === 'eth_getBlockByNumber');
        expect(perBlockSingles).toHaveLength(0);
    });

    it('returns latest-first', async () => {
        const { explorer } = makeExplorer(100);
        const blocks = await explorer.getLatestBlocks(3);
        expect(blocks.map((b) => b.number)).toEqual([100, 99, 98]);
    });
});

describe('EvmExplorer.getTransactionsByAddress — chunks block fetches', () => {
    it('batches blocks in chunks of 50 instead of one request per block', async () => {
        const { explorer, request, batchRequest } = makeExplorer(120);

        await explorer.getTransactionsByAddress('0xabc', 120);

        const blockBatches = batchRequest.mock.calls.filter((c) =>
            (c[0] as Array<{ method: string }>).some((x) => x.method === 'eth_getBlockByNumber')
        );
        expect(blockBatches).toHaveLength(3);
        const perBlockSingles = request.mock.calls.filter((c) => c[0] === 'eth_getBlockByNumber');
        expect(perBlockSingles).toHaveLength(0);
    });
});

describe('EvmExplorer — bounded scans and validated holders', () => {
    it('reads at most 1000 blocks however many are asked for', async () => {
        const { explorer, batchRequest } = makeExplorer(5000);
        const blocks = await explorer.getLatestBlocks(5000);
        expect(blocks).toHaveLength(1000);

        batchRequest.mockClear();
        await explorer.getTransactionsByAddress('0xabc', 1_000_000);
        const fetched = batchRequest.mock.calls.reduce((n, c) => n + (c[0] as unknown[]).length, 0);
        expect(fetched).toBe(1000);
    });

    it('refuses a holder that is not an H160', async () => {
        const { explorer } = makeExplorer(10);
        const token = '0x' + '11'.repeat(20);
        await expect(explorer.getTokenTransfers(token, '0x1234')).rejects.toThrow(/EVM address/);
        await expect(explorer.getTokenBalance(token, '0x' + 'zz'.repeat(20))).rejects.toThrow(
            /EVM address/
        );
    });
});

describe('EvmExplorer.getBalance', () => {
    it('returns the balance in wei, unformatted, and 0n on error', async () => {
        const ok = new EvmExplorer({ getBalance: async () => 5n * 10n ** 18n } as never);
        expect(await ok.getBalance('0xabc')).toBe(5n * 10n ** 18n);
        const failing = new EvmExplorer({
            getBalance: async () => {
                throw new Error('down');
            },
        } as never);
        expect(await failing.getBalance('0xabc')).toBe(0n);
    });
});
