import type { TxResult } from '../../client/types';

/**
 * The result of a tx confirmed on chain after its connection died: block details empty
 * on purpose (look the tx up for them), and the hash the caller captured at submission,
 * which a confirmed tx must keep to be referenced at all.
 */
export function recoveredTxResult(txHash = ''): TxResult {
    return { txHash, blockHash: '', blockNumber: 0, ok: true };
}
