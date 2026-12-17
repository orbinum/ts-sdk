import { chacha20poly1305 } from '@noble/ciphers/chacha.js';
import { DIGEST_BYTES } from '../../foundation/crypto';
import {
    HANDSHAKE_MEMO_SIZE,
    MEMO_FORMAT_HANDSHAKE,
    MEMO_FORMAT_TAGGED,
    memoFormatOf,
} from '../memo';
import { decodePqPlaintext } from './decode-pq-plaintext';
import type { PqNotePlaintext } from './pq-note-plaintext';

const NOTE_CT = 20 + DIGEST_BYTES + 16;
const OUT_CT = 32 + DIGEST_BYTES + 16;
const HS_NOTE_CT = HANDSHAKE_MEMO_SIZE - NOTE_CT;
const HS_OUT_CT = HS_NOTE_CT - OUT_CT;
const ZERO_NONCE = new Uint8Array(12);

/**
 * The note a D6 memo seals, opened with its message key: a `TAGGED` memo's AEAD binds
 * its format byte and tag, a `HANDSHAKE`'s binds its header (format byte, X-Wing
 * ciphertext, outgoing tag), so a memo with any byte the recipient reads changed is
 * refused. The sender's recovery block, which binds the header and the sealed note in
 * turn, is the sender's to check. Null for a key that is not the memo's, a malformed
 * memo, or a plaintext no note could hold.
 */
export function openPqNote(memo: Uint8Array, messageKey: Uint8Array): PqNotePlaintext | null {
    if (!(messageKey instanceof Uint8Array) || messageKey.length !== 32) return null;
    const format = memoFormatOf(memo);
    let aadEnd: number;
    let body: number;
    if (format === MEMO_FORMAT_TAGGED) [aadEnd, body] = [17, 17];
    else if (format === MEMO_FORMAT_HANDSHAKE) [aadEnd, body] = [HS_OUT_CT, HS_NOTE_CT];
    else return null;
    try {
        const plain = chacha20poly1305(messageKey, ZERO_NONCE, memo.subarray(0, aadEnd)).decrypt(
            memo.subarray(body)
        );
        return decodePqPlaintext(plain);
    } catch {
        return null;
    }
}
