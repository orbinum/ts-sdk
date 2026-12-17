import type { RpcRequester } from '../../../rpc';
import { parseTx } from '../node';
import type { RawEvmReceipt, RawEvmTx } from '../node';
import type { EvmTransaction } from '../types';

/** A transaction with its receipt, or null when not found. */
export async function getTransaction(
    evm: RpcRequester,
    hash: string
): Promise<EvmTransaction | null> {
    try {
        const [tx, receipt] = await Promise.all([
            evm.request<RawEvmTx | null>('eth_getTransactionByHash', [hash]),
            evm
                .request<RawEvmReceipt | null>('eth_getTransactionReceipt', [hash])
                .catch(() => null),
        ]);
        if (!tx) return null;
        return parseTx(tx, receipt);
    } catch {
        return null;
    }
}
