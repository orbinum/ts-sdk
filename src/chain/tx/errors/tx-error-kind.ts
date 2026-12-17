/**
 * A failure that is no pallet's: `dropped` (never mined; safe to retry), `pending` (not
 * mined yet and may still be; retrying could pay twice), `outdated` (a nonce or a
 * nullifier already used), `cannot-pay-fees`, `bad-signature` (the runtime refused it,
 * `BadProof`) or `disconnected` (the connection dropped before an answer).
 */
export type TxErrorKind =
    | 'dropped'
    | 'pending'
    | 'outdated'
    | 'cannot-pay-fees'
    | 'bad-signature'
    | 'disconnected';
