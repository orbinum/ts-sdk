/**
 * Building a transaction's result from its events: the fee paid, the leaves inserted,
 * and the dispatch error.
 */
export { feePaidFrom } from './fee-paid-from';
export { insertedLeavesOf } from './inserted-leaves-of';
export { formatDispatchError } from './format-dispatch-error';
export { toTxResult } from './to-tx-result';
export { transactionFeePaid } from './transaction-fee-paid';
