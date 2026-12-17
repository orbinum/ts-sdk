/**
 * `shieldedPool.shield`: deposits one note. `hiddenOwner` is `0x` 48-byte hex,
 * `C(owner, blinding)` of the new note: the pool computes the note's commitment from
 * it and the `amount` of `assetId` it actually receives, so a shield needs no proof.
 * `encryptedMemo` is a D6 memo (`TAGGED`, 101 bytes, or `HANDSHAKE`, 1317), required (a note without a valid memo is
 * irrecoverable).
 */
export type ShieldParams = {
    assetId: number;
    amount: bigint;
    hiddenOwner: string;
    encryptedMemo: Uint8Array;
};
