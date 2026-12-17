import type { HexString } from '../../values';

/**
 * A private payment, landed. `paymentProof` is the `orbproof1:` proof of this one
 * payment: the merchant's backend checks it with `verifyPqPaymentProof` and its own
 * address and bundle. It is a bearer token: send it only to the server that created the
 * order it pays.
 */
export interface OrbinumPrivateTransferReceipt {
    txHash: HexString;
    paymentProof: string;
}
