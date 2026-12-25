import { describe, expect, it } from 'vitest';
import { ERC_EVENT_TOPICS, EvmExplorer } from '../../../../src/chain/evm';
import type { EvmClient } from '../../../../src/chain/evm';

/**
 * The explorer read model against an EVM node answering by method: blocks by number
 * and by hash, transactions with and without receipts, an address's code, balance,
 * nonce and logs, and ERC-20 metadata, transfers and balances. A node error degrades to
 * an empty answer, never a throw, except for a holder that is not an H160.
 */
const A = '0x' + 'aa'.repeat(20);
const B = '0x' + 'bb'.repeat(20);
const TOKEN = '0x' + 'cc'.repeat(20);
const word = (n: bigint) => n.toString(16).padStart(64, '0');
const abiString = (s: string) =>
    '0x' + word(32n) + word(BigInt(s.length)) + Buffer.from(s).toString('hex').padEnd(64, '0');

const tx = (hash: string, from: string, to: string | null, block: number) => ({
    hash,
    from,
    to,
    value: '0x10',
    gasPrice: '0x3b9aca00',
    gas: '0x5208',
    input: '0x',
    nonce: '0x2',
    blockNumber: `0x${block.toString(16)}`,
    blockHash: '0xbb',
});

const block = (n: number, txs: unknown[] = []) => ({
    hash: `0xb${n}`,
    parentHash: '0xb0',
    number: `0x${n.toString(16)}`,
    timestamp: '0x64',
    miner: '0x' + '00'.repeat(20),
    transactions: txs,
    gasUsed: '0x10',
    gasLimit: '0x20',
});

const receipt = { status: '0x1', gasUsed: '0x5208', contractAddress: null };

function explorer(answers: Record<string, (params: unknown[]) => unknown>) {
    const call = (method: string, params: unknown[] = []) => {
        const answer = answers[method];
        if (!answer) throw new Error(`no ${method}`);
        return answer(params);
    };
    const evm = {
        request: async (method: string, params: unknown[] = []) => call(method, params),
        batchRequest: async (calls: { method: string; params?: unknown[] }[]) =>
            calls.map((c) => {
                try {
                    return call(c.method, c.params ?? []);
                } catch {
                    return null;
                }
            }),
        getBlockNumber: async () => Number(call('eth_blockNumber', [])),
        getBalance: async (address: string) => BigInt(call('eth_getBalance', [address]) as string),
        getTransactionCount: async (address: string) =>
            Number(call('eth_getTransactionCount', [address])),
        call: async (to: string, data: string) => call('eth_call', [{ to, data }]) as string,
    } as unknown as EvmClient;
    return new EvmExplorer(evm);
}

describe('blocks', () => {
    const ex = explorer({
        eth_getBlockByNumber: ([n, full]) =>
            n === '0x5' ? block(5, full ? [tx('0x1', A, B, 5)] : ['0x1']) : null,
        eth_getBlockByHash: ([h]) => (h === '0xb5' ? block(5, ['0x1']) : null),
        eth_getTransactionReceipt: () => receipt,
    });

    it('reads a block by number, by decimal text and by hash', async () => {
        const expected = {
            hash: '0xb5',
            number: 5,
            timestamp: 100,
            transactions: ['0x1'],
            gasUsed: '16',
            gasLimit: '32',
            miner: '0x' + '00'.repeat(20),
            parentHash: '0xb0',
        };
        expect(await ex.getBlock(5)).toEqual(expected);
        expect(await ex.getBlock('5')).toEqual(expected);
        expect(await ex.getBlock('0xb5')).toEqual(expected);
        expect(await ex.getBlock(6)).toBeNull();
    });

    it('reads a block’s transactions with their receipts', async () => {
        const [only] = await ex.getBlockTransactions(5);
        expect(only).toMatchObject({
            hash: '0x1',
            blockNumber: 5,
            blockHash: '0xbb',
            gasUsed: '21000',
            gasPrice: '1000000000',
            nonce: 2,
            status: 1,
            contractAddress: null,
        });
        expect(await ex.getBlockTransactions(6)).toEqual([]);
    });

    it('answers empty rather than throwing when the node fails', async () => {
        const broken = explorer({});
        expect(await broken.getBlock(5)).toBeNull();
        expect(await broken.getBlockTransactions(5)).toEqual([]);
    });
});

describe('transactions', () => {
    it('reads one transaction, a pending one as status 0 and an unknown one as null', async () => {
        const ex = explorer({
            eth_getTransactionByHash: ([h]) => (h === '0x1' ? tx('0x1', A, null, 5) : null),
            eth_getTransactionReceipt: () => {
                throw new Error('not mined');
            },
        });
        expect(await ex.getTransaction('0x1')).toMatchObject({ to: null, status: 0, gasUsed: '0' });
        expect(await ex.getTransaction('0x2')).toBeNull();
    });

    it('finds an address’s transactions, latest block first, receipts read once', async () => {
        const ex = explorer({
            eth_blockNumber: () => '0x3',
            eth_getBlockByNumber: ([n]) => {
                const i = parseInt(n as string, 16);
                return block(i, [
                    tx(`0x${i}a`, A, B, i),
                    tx(`0x${i}b`, B, '0x' + '11'.repeat(20), i),
                ]);
            },
            eth_getTransactionReceipt: ([h]) =>
                h === '0x1a' ? { ...receipt, status: '0x0' } : receipt,
        });
        const found = await ex.getTransactionsByAddress(A.toUpperCase().replace('0X', '0x'), 10);
        expect(found.map((t) => t.hash)).toEqual(['0x3a', '0x2a', '0x1a', '0x0a']);
        expect(found.find((t) => t.hash === '0x1a')?.status).toBe(false);
        expect(found[0]).toMatchObject({
            timestamp: 100,
            gasUsed: 21000,
            isContractCreation: false,
        });
    });
});

describe('addresses', () => {
    it('reads a contract’s code, balance, nonce and its own logs', async () => {
        const code = '0x' + 'ab'.repeat(150);
        const ex = explorer({
            eth_blockNumber: () => '0x10',
            eth_getBalance: () => '0x64',
            eth_getTransactionCount: () => '0x3',
            eth_getCode: () => code,
            eth_getLogs: () => [
                {
                    address: A,
                    topics: ['0x01'],
                    data: '0x',
                    blockNumber: '0x2',
                    transactionHash: '0x9',
                    logIndex: '0x1',
                },
            ],
        });
        const info = await ex.getAddressInfo(A);
        expect(info).toMatchObject({ isContract: true, balance: '0x64', nonce: 3, codeSize: 150 });
        expect(info.code.endsWith('…')).toBe(true);
        expect(info.recentLogs).toEqual([
            {
                address: A,
                topics: ['0x01'],
                data: '0x',
                blockNumber: 2,
                transactionHash: '0x9',
                logIndex: 1,
            },
        ]);
        expect(await ex.getIsContract(A)).toBe(true);
        expect(await ex.getNonce(A)).toBe(3);
    });

    it('reads an EOA, and empties on errors', async () => {
        const ex = explorer({
            eth_blockNumber: () => '0x10',
            eth_getCode: () => '0x',
        });
        expect(await ex.getAddressInfo(A)).toEqual({
            address: A,
            isContract: false,
            balance: '0x0',
            nonce: 0,
            codeSize: 0,
            code: '0x',
            recentLogs: [],
        });
        expect(await ex.getIsContract(A)).toBe(false);
        expect(await ex.getNonce(A)).toBe(0);
        expect(await explorer({}).getIsContract(A)).toBe(false);
    });
});

describe('tokens', () => {
    it('reads ERC-20 metadata, and null for an address that is not a token', async () => {
        const ex = explorer({
            eth_call: (params: unknown[]) =>
                (
                    ({
                        '0x06fdde03': abiString('Orb Token'),
                        '0x95d89b41': abiString('ORBT'),
                        '0x313ce567': '0x' + word(6n),
                        '0x18160ddd': '0x' + word(1000n),
                    }) as Record<string, string>
                )[(params as [{ data: string }])[0].data] ?? null,
        });
        expect(await ex.getTokenInfo(TOKEN.toUpperCase().replace('0X', '0x'))).toEqual({
            address: TOKEN,
            name: 'Orb Token',
            symbol: 'ORBT',
            decimals: 6,
            totalSupply: '0x' + word(1000n),
            isErc20: true,
        });
        expect(await explorer({ eth_call: () => null }).getTokenInfo(TOKEN)).toBeNull();
    });

    const topic = (a: string) => '0x' + a.slice(2).padStart(64, '0');
    const log = (from: string, to: string, n: number, index = 0) => ({
        address: TOKEN,
        topics: [ERC_EVENT_TOPICS.Transfer, topic(from), topic(to)],
        data: '0x' + word(5n),
        blockNumber: `0x${n.toString(16)}`,
        transactionHash: `0x${n}`,
        logIndex: `0x${index.toString(16)}`,
    });

    it('reads Transfer logs, filtered by holder in both directions', async () => {
        const asked: unknown[] = [];
        const ex = explorer({
            eth_blockNumber: () => '0x10',
            eth_getLogs: ([filter]) => {
                asked.push((filter as { topics: unknown[] }).topics);
                const topics = (filter as { topics: unknown[] }).topics;
                if (topics.length === 1) return [log(A, B, 1), log(B, A, 2)];
                return topics[1] ? [log(A, B, 1)] : [log(B, A, 2)];
            },
        });
        expect((await ex.getTokenTransfers(TOKEN)).map((t) => t.blockNumber)).toEqual([2, 1]);
        const mine = await ex.getTokenTransfers(TOKEN, A);
        expect(mine.map((t) => [t.from, t.to])).toEqual([
            [B, A],
            [A, B],
        ]);
        expect(asked.slice(1)).toEqual([
            [ERC_EVENT_TOPICS.Transfer, topic(A)],
            [ERC_EVENT_TOPICS.Transfer, null, topic(A)],
        ]);
        await expect(ex.getTokenTransfers(TOKEN, 'not-an-address')).rejects.toThrow(
            /Invalid EVM address/
        );
    });

    type TransferLog = ReturnType<typeof log>;

    function holderTransfers(sent: TransferLog[], received: TransferLog[]) {
        const replies = [sent, received];
        return explorer({
            eth_blockNumber: () => '0x65',
            eth_getLogs: () => replies.shift(),
        }).getTokenTransfers(TOKEN, A);
    }

    it('counts each self-transfer once and orders logs across transactions in a block', async () => {
        const first = log(A, A, 5, 15);
        const second = log(A, A, 5, 16);
        const incoming = { ...log(B, A, 5, 17), transactionHash: '0x6' };

        const mine = await holderTransfers(
            [first, second],
            [{ ...first }, { ...second }, incoming]
        );
        expect(mine.map((t) => [t.transactionHash, t.logIndex])).toEqual([
            ['0x6', 17],
            ['0x5', 16],
            ['0x5', 15],
        ]);
    });

    it.each([99, 100, 101])(
        'limits %i unique holder transfers after deduplication',
        async (count) => {
            const sent = Array.from({ length: count - 1 }, (_, i) => log(A, B, i + 1));
            const self = log(A, A, count);
            const mine = await holderTransfers([...sent, self], [{ ...self }]);

            expect(mine.map((t) => t.blockNumber)).toEqual(
                Array.from({ length: Math.min(count, 100) }, (_, i) => count - i)
            );
        }
    );

    it('keeps transfers when either direction is empty', async () => {
        expect(await holderTransfers([log(A, B, 1)], [])).toMatchObject([{ from: A, to: B }]);
        expect(await holderTransfers([], [log(B, A, 1)])).toMatchObject([{ from: B, to: A }]);
    });

    it('reads a holder’s balance, 0x0 when the call fails', async () => {
        const ex = explorer({ eth_call: () => '0x' + word(7n) });
        expect(await ex.getTokenBalance(TOKEN, A)).toBe('0x' + word(7n));
        expect(await explorer({}).getTokenBalance(TOKEN, A)).toBe('0x0');
        await expect(ex.getTokenBalance(TOKEN, 'nope')).rejects.toThrow(/Invalid EVM address/);
    });
});
