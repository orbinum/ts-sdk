import { readFileSync } from 'node:fs';
import { toHex } from '../../src/foundation';
import { pqMessage } from './pq-message';
import { pqNoteCommitment } from '../../src/protocol/pq-note';
import { encodePqPaymentProof } from '../../src/protocol/pq-payment';

/**
 * One real `orbproof1` payment, built from `orbinum/crypto`'s vectors: the handshake memo
 * the Rust side sealed to Bob (root `02…`, account 0), the key of message 0 of its
 * channel, and the commitment of the note it describes. `wrongKeyProof` is the same
 * memo with message 1's key, which opens nothing.
 */
const fixture = (name: string) =>
    JSON.parse(readFileSync(new URL(`../fixtures/${name}`, import.meta.url), 'utf8'));
const addresses = fixture('pq_address_vectors.json') as {
    cases: { root: string; account: number; bundle: string; address: string }[];
};
const memos = fixture('pq_memo_vectors.json') as {
    note: { value: string; asset: number; blinding: string };
    handshake: string;
    handshake_channel: string;
    bob_owner: string;
};
const caseOf = (root: string) =>
    addresses.cases.find((c) => c.root === root.repeat(32) && c.account === 0)!;

export const BOB = { address: caseOf('02').address, bundle: `0x${caseOf('02').bundle}` };
export const ALICE = { address: caseOf('01').address, bundle: `0x${caseOf('01').bundle}` };
export const PAID_VALUE = BigInt(memos.note.value);
export const PAID_MEMO = `0x${memos.handshake}`;
export const PAID_COMMITMENT = pqNoteCommitment(
    PAID_VALUE,
    memos.note.asset,
    `0x${memos.bob_owner}`,
    `0x${memos.note.blinding}`
);
const proofWith = (n: number) =>
    encodePqPaymentProof({
        commitmentHex: PAID_COMMITMENT,
        messageKey: toHex(pqMessage(memos.handshake_channel, n).key),
        memo: PAID_MEMO,
    });
export const PAID_PROOF = proofWith(0);
export const WRONG_KEY_PROOF = proofWith(1);
