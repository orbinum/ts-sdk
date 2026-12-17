/**
 * `Unshielded { nullifier, amount, recipient, change_commitment,
 * change_encrypted_memo, change_leaf_index }`, from `unshield()`: the change fields are
 * null for a total unshield, and otherwise the change note was inserted in the tree.
 */
export type UnshieldedEvent = {
    nullifier: string;
    amount: bigint;
    recipient: string;
    changeCommitment: string | null;
    changeEncryptedMemo: string | null;
    changeLeafIndex: number | null;
};
