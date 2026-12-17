/**
 * A payment proof's fields, `0x` hex: the note's `commitmentHex` (48 bytes), its
 * `messageKey` (32 bytes, the key of that one memo message), and the `memo` itself
 * (101 or 1317 bytes).
 */
export type PqPaymentProof = {
    commitmentHex: string;
    messageKey: string;
    memo: string;
};
