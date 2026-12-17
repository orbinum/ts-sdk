import type { PqPayment } from './pq-payment';

/**
 * The outcome of `checkPqPaymentProof`, offline: the payment, or why not:
 * `invalid-proof` (malformed, not the payee's note, or inconsistent), or `wrong-asset` /
 * `wrong-amount` (a real payment, not the one expected).
 */
export type PqPaymentCheck =
    | { ok: true; payment: PqPayment }
    | { ok: false; reason: 'invalid-proof' }
    | { ok: false; reason: 'wrong-asset' | 'wrong-amount'; payment: PqPayment };
