import type { PqPayment } from './pq-payment';
import type { PqPaymentCheck } from './pq-payment-check';

/**
 * The outcome of `verifyPqPaymentProof`: the payment and its leaf index; a refusal of
 * `checkPqPaymentProof`, or `invalid-proof` for a memo other than the one the chain
 * stored; or `not-on-chain` (never paid, or not landed yet) or `not-final` (in a block,
 * not finalized yet).
 */
export type PqPaymentVerification =
    | { ok: true; payment: PqPayment & { leafIndex: number } }
    | Exclude<PqPaymentCheck, { ok: true }>
    | { ok: false; reason: 'not-on-chain' | 'not-final'; payment: PqPayment };
