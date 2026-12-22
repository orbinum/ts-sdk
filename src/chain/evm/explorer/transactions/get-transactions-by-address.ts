import { hexToNumber } from '../../../../foundation';
import type { EvmClient } from '../../client';
import { MAX_BLOCK_SCAN } from '../node';
import type { RawEvmBlock, RawEvmReceipt, RawEvmTx } from '../node';
import type { EvmTxSummary } from '../types';

/**
 * Summaries of every transaction sent from or to `address` in the last `maxBlocks`
 * (at most 1000) blocks, latest block first; blocks are read in batches of 50.
 *
 * SAFETY: blocks are requested with full transactions (`eth_getBlockByNumber` with `true`),
 * so each entry of `transactions` is a transaction object rather than a hash.
 */
const CHUNK = 50;

export async function getTransactionsByAddress(
    evm: Pick<EvmClient, 'getBlockNumber' | 'batchRequest'>,
    address: string,
    maxBlocks = 300
): Promise<EvmTxSummary[]> {
    const addr = address.toLowerCase();
    const latest = await evm.getBlockNumber();
    const from = Math.max(0, latest - Math.min(maxBlocks, MAX_BLOCK_SCAN) + 1);
    const blockNums = Array.from({ length: latest - from + 1 }, (_, i) => latest - i);
    const blocks: (RawEvmBlock | null)[] = [];
    for (let i = 0; i < blockNums.length; i += CHUNK) {
        const slice = blockNums.slice(i, i + CHUNK);
        const part = await evm
            .batchRequest<(RawEvmBlock | null)[]>(
                slice.map((n) => ({
                    method: 'eth_getBlockByNumber',
                    params: [`0x${n.toString(16)}`, true],
                }))
            )
            .catch((): (RawEvmBlock | null)[] => slice.map(() => null));
        blocks.push(...part);
    }

    const matchingTxs: Array<{ tx: RawEvmTx; timestamp: number | null }> = [];
    for (const block of blocks) {
        if (!block?.transactions) continue;
        const blockTimestamp = block.timestamp ? hexToNumber(block.timestamp) : null;
        for (const tx of block.transactions as RawEvmTx[]) {
            if (tx.from?.toLowerCase() === addr || tx.to?.toLowerCase() === addr) {
                matchingTxs.push({ tx, timestamp: blockTimestamp });
            }
        }
    }

    if (!matchingTxs.length) return [];

    const receipts = await evm
        .batchRequest<(RawEvmReceipt | null)[]>(
            matchingTxs.map(({ tx }) => ({
                method: 'eth_getTransactionReceipt',
                params: [tx.hash],
            }))
        )
        .catch(() => matchingTxs.map(() => null));

    const results: EvmTxSummary[] = matchingTxs.map(({ tx, timestamp }, i) => {
        const receipt = receipts[i] ?? null;
        return {
            hash: tx.hash,
            blockNumber: hexToNumber(tx.blockNumber),
            timestamp,
            from: tx.from,
            to: tx.to,
            value: tx.value ?? '0x0',
            input: tx.input ?? '0x',
            gasUsed: receipt ? hexToNumber(receipt.gasUsed) : hexToNumber(tx.gas),
            gasPrice: tx.gasPrice ?? '0x0',
            status: receipt ? receipt.status === '0x1' : true,
            isContractCreation: !tx.to,
            contractAddress: receipt?.contractAddress ?? null,
        };
    });

    results.sort((a, b) => b.blockNumber - a.blockNumber);
    return results;
}
