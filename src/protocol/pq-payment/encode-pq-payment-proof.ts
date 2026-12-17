import { fromHex, toHex } from '../../foundation/encoding';
import { textChecksum } from '../checksum';
import { isWellFormedPqPaymentProof } from './is-well-formed-pq-payment-proof';
import type { PqPaymentProof } from './pq-payment-proof';
import { PQ_PAYMENT_PROOF_SCHEME } from './pq-payment-proof-scheme';

/**
 * The proof as `orbproof1:{commitment}:{messageKey}:{memo}:{checksum}`, the checksum the
 * first 4 bytes of SHA-256 over everything before it. Throws a `TypeError` on malformed
 * fields: the payer's own bug.
 */
export function encodePqPaymentProof(proof: PqPaymentProof): string {
    if (!isWellFormedPqPaymentProof(proof))
        throw new TypeError('encodePqPaymentProof: malformed fields');
    const fields = [proof.commitmentHex, proof.messageKey, proof.memo];
    const body = `${PQ_PAYMENT_PROOF_SCHEME}${fields.map((hex) => toHex(fromHex(hex))).join(':')}`;
    return `${body}:${textChecksum(body)}`;
}
