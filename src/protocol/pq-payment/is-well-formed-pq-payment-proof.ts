import { DIGEST_BYTES } from '../../foundation/crypto';
import { isHexOfLength } from '../../foundation/encoding';
import { HANDSHAKE_MEMO_SIZE, TAGGED_MEMO_SIZE } from '../memo';
import type { PqPaymentProof } from './pq-payment-proof';

/** Whether a proof's fields have the lengths a proof carries. */
export const isWellFormedPqPaymentProof = (p: PqPaymentProof): boolean =>
    isHexOfLength(p.commitmentHex, DIGEST_BYTES) &&
    isHexOfLength(p.messageKey, 32) &&
    (isHexOfLength(p.memo, TAGGED_MEMO_SIZE) || isHexOfLength(p.memo, HANDSHAKE_MEMO_SIZE));
