import type { TxFinalizedPayload } from 'polkadot-api';
import type { TxResult } from '../../client/types';
import { evmFailureOf } from './evm-failure-of';
import { feePaidFrom } from './fee-paid-from';
import { formatDispatchError } from './format-dispatch-error';
import { insertedLeavesOf } from './inserted-leaves-of';

/**
 * A finalized (or best-block) payload as a `TxResult`: hash, block and index in it, outcome, the
 * fee paid and the error, and, for a transaction that landed, the leaves it inserted. An EVM
 * call or deploy that reverted dispatches successfully but is not ok: its error is
 * `EVM.ExecutedFailed` or `EVM.CreatedFailed`.
 */
export function toTxResult(payload: TxFinalizedPayload): TxResult {
    const base = {
        txHash: payload.txHash,
        blockHash: payload.block.hash,
        blockNumber: payload.block.number,
        blockIndex: payload.block.index,
        ok: payload.ok,
    };
    const fee = feePaidFrom(payload);
    const paid = fee === null ? base : { ...base, fee };
    if (!payload.ok) {
        return { ...paid, error: formatDispatchError(payload.dispatchError) };
    }
    const evmFailure = evmFailureOf(payload);
    if (evmFailure !== null) return { ...paid, ok: false, error: evmFailure };
    const leaves = insertedLeavesOf(payload);
    return leaves.length === 0 ? paid : { ...paid, leaves };
}
