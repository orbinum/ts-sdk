/**
 * Recovering a submit whose connection died before finalization: the tx may have
 * landed, and reporting it failed invites a retry that double-spends or dies on a used
 * nullifier. Only a connection loss is polled, against an on-chain predicate the caller
 * supplies; nothing here touches a note or a key.
 */
export { isConnectionLossError } from './is-connection-loss-error';
export { recoveredTxResult } from './recovered-tx-result';
export { txLandedAfterError } from './tx-landed-after-error';
export type { TxLandingPollOptions } from './tx-landing-poll-options';
