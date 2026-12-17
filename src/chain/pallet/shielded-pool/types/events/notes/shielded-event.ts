/** `Shielded { depositor, amount, commitment, encrypted_memo, leaf_index }`, from `shield()`: a deposit, its D6 memo and its leaf. */
export type ShieldedEvent = {
    depositor: string;
    amount: bigint;
    commitment: string;
    encryptedMemo: string;
    leafIndex: number;
};
