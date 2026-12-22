import type { EvmClient } from '../../client';
import { fetchBlock, parseTx } from '../node';
import type { RawEvmReceipt, RawEvmTx } from '../node';
import type { EvmTransaction } from '../types';

/**
 * Every transaction in a block, with its receipt; empty when the block is not found.
 *
 * SAFETY: the block is fetched with full transactions (`fetchBlock(…, true)`), so
 * `eth_getBlockByNumber` gives each entry as a transaction object rather than a hash.
 */
export async function getBlockTransactions(
    evm: Pick<EvmClient, 'request' | 'batchRequest'>,
    hashOrNumber: string | number
): Promise<EvmTransaction[]> {
    try {
        const b = await fetchBlock(evm, hashOrNumber, true);
        if (!b || !b.transactions.length) return [];
        const txs = b.transactions as RawEvmTx[];
        const receipts = await evm
            .batchRequest<(RawEvmReceipt | null)[]>(
                txs.map((tx) => ({
                    method: 'eth_getTransactionReceipt',
                    params: [tx.hash],
                }))
            )
            .catch(() => txs.map(() => null));
        return txs.map((tx, i) => parseTx(tx, receipts[i] ?? null));
    } catch {
        return [];
    }
}
