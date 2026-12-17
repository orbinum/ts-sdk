import { isStrandedOnNode } from './is-stranded-on-node';
import type { ReceiptSource } from './receipt-source';
import { revertDetail } from './revert-detail';
import type { WaitForReceiptOptions } from './wait-for-receipt-options';

/**
 * Polls for a transaction's receipt until it is mined, and throws if it reverted
 * (`status == 0x0`), if the receipt names another transaction, or if its status is
 * anything but `0x1`: only an explicit success counts as one. Past the soft deadline the pool is asked: a transaction it no
 * longer knows is dropped (safe to retry); one it still knows gets more time, up to
 * four times the timeout, then a "still pending" error (it may confirm later, so a
 * caller must NOT blindly retry). A failed lookup never reads as dropped, and a
 * transaction only the submitting node knows was never gossiped (an earlier nonce
 * evicted, stranding it in the future queue): that is dropped, not pending.
 */
export async function waitForReceipt(
    evm: ReceiptSource,
    txHash: string,
    { intervalMs = 500, timeoutMs = 60_000, peerRpcUrl }: WaitForReceiptOptions = {}
): Promise<Record<string, unknown>> {
    const start = Date.now();
    const hardDeadline = start + timeoutMs * 4;
    let deadline = start + timeoutMs;
    while (Date.now() < deadline) {
        const receipt = await evm.getTransactionReceipt(txHash);
        if (receipt !== null) {
            const answered = receipt['transactionHash'];
            if (typeof answered !== 'string' || answered.toLowerCase() !== txHash.toLowerCase()) {
                throw new Error(`Receipt for another transaction than ${txHash}`);
            }
            if (receipt['status'] === '0x0') {
                throw new Error(
                    `Transaction reverted on-chain: ${txHash}${await revertDetail(evm, txHash, receipt)}` +
                        ` | receipt: ${JSON.stringify(receipt)}`
                );
            }
            if (receipt['status'] !== '0x1') {
                throw new Error(
                    `Receipt with an unknown status for ${txHash}: ${String(receipt['status'])}`
                );
            }
            return receipt;
        }
        await new Promise<void>((resolve) => setTimeout(resolve, intervalMs));

        if (Date.now() >= deadline && Date.now() < hardDeadline) {
            const known = await evm.getTransactionByHash(txHash).catch(() => undefined);
            if (known === null) {
                throw new Error(
                    `Transaction dropped from the tx pool (not mined within ${Date.now() - start}ms): ${txHash}`
                );
            }
            deadline = Math.min(deadline + timeoutMs, hardDeadline);
        }
    }
    if (await isStrandedOnNode(peerRpcUrl, txHash)) {
        throw new Error(
            `Transaction dropped from the tx pool (never propagated beyond the submitting node, ${Date.now() - start}ms): ${txHash}`
        );
    }
    throw new Error(
        `Transaction still pending after ${Date.now() - start}ms: ${txHash} — it may still confirm; check the hash on the explorer before retrying`
    );
}
