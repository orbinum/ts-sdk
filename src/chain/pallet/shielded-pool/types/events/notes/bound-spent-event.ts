/**
 * `BoundSpent { nullifier, asset_id, amount, executor, change_commitment,
 * change_encrypted_memo, change_leaf_index }`: a bound spend paid its action's executor
 * (the proof's recipient; native asset) or burned a pallet-backed asset, and ran the
 * action (runtime spec 22); `amount` is what was handed to the action.
 */
export type BoundSpentEvent = {
    nullifier: string;
    assetId: number;
    amount: bigint;
    executor: string;
    changeCommitment: string | null;
    changeEncryptedMemo: string | null;
    changeLeafIndex: number | null;
};
