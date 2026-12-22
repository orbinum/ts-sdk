import { fromHex, toHex } from '../../foundation/encoding';
import { textChecksum } from '../checksum';
import { isWellFormedPqPaymentProof } from './is-well-formed-pq-payment-proof';
import type { PqPaymentProof } from './pq-payment-proof';
import { PQ_PAYMENT_PROOF_SCHEME } from './pq-payment-proof-scheme';

/**
 * The fields of an `orbproof1:` string, lowercased so one payment has one
 * `commitmentHex` to deduplicate orders by; null when it is oversized, malformed,
 * mistyped or its checksum does not match.
 *
 * SAFETY: the four-string tuple cast holds because `split` returns only strings and the
 * line before returns null unless it returned exactly four.
 */
const MAX_PROOF_CHARS = 4096;

export function decodePqPaymentProof(text: string): PqPaymentProof | null {
    if (typeof text !== 'string' || text.length > MAX_PROOF_CHARS) return null;
    const trimmed = text.trim();
    if (!trimmed.startsWith(PQ_PAYMENT_PROOF_SCHEME)) return null;
    const parts = trimmed.slice(PQ_PAYMENT_PROOF_SCHEME.length).split(':');
    if (parts.length !== 4) return null;
    const [commitmentHex, messageKey, memo, checksum] = parts as [string, string, string, string];
    const proof = { commitmentHex, messageKey, memo };
    if (!isWellFormedPqPaymentProof(proof)) return null;
    if (textChecksum(trimmed.slice(0, trimmed.lastIndexOf(':'))) !== checksum) return null;
    const canonical = (hex: string) => toHex(fromHex(hex));
    return {
        commitmentHex: canonical(commitmentHex),
        messageKey: canonical(messageKey),
        memo: canonical(memo),
    };
}
