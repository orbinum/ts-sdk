/** `CommitmentsInserted { commitments, encrypted_memos, leaf_indices }`, from `private_transfer()`: at most 2 outputs, emitted apart from `NullifiersSpent`. */
export type CommitmentsInsertedEvent = {
    commitments: string[];
    encryptedMemos: string[];
    leafIndices: number[];
};
