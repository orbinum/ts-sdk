import { isCanonicalDigestHex } from '../../foundation/crypto';
import { fromHex } from '../../foundation/encoding';
import { openPqNote } from '../pq-memo';
import type { PqRecipient } from '../pq-address';
import { pqNoteCommitment } from '../pq-note';
import { decodePqPaymentProof } from './decode-pq-payment-proof';
import type { PqPaymentCheck } from './pq-payment-check';

/**
 * Whether `proof` is a consistent payment of exactly `expected` to `recipient`, offline:
 * the message key must open the memo, and the note it describes, owned by the payee's
 * owner, must recompute to the proof's commitment. A key that opens a memo for another
 * payee, or a memo describing another note, is `invalid-proof`. Only the chain
 * (`verifyPqPaymentProof`) says it was paid. Never throws on a bad proof;
 * throws a `TypeError` for a `recipient` not from `checkPqRecipient` or an `expected` of the
 * wrong types, which are wiring bugs.
 *
 * A valid proof does not show the payee's scan will find the note: the payer picks the
 * message key and the memo's tag, and nothing ties them to the payee's channel. A payee
 * that accepts a proof imports the note from it in Orbinum Wallet (Settings → Check a
 * payment) instead of waiting for its scan; the proof carries everything the note needs.
 */
export function checkPqPaymentProof(
    proof: string,
    options: { recipient: PqRecipient; expected: { value: bigint; assetId: number } }
): PqPaymentCheck {
    const { recipient, expected } = options;
    if (!isCanonicalDigestHex(recipient?.owner)) {
        throw new TypeError(
            'checkPqPaymentProof.recipient: not a checked recipient (checkPqRecipient)'
        );
    }
    if (typeof expected?.value !== 'bigint' || !Number.isInteger(expected.assetId)) {
        throw new TypeError(
            'checkPqPaymentProof.expected: value must be a bigint, assetId an integer'
        );
    }
    const fields = decodePqPaymentProof(proof);
    if (!fields) return { ok: false, reason: 'invalid-proof' };
    const note = openPqNote(fromHex(fields.memo), fromHex(fields.messageKey));
    if (!note) return { ok: false, reason: 'invalid-proof' };
    const commitment = pqNoteCommitment(
        note.value,
        note.asset,
        options.recipient.owner,
        note.blinding
    );
    if (commitment !== fields.commitmentHex) return { ok: false, reason: 'invalid-proof' };
    const payment = { commitmentHex: fields.commitmentHex, value: note.value, assetId: note.asset };
    if (note.asset !== options.expected.assetId)
        return { ok: false, reason: 'wrong-asset', payment };
    if (note.value !== options.expected.value)
        return { ok: false, reason: 'wrong-amount', payment };
    return { ok: true, payment };
}
