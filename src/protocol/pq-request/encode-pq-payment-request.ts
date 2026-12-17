import { base64urlnopad } from '@scure/base';
import { fromHex } from '../../foundation/encoding';
import { checkPqRecipient } from '../pq-address';
import { PQ_PAYMENT_REQUEST_SCHEME } from './pq-payment-request-scheme';

/**
 * The `orbpay1:` request for a payee: its `orbpq1` address and the bundle (hex) that hashes to it,
 * with or without `0x`; the bundle as unpadded base64url. Throws when the bundle is not the address's: a request is only
 * ever made of a pair `checkPqRecipient` accepts.
 */
export function encodePqPaymentRequest(payee: { address: string; bundle: string }): string {
    const bundle = payee.bundle.startsWith('0x') ? payee.bundle : `0x${payee.bundle}`;
    const recipient = checkPqRecipient(payee.address, bundle);
    if (!recipient) throw new Error('payment request: the bundle is not the address’s');
    return `${PQ_PAYMENT_REQUEST_SCHEME}${recipient.address}:${base64urlnopad.encode(fromHex(recipient.bundle))}`;
}
