/** `NullifiersSpent { nullifiers }`, from `private_transfer()`: at most 2, emitted apart from `CommitmentsInserted` so inputs cannot be paired with outputs. */
export type NullifiersSpentEvent = {
    nullifiers: string[];
};
