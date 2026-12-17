import type { ReceiptSource } from './receipt-source';

/**
 * Why a mined transaction reverted, best effort: the `revertReason` the node put in
 * the receipt, else the transaction replayed with `eth_call` at its block (Frontier
 * names the calldata `input` and takes only a hex block number, which
 * `receipt.blockNumber` is). Empty when neither can be read.
 */
export async function revertDetail(
    evm: ReceiptSource,
    txHash: string,
    receipt: Record<string, unknown>
): Promise<string> {
    const nodeReason = receipt['revertReason'] as string | undefined;
    if (nodeReason) return ` | revertReason: ${nodeReason}`;
    try {
        const blockParam = (receipt['blockNumber'] as string | undefined) ?? 'latest';
        const rawTx = await evm.getTransactionByHash(txHash).catch(() => null);
        if (!rawTx) return '';
        const calldata = (rawTx['input'] ?? rawTx['data']) as string | undefined;
        if (!calldata) return '';
        const revertData = await evm
            .request<string>('eth_call', [
                { from: rawTx['from'], to: rawTx['to'], data: calldata },
                blockParam,
            ])
            .catch((err: unknown) => (err instanceof Error ? err.message : String(err)));
        return ` | eth_call: ${revertData}`;
    } catch {
        return '';
    }
}
