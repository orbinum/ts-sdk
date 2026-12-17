/**
 * Submitting a call and reading what came of it: options, the result, the untyped
 * PAPI transaction, signed and bare submission, failures that are no pallet's, and
 * recovering a submit whose connection died.
 */
export { classifyTxError, dispatchErrorPath, extractTxHash, parseModuleError } from './errors';
export type { TxErrorKind } from './errors';
export type { SubmitOptions, UnsafeTxOptions } from './options';
export { isConnectionLossError, recoveredTxResult, txLandedAfterError } from './recovery';
export type { TxLandingPollOptions } from './recovery';
export {
    feePaidFrom,
    formatDispatchError,
    insertedLeavesOf,
    toTxResult,
    transactionFeePaid,
} from './result';
export { signAndSubmitTx, submitBareTx } from './submit';
export { callUnsafeTx, resolveTx } from './unsafe';
export type { UnsafeTx } from './unsafe';
