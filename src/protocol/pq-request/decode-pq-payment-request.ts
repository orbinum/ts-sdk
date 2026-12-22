import { base64urlnopad } from '@scure/base';
import { toHex } from '../../foundation/encoding';
import { checkPqRecipient, PQ_BUNDLE_SIZE } from '../pq-address';
import type { PqRecipient } from '../pq-address';
import { PQ_PAYMENT_REQUEST_SCHEME } from './pq-payment-request-scheme';

/**
 * The payee an `orbpay1:` request names, checked: its address must decode and its bundle hash to
 * it (`checkPqRecipient`), so a request altered anywhere, or one whose bundle was swapped, is
 * refused. Null for anything else: another scheme, a cut or padded bundle, surrounding text beyond
 * whitespace. The address it yields is what a payer shows and compares with the one it expects.
 *
 * SAFETY: the two-string tuple cast holds because `split` returns only strings and the
 * line before returns null unless it returned exactly two.
 */
const MAX_LENGTH = PQ_PAYMENT_REQUEST_SCHEME.length + 90 + 1 + Math.ceil((PQ_BUNDLE_SIZE * 4) / 3);

export function decodePqPaymentRequest(text: string): PqRecipient | null {
    if (typeof text !== 'string') return null;
    const trimmed = text.trim();
    if (trimmed.length > MAX_LENGTH || !trimmed.startsWith(PQ_PAYMENT_REQUEST_SCHEME)) return null;
    const parts = trimmed.slice(PQ_PAYMENT_REQUEST_SCHEME.length).split(':');
    if (parts.length !== 2) return null;
    const [address, encoded] = parts as [string, string];
    let bundle: Uint8Array;
    try {
        bundle = base64urlnopad.decode(encoded);
    } catch {
        return null;
    }
    if (bundle.length !== PQ_BUNDLE_SIZE) return null;
    return checkPqRecipient(address, toHex(bundle));
}
